const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const Upload = require('../models/Upload');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const uploadDirectory = path.resolve(__dirname, '..', '..', 'uploads');
const mimeExtensions = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};
const uploadFile = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) {
      fs.mkdir(uploadDirectory, { recursive: true }, (error) => callback(error, uploadDirectory));
    },
    filename(req, file, callback) {
      callback(null, `${crypto.randomUUID()}${mimeExtensions[file.mimetype] || ''}`);
    },
  }),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    callback(null, Object.prototype.hasOwnProperty.call(mimeExtensions, file.mimetype));
  },
});

router.post('/', authenticate, async (req, res, next) => {
  uploadFile.single('file')(req, res, async (error) => {
    if (error) return next(error);
    if (!req.file) return res.status(400).json({ message: 'Choose a supported file (PDF, DOCX, JPG, PNG, MP4, or WebM).' });

    const kind = req.body.kind;
    const allowed = {
      profilePhoto: ['image/jpeg', 'image/png'],
      cv: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      introVideo: ['video/mp4', 'video/webm'],
    };
    if (!Object.prototype.hasOwnProperty.call(allowed, kind) || !allowed[kind].includes(req.file.mimetype)) {
      await fs.promises.unlink(req.file.path);
      return res.status(400).json({ message: 'That file type is not supported for the selected upload.' });
    }
    if (req.auth.role !== 'candidate') {
      await fs.promises.unlink(req.file.path);
      return res.status(403).json({ message: 'Only candidate accounts can upload profile files.' });
    }

    const record = await Upload.create({
      owner: req.auth.sub,
      kind,
      filename: req.file.filename,
      contentType: req.file.mimetype,
      originalName: path.basename(req.file.originalname).slice(0, 255),
      size: req.file.size,
    });
    const field = kind === 'profilePhoto' ? 'profilePhoto' : kind === 'cv' ? 'cv' : 'introVideo';
    await User.findOneAndUpdate(
      { _id: req.auth.sub, role: 'candidate' },
      { $set: { [`candidateProfile.${field}`]: record.id } },
    );
    return res.status(201).json({
      upload: {
        id: record.id,
        kind: record.kind,
        originalName: record.originalName,
        contentType: record.contentType,
        size: record.size,
      },
    });
  });
});

router.get('/:id', authenticate, async (req, res) => {
  const record = await Upload.findById(req.params.id);
  if (!record) return res.status(404).json({ message: 'File not found.' });
  if (record.owner.toString() !== req.auth.sub) {
    if (req.auth.role !== 'recruiter' || record.kind === 'cv') {
      return res.status(404).json({ message: 'File not found.' });
    }
    const owner = await User.findById(record.owner).select('role candidateProfile.profileVisible');
    if (!owner || owner.role !== 'candidate' || !owner.candidateProfile.profileVisible) {
      return res.status(404).json({ message: 'File not found.' });
    }
  }
  res.type(record.contentType);
  res.set('Cache-Control', 'private, no-store');
  return res.sendFile(path.join(uploadDirectory, record.filename));
});

module.exports = router;
