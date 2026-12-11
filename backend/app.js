const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('node:path');
const mongoose = require('mongoose');

// Import routes
const authRoutes = require('./routes/authRoutes');
const uploadRoutes = require('./routes/uploadRoutes'); // Import file upload routes
const reportRoutes = require('./routes/reportRoutes'); // Import report routes

// Initialize the Express application
const app = express();

// Global Middleware Configuration
// morgan logs incoming requests to the terminal so we can see what's happening
app.use(morgan('dev'));

// cors allows our frontend (when we have one) to connect to this API
if (process.env.SERVE_FRONTEND !== 'true') app.use(cors());

// express.json allows our server to parse JSON bodies in incoming requests
app.use(express.json());

// express.urlencoded allows parsing of URL-encoded bodies (form submissions)
app.use(express.urlencoded({ extended: true }));


// Mount routes
// Prefixes auth routes with '/api/auth'
app.use('/api/auth', authRoutes);

// Prefixes upload routes with '/api/upload'
// This maps POST /file inside uploadRoutes to POST /api/upload/file
app.use('/api/upload', uploadRoutes);

// Prefixes report routes with '/api'
app.use('/api', reportRoutes);
app.use('/api/monitor', require('./routes/monitorRoutes'));
app.use('/api/policy', require('./routes/policyRoutes'));

app.get('/healthz', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ ready });
});

if (process.env.SERVE_FRONTEND === 'true') {
  app.use(express.static(path.resolve(__dirname, '../frontend/dist')));
} else {
  app.get('/', (req, res) => res.json({ message: 'Welcome to the Data Classify Pro API!', status: 'Active' }));
}

module.exports = app;
