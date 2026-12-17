const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  note: { type: String, trim: true, maxlength: 2000, default: '' },
  status: {
    type: String,
    enum: ['Submitted', 'In review', 'Interview', 'Not selected'],
    default: 'Submitted',
  },
}, { timestamps: true });

applicationSchema.index({ candidate: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
