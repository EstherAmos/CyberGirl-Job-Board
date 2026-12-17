const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const jobFields = [
  'title', 'category', 'location', 'eligibleCountries', 'employmentType', 'schedule',
  'hoursPerWeek', 'timezone', 'salaryMin', 'salaryMax', 'currency', 'payBasis',
  'description', 'requiredSkills', 'experience', 'deadline',
];

function list(value) {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean).slice(0, 30);
  if (typeof value !== 'string') return [];
  return value.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 30);
}

router.get('/', async (req, res) => {
  const query = { isActive: true };
  const clauses = [];
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    clauses.push({ $or: [{ title: pattern }, { company: pattern }, { category: pattern }, { requiredSkills: pattern }] });
  }
  for (const field of ['category', 'employmentType']) {
    if (typeof req.query[field] === 'string' && req.query[field].trim()) query[field] = req.query[field].trim();
  }
  if (typeof req.query.country === 'string' && req.query.country.trim()) {
    query.eligibleCountries = { $in: [req.query.country.trim(), 'Worldwide'] };
  }
  const minimum = Number(req.query.salaryMin);
  if (Number.isFinite(minimum) && minimum > 0) {
    clauses.push({ $or: [{ salaryMax: { $gte: minimum } }, { salaryMax: null }] });
  }
  if (clauses.length) query.$and = clauses;
  const jobs = await Job.find(query)
    .select('-__v')
    .populate('recruiter', 'recruiterProfile.companyName')
    .limit(100)
    .sort({ createdAt: -1 });
  return res.json({ jobs });
});

router.get('/mine', authenticate, requireRole('recruiter'), async (req, res) => {
  const jobs = await Job.find({ recruiter: req.auth.sub }).sort({ createdAt: -1 }).lean();
  const jobsWithCounts = await Promise.all(jobs.map(async (job) => ({
    ...job,
    applicationCount: await Application.countDocuments({ job: job._id }),
  })));
  return res.json({ jobs: jobsWithCounts });
});

router.post('/', authenticate, requireRole('recruiter'), async (req, res) => {
  const missing = ['title', 'category', 'employmentType', 'schedule', 'hoursPerWeek', 'description']
    .filter((field) => req.body[field] === undefined || req.body[field] === '');
  if (missing.length) return res.status(400).json({ message: `Complete the required fields: ${missing.join(', ')}.` });
  const fields = {};
  for (const field of jobFields) {
    if (req.body[field] !== undefined) fields[field] = req.body[field];
  }
  for (const field of ['eligibleCountries', 'requiredSkills']) {
    if (fields[field] !== undefined) fields[field] = list(fields[field]);
  }
  const recruiter = req.auth.sub;
  const user = await require('../models/User').findById(recruiter).select('recruiterProfile.companyName');
  if (!user) return res.status(401).json({ message: 'Recruiter account not found.' });
  const job = await Job.create({
    ...fields,
    recruiter,
    company: user.recruiterProfile.companyName,
  });
  return res.status(201).json({ job });
});

router.patch('/:id', authenticate, requireRole('recruiter'), async (req, res) => {
  const updates = {};
  for (const field of jobFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }
  for (const field of ['eligibleCountries', 'requiredSkills']) {
    if (updates[field] !== undefined) updates[field] = list(updates[field]);
  }
  if (updates.salaryMin !== undefined || updates.salaryMax !== undefined) {
    const current = await Job.findOne({ _id: req.params.id, recruiter: req.auth.sub }).select('salaryMin salaryMax');
    if (!current) return res.status(404).json({ message: 'Job not found or you do not manage it.' });
    const salaryMin = updates.salaryMin === undefined ? current.salaryMin : updates.salaryMin;
    const salaryMax = updates.salaryMax === undefined ? current.salaryMax : updates.salaryMax;
    if (salaryMin != null && salaryMax != null && Number(salaryMin) > Number(salaryMax)) {
      return res.status(400).json({ message: 'Salary maximum must be greater than or equal to the minimum.' });
    }
  }
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, recruiter: req.auth.sub },
    { $set: updates },
    { new: true, runValidators: true },
  );
  if (!job) return res.status(404).json({ message: 'Job not found or you do not manage it.' });
  return res.json({ job });
});

router.delete('/:id', authenticate, requireRole('recruiter'), async (req, res) => {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, recruiter: req.auth.sub },
    { $set: { isActive: false } },
    { new: true },
  );
  if (!job) return res.status(404).json({ message: 'Job not found or you do not manage it.' });
  return res.json({ message: 'Job post closed.' });
});

router.post('/:id/apply', authenticate, requireRole('candidate'), async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, isActive: true });
  if (!job) return res.status(404).json({ message: 'This job is no longer available.' });
  const application = await Application.create({
    candidate: req.auth.sub,
    job: job.id,
    note: typeof req.body.note === 'string' ? req.body.note.trim().slice(0, 2000) : '',
  });
  return res.status(201).json({ application });
});

router.get('/:id/applications', authenticate, requireRole('recruiter'), async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, recruiter: req.auth.sub });
  if (!job) return res.status(404).json({ message: 'Job not found or you do not manage it.' });
  const applications = await Application.find({ job: job.id })
    .populate('candidate', 'name country city candidateProfile.professionalTitle candidateProfile.technicalSkills candidateProfile.biography')
    .sort({ createdAt: -1 });
  return res.json({ applications });
});

router.patch('/:id/applications/:applicationId/status', authenticate, requireRole('recruiter'), async (req, res) => {
  const allowedStatuses = ['Submitted', 'In review', 'Interview', 'Not selected'];
  if (!allowedStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: 'Choose a valid application status.' });
  }
  const job = await Job.findOne({ _id: req.params.id, recruiter: req.auth.sub });
  if (!job) return res.status(404).json({ message: 'Job not found or you do not manage it.' });
  const application = await Application.findOneAndUpdate(
    { _id: req.params.applicationId, job: job.id },
    { $set: { status: req.body.status } },
    { new: true, runValidators: true },
  );
  if (!application) return res.status(404).json({ message: 'Application not found.' });
  return res.json({ application });
});

module.exports = router;
