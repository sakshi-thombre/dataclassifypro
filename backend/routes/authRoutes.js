const express = require('express');
const router = express.Router();
const { rateLimit } = require('express-rate-limit');
// Development-scale protection; production requires a shared rate-limit store.
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 25, standardHeaders: 'draft-8', legacyHeaders: false, message: { success: false, message: 'Too many attempts. Try again later.' } });

// Import the controller functions
const { registerUser, loginUser, getUserProfile } = require('../controllers/authController');

// Import the authentication protection middleware
const { protect } = require('../middleware/authMiddleware');

// Route for registration
// POST /api/auth/register
router.post('/register', authLimiter, registerUser);

// Route for login
// POST /api/auth/login
router.post('/login', authLimiter, loginUser);

// Protected route for getting user profile
// GET /api/auth/profile
// The 'protect' middleware runs first. If valid, 'getUserProfile' runs next.
router.get('/profile', protect, getUserProfile);

// Export the router so that it can be mounted in app.js
module.exports = router;
