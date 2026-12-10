const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware function to protect private routes
const protect = async (req, res, next) => {
  let token;

  // 1. Check if the Authorization header is present and starts with 'Bearer'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 2. Extract the token from the header
      // The header format is: "Bearer <token_string_here>"
      // Splitting by space gives: ["Bearer", "<token_string_here>"]
      // We take the element at index 1 to get the token.
      token = req.headers.authorization.split(' ')[1];

      // 3. Verify the token signature using our server's secret key
      // If the signature is valid, it decodes the payload and returns it.
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Find the user in our database using the ID decoded from the token payload
      // We use .select('-password') to exclude the password field for security
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) return res.status(401).json({ success: false, message: 'User no longer exists.' });
      return next();
    } catch (error) {
      // This catch block executes if the token is expired, tampered with, or invalid
      console.error(`Authorization error: ${error.message}`);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token verification failed.'
      });
    }
  }

  // 6. If no token was found in the header, block access
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided.'
    });
  }
};

module.exports = { protect };
