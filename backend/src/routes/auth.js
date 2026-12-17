const bcrypt = require('bcryptjs');
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

function issueToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function validateJwtConfiguration() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    const error = new Error('Set JWT_SECRET to a random value of at least 32 characters in backend/.env.');
    error.status = 503;
    throw error;
  }
}

function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    country: user.country,
    city: user.city,
    timezone: user.timezone,
    candidateProfile: user.candidateProfile,
    recruiterProfile: user.recruiterProfile,
  };
}

router.post('/register', authLimiter, async (req, res) => {
  const { name, email, password, role } = req.body;
  if (typeof name !== 'string' || name.trim().length < 2 || typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' ||
      password.length < 10 || !['candidate', 'recruiter'].includes(role)) {
    return res.status(400).json({
      message: 'Enter a name, valid email, password of at least 10 characters, and account type.',
    });
  }
  validateJwtConfiguration();
  if (role === 'recruiter' && (typeof req.body.companyName !== 'string' || !req.body.companyName.trim())) {
    return res.status(400).json({ message: 'Company name is required for recruiter accounts.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
    phone: typeof req.body.phone === 'string' ? req.body.phone.trim().slice(0, 40) : '',
    country: typeof req.body.country === 'string' ? req.body.country.trim().slice(0, 100) : '',
    city: typeof req.body.city === 'string' ? req.body.city.trim().slice(0, 100) : '',
    timezone: typeof req.body.timezone === 'string' ? req.body.timezone.trim().slice(0, 100) : '',
    candidateProfile: role === 'candidate' ? req.body.candidateProfile || {} : undefined,
    recruiterProfile: role === 'recruiter' ? {
      companyName: req.body.companyName.trim().slice(0, 160),
      website: typeof req.body.website === 'string' ? req.body.website.trim().slice(0, 300) : '',
      description: typeof req.body.companyDescription === 'string' ? req.body.companyDescription.trim().slice(0, 2000) : '',
      hiringNeeds: typeof req.body.hiringNeeds === 'string' ? req.body.hiringNeeds.trim().slice(0, 1000) : '',
    } : undefined,
  });
  return res.status(201).json({ token: issueToken(user), user: safeUser(user) });
});

router.post('/login', authLimiter, async (req, res) => {
  validateJwtConfiguration();
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  return res.json({ token: issueToken(user), user: safeUser(user) });
});

router.get('/me', authenticate, async (req, res) => {
  const user = await User.findById(req.auth.sub);
  if (!user) return res.status(401).json({ message: 'This account is no longer available.' });
  return res.json({ user: safeUser(user) });
});

module.exports = router;
