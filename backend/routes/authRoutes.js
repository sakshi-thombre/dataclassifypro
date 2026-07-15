const express = require('express');
const router = express.Router();

// Import the controller functions
const { registerUser, loginUser, getUserProfile } = require('../controllers/authController');

// Import the authentication protection middleware
const { protect } = require('../middleware/authMiddleware');

// Route for registration
// POST /api/auth/register
router.post('/register', registerUser);

// Route for login
// POST /api/auth/login
router.post('/login', loginUser);

// Protected route for getting user profile
// GET /api/auth/profile
// The 'protect' middleware runs first. If valid, 'getUserProfile' runs next.
router.get('/profile', protect, getUserProfile);

// Export the router so that it can be mounted in app.js
module.exports = router;
