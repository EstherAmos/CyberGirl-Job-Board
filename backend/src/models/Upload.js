const mongoose = require('mongoose');

const uploadSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  kind: { type: String, required: true, enum: ['profilePhoto', 'cv', 'introVideo'] },
  filename: { type: String, required: true, unique: true },
  contentType: { type: String, required: true },
  originalName: { type: String, required: true, maxlength: 255 },
  size: { type: Number, required: true, min: 1 },
}, { timestamps: true });

module.exports = mongoose.model('Upload', uploadSchema);
