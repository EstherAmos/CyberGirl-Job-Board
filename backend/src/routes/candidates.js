const express = require('express');
const User = require('../models/User');
const ProfileView = require('../models/ProfileView');
const Application = require('../models/Application');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

function csvArray(value) {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean).slice(0, 30);
  if (typeof value !== 'string') return undefined;
  return value.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 30);
}

router.get('/me', authenticate, requireRole('candidate'), async (req, res) => {
  const user = await User.findById(req.auth.sub)
    .populate('candidateProfile.profilePhoto', 'originalName contentType size')
    .populate('candidateProfile.cv', 'originalName contentType size')
    .populate('candidateProfile.introVideo', 'originalName contentType size');
  if (!user) return res.status(404).json({ message: 'Candidate profile not found.' });
  const views = await ProfileView.countDocuments({ candidate: user.id });
  return res.json({ user: user.toObject(), profileViews: views });
});

router.patch('/me', authenticate, requireRole('candidate'), async (req, res) => {
  const user = await User.findById(req.auth.sub);
  if (!user) return res.status(404).json({ message: 'Candidate profile not found.' });
  const allowedStrings = ['name', 'phone', 'country', 'city', 'timezone'];
  for (const key of allowedStrings) {
    if (typeof req.body[key] === 'string') user[key] = req.body[key].trim().slice(0, key === 'name' ? 120 : 100);
  }

  const profile = req.body.candidateProfile;
  if (profile && typeof profile === 'object' && !Array.isArray(profile)) {
    const stringFields = [
      'professionalTitle', 'category', 'linkedin', 'github', 'portfolio', 'salaryCurrency',
      'preferredSchedule', 'availableFrom', 'biography', 'careerGoals', 'noticePeriod',
    ];
    for (const key of stringFields) {
      if (typeof profile[key] === 'string') user.candidateProfile[key] = profile[key].trim().slice(0, key === 'biography' ? 1500 : 1000);
    }
    const listFields = [
      'preferredRoles', 'technicalSkills', 'softSkills', 'education', 'certifications',
      'experience', 'timezones', 'eligibleCountries', 'languages', 'preferredIndustries',
      'employmentTypes',
    ];
    for (const key of listFields) {
      const value = csvArray(profile[key]);
      if (value) user.candidateProfile[key] = value;
    }
    for (const key of ['yearsExperience', 'hoursPerWeek', 'salaryMin', 'salaryMax']) {
      if (profile[key] === '' || profile[key] === null) user.candidateProfile[key] = null;
      else if (Number.isFinite(Number(profile[key]))) user.candidateProfile[key] = Number(profile[key]);
    }
    if (typeof profile.openToContract === 'boolean') user.candidateProfile.openToContract = profile.openToContract;
    if (typeof profile.profileVisible === 'boolean') user.candidateProfile.profileVisible = profile.profileVisible;
  }
  await user.save();
  return res.json({ user: user.toObject() });
});

router.get('/', authenticate, requireRole('recruiter'), async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
  const query = { role: 'candidate', 'candidateProfile.profileVisible': true };
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { name: pattern },
      { 'candidateProfile.professionalTitle': pattern },
      { 'candidateProfile.category': pattern },
      { 'candidateProfile.technicalSkills': pattern },
    ];
  }
  const users = await User.find(query)
    .select('name country city candidateProfile.professionalTitle candidateProfile.category candidateProfile.yearsExperience candidateProfile.technicalSkills candidateProfile.preferredRoles candidateProfile.biography candidateProfile.linkedin candidateProfile.github candidateProfile.portfolio candidateProfile.profilePhoto candidateProfile.introVideo')
    .populate('candidateProfile.profilePhoto', 'originalName contentType')
    .limit(50)
    .sort({ updatedAt: -1 });
  return res.json({ candidates: users });
});

router.post('/:id/view', authenticate, requireRole('recruiter'), async (req, res) => {
  const candidate = await User.findOne({
    _id: req.params.id,
    role: 'candidate',
    'candidateProfile.profileVisible': true,
  });
  if (!candidate) return res.status(404).json({ message: 'This candidate profile is unavailable.' });
  const view = await ProfileView.create({ candidate: candidate.id, recruiter: req.auth.sub });
  return res.status(201).json({ viewedAt: view.createdAt });
});

router.get('/me/applications', authenticate, requireRole('candidate'), async (req, res) => {
  const applications = await Application.find({ candidate: req.auth.sub })
    .populate('job', 'title company location employmentType salaryMin salaryMax currency payBasis')
    .sort({ createdAt: -1 });
  return res.json({ applications });
});

module.exports = router;
