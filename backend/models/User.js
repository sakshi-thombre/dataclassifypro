const mongoose = require('mongoose');

// Define the User Schema
// This acts as a blueprint/template for how each User document should look inside our database.
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: 'user'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create the User Model
// This creates our interface for performing database queries and saving users.
const User = mongoose.model('User', userSchema);

// Export the User Model so we can use it in other parts of our application (like controllers)
module.exports = User;
