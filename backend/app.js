
const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configure CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
  })
);

// Request middleware
app.use(express.json());
app.use(morgan('dev'));

// MongoDB connection
mongoose.set('strictQuery', false);

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log('Database connection Success!');
  })
  .catch(() => {
    console.error('Database connection failed');
  });

// Public health endpoint
app.get('/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'unavailable',
    db: connected ? 'connected' : 'disconnected'
  });
});

// API routes
app.use('/clients', require('./routes/clients'));
app.use('/events', require('./routes/events'));
app.use('/org', require('./routes/org'));
app.use('/services', require('./routes/services'));
app.use('/users', require('./routes/users'));

// Handle unknown endpoints
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found'
  });
});

// Centralized error handling
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error('API error:', err.name);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Invalid or missing required information'
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid record ID or data'
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      error: 'Record already exists'
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON request'
    });
  }

  res.status(500).json({
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
