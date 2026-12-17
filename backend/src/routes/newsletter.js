const express = require('express');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');

const router = express.Router();

router.post('/', async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  await NewsletterSubscriber.updateOne(
    { email },
    { $setOnInsert: { email } },
    { upsert: true, runValidators: true },
  );
  return res.status(201).json({ message: 'You’re on the list. Thank you for subscribing.' });
});

module.exports = router;
