const assert = require('node:assert/strict');
const { after, test } = require('node:test');
const app = require('../src/app');
const Job = require('../src/models/Job');
const mongoose = require('mongoose');

const server = app.listen(0);
const baseUrl = new Promise((resolve) => {
  server.once('listening', () => resolve(`http://127.0.0.1:${server.address().port}`));
});

after(() => new Promise((resolve, reject) => {
  server.close((error) => error ? reject(error) : resolve());
}));

test('health reports when MongoDB is not connected', async () => {
  const response = await fetch(`${await baseUrl}/api/health`);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).status, 'DATABASE_UNAVAILABLE');
});

test('registration validates input before accessing MongoDB', async () => {
  const response = await fetch(`${await baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: 'short' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /valid email/i);
});

test('candidate profile and private uploads require a signed-in account', async () => {
  const profile = await fetch(`${await baseUrl}/api/candidates/me`);
  const upload = await fetch(`${await baseUrl}/api/uploads/example`);
  assert.equal(profile.status, 401);
  assert.equal(upload.status, 401);
});

test('job validation enforces the minimum weekly hours and a valid salary range', async () => {
  const job = new Job({
    recruiter: new mongoose.Types.ObjectId(),
    title: 'Test role',
    company: 'Test company',
    category: 'Software development',
    employmentType: 'Flexible schedule',
    schedule: 'Self-scheduled',
    hoursPerWeek: 19,
    description: 'A role with enough detail.',
    salaryMin: 80,
    salaryMax: 60,
  });
  const error = await job.validate().catch((validationError) => validationError);
  assert.ok(error.errors.hoursPerWeek);
  assert.match(error.errors.salaryMax.message, /greater than or equal/i);
});
