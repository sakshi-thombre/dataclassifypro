const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Controller function for registering a new user
// Endpoint: POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    // 1. Destructure name, email, and password from the request body (req.body)
    const { name, email, password } = req.body || {};

    // 2. Validation: Ensure that all required fields are filled out
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields: name, email, and password.' 
      });
    }

    if (typeof name !== 'string' || name.trim().length < 1 || name.length > 120 || typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 10 || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ success: false, message: 'Enter a valid name and email and a password of at least 10 characters (maximum 72 UTF-8 bytes).' });
    }

    // 3. Duplicate Check: Check if a user with this email already exists in our database
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ 
        success: false,
        message: 'A user with this email address already exists.' 
      });
    }

    // 4. Secure Password: Hash the user's password using bcrypt before saving it
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 5. Database Save: Create a new user document in MongoDB with the hashed password
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // 6. Response: Return a success message and user details (safely excluding the password!)
    return res.status(201).json({
      success: true,
      message: 'User registered successfully!',
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.createdAt
      }
    });

  } catch (error) {
    console.error(`Error in registration: ${error.message}`);
    return res.status(500).json({ 
      success: false,
      message: 'Server error. Please try again later.' 
    });
  }
};

// Controller function for logging in an existing user
// Endpoint: POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    // 1. Get email and password from the request body
    const { email, password } = req.body || {};

    // 2. Validation: Ensure both fields are filled out
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    if (typeof email !== 'string' || email.length > 254 || typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ success: false, message: 'Invalid email or password format.' });
    }

    // 3. Find user: Look up the user in MongoDB by their email address
    const user = await User.findOne({ email });

    // 4. Check existence: If no user was found with that email, return an error
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // 5. Password matching: Compare the entered password with the hashed password in MongoDB
    const isPasswordMatch = await bcrypt.compare(password, user.password);

    // 6. Check match: If passwords don't match, return an error
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // 7. Token generation: Sign a new JWT with user data as payload
    const token = jwt.sign(
      { id: user._id, role: user.role }, // Payload (data stored in token)
      process.env.JWT_SECRET,            // Secret signature key
      { expiresIn: '30d' }               // Options (token expires in 30 days)
    );

    // 8. Return success: Send the token and user details (excluding password) back
    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error(`Error in login: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
};

// Controller function for getting the current logged-in user's profile
// Endpoint: GET /api/auth/profile
// This is a protected route. req.user is supplied by the protect middleware.
const getUserProfile = async (req, res) => {
  try {
    // Return success response with user profile data attached to req.user by protect middleware
    return res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully!',
      user: req.user
    });
  } catch (error) {
    console.error(`Error in getting profile: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile
};
