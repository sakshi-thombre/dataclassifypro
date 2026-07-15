const express = require('express');
const router = express.Router();

// Import middlewares
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// Import controller
const { uploadFile } = require('../controllers/uploadController');

// Route for file upload
// Endpoint: POST /api/upload/file
// 
// Process Flow:
// 1. 'protect' runs first to verify the JWT token.
// 2. An inline middleware runs second to handle any errors Multer generates.
// 3. 'uploadFile' runs last to compile the response.
router.post('/file', protect, (req, res, next) => {
  console.log('Incoming file upload request...');
  // We execute 'upload.single()' manually. 
  // 'file' is the key name we expect inside our Form Data.
  upload.single('file')(req, res, (error) => {
    if (error) {
      console.error('Multer error:', error.message);
      // If Multer rejects the file (too big or wrong extension), return a clean 400 response
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    console.log('Multer successfully processed the file.');
    // If there were no upload errors, proceed to the controller function
    next();
  });
}, uploadFile);

module.exports = router;
