const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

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
app.use(cors());

// express.json allows our server to parse JSON bodies in incoming requests
app.use(express.json());

// express.urlencoded allows parsing of URL-encoded bodies (form submissions)
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'uploads' directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routes
// Prefixes auth routes with '/api/auth'
app.use('/api/auth', authRoutes);

// Prefixes upload routes with '/api/upload'
// This maps POST /file inside uploadRoutes to POST /api/upload/file
app.use('/api/upload', uploadRoutes);

// Prefixes report routes with '/api'
app.use('/api', reportRoutes);

// Base route for sanity check
app.get('/', (req, res) => {
  res.status(200).json({
    message: "Welcome to the Data Classify Pro API!",
    status: "Active"
  });
});

module.exports = app;
