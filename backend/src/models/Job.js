const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  company: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  location: { type: String, trim: true, maxlength: 120, default: 'Remote' },
  eligibleCountries: { type: [String], default: ['Worldwide'] },
  employmentType: { type: String, required: true, enum: ['Full-time', 'Part-time', 'Flexible schedule'] },
  schedule: { type: String, required: true, trim: true, maxlength: 180 },
  hoursPerWeek: { type: Number, required: true, min: 20, max: 168 },
  timezone: { type: String, trim: true, maxlength: 120, default: 'Any time zone' },
  salaryMin: { type: Number, min: 0, default: null },
  salaryMax: { type: Number, min: 0, default: null },
  currency: { type: String, trim: true, uppercase: true, maxlength: 3, default: 'USD' },
  payBasis: { type: String, trim: true, maxlength: 40, default: 'per year' },
  description: { type: String, required: true, trim: true, maxlength: 8000 },
  requiredSkills: { type: [String], default: [] },
  experience: { type: String, trim: true, maxlength: 120, default: '' },
  deadline: { type: Date, default: null },
  isActive: { type: Boolean, default: true, index: true },
}, { timestamps: true });

jobSchema.pre('validate', function () {
  if (this.salaryMin != null && this.salaryMax != null && this.salaryMin > this.salaryMax) {
    this.invalidate('salaryMax', 'Salary maximum must be greater than or equal to the minimum.');
  }
});

module.exports = mongoose.model('Job', jobSchema);
