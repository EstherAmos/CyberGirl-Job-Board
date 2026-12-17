const mongoose = require('mongoose');

const candidateProfileSchema = new mongoose.Schema({
  professionalTitle: { type: String, trim: true, maxlength: 120, default: '' },
  preferredRoles: { type: [String], default: [] },
  category: { type: String, trim: true, maxlength: 80, default: '' },
  yearsExperience: { type: Number, min: 0, max: 60, default: 0 },
  technicalSkills: { type: [String], default: [] },
  softSkills: { type: [String], default: [] },
  education: { type: [String], default: [] },
  certifications: { type: [String], default: [] },
  experience: { type: [String], default: [] },
  linkedin: { type: String, trim: true, maxlength: 300, default: '' },
  github: { type: String, trim: true, maxlength: 300, default: '' },
  portfolio: { type: String, trim: true, maxlength: 300, default: '' },
  employmentTypes: {
    type: [{ type: String, enum: ['Full-time', 'Part-time', 'Flexible schedule'] }],
    default: [],
  },
  hoursPerWeek: { type: Number, min: 0, max: 168, default: 0 },
  timezones: { type: [String], default: [] },
  salaryMin: { type: Number, min: 0, default: null },
  salaryMax: { type: Number, min: 0, default: null },
  salaryCurrency: { type: String, trim: true, uppercase: true, maxlength: 3, default: 'USD' },
  eligibleCountries: { type: [String], default: [] },
  openToContract: { type: Boolean, default: false },
  preferredSchedule: { type: String, trim: true, maxlength: 200, default: '' },
  availableFrom: { type: String, trim: true, maxlength: 80, default: '' },
  biography: { type: String, trim: true, maxlength: 1500, default: '' },
  careerGoals: { type: String, trim: true, maxlength: 1000, default: '' },
  languages: { type: [String], default: [] },
  preferredIndustries: { type: [String], default: [] },
  noticePeriod: { type: String, trim: true, maxlength: 100, default: '' },
  profileVisible: { type: Boolean, default: true },
  profilePhoto: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', default: null },
  cv: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', default: null },
  introVideo: { type: mongoose.Schema.Types.ObjectId, ref: 'Upload', default: null },
}, { _id: false });

const recruiterProfileSchema = new mongoose.Schema({
  companyName: { type: String, trim: true, maxlength: 160, default: '' },
  website: { type: String, trim: true, maxlength: 300, default: '' },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  hiringNeeds: { type: String, trim: true, maxlength: 1000, default: '' },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, required: true, enum: ['candidate', 'recruiter'] },
  phone: { type: String, trim: true, maxlength: 40, default: '' },
  country: { type: String, trim: true, maxlength: 100, default: '' },
  city: { type: String, trim: true, maxlength: 100, default: '' },
  timezone: { type: String, trim: true, maxlength: 100, default: '' },
  candidateProfile: { type: candidateProfileSchema, default: undefined },
  recruiterProfile: { type: recruiterProfileSchema, default: undefined },
}, { timestamps: true });

userSchema.pre('validate', function () {
  const profile = this.candidateProfile;
  if (profile && profile.salaryMin != null && profile.salaryMax != null && profile.salaryMin > profile.salaryMax) {
    this.invalidate('candidateProfile.salaryMax', 'Preferred salary maximum must be greater than or equal to the minimum.');
  }
});

module.exports = mongoose.model('User', userSchema);
