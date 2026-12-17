require('dotenv').config();

const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const candidateRoutes = require('./routes/candidates');
const jobRoutes = require('./routes/jobs');
const newsletterRoutes = require('./routes/newsletter');
const uploadRoutes = require('./routes/uploads');

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('This origin is not allowed by the API.'));
  },
}));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.send('Welcome to Cyber Girl Backend!');
});

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    message: connected ? 'Cyber Girl API and database are ready' : 'Cyber Girl API is waiting for MongoDB',
    status: connected ? 'OK' : 'DATABASE_UNAVAILABLE',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/uploads', uploadRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'The requested API route was not found.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === 'CastError') {
    return res.status(404).json({ message: 'The requested record was not found.' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'An account or record with that value already exists.' });
  }
  if (error.name === 'MulterError') {
    return res.status(400).json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'The file exceeds the 100 MB limit.' : error.message });
  }
  console.error(error);
  return res.status(error.status || 500).json({ message: error.message || 'An unexpected server error occurred.' });
});

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required. Add it to backend/.env before starting the API.');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Cyber Girl API connected to MongoDB and listening on port ${port}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error(`Could not start Cyber Girl API: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = app;
