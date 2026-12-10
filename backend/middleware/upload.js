const multer = require('multer');
const path = require('path');

// 1. Storage Configuration
// diskStorage lets us fully control where uploaded files are saved and how they are named.
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Specifies that files should be stored inside the 'uploads' directory
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    // Generates a unique filename using a timestamp and a random number
    // This prevents files with the same name from overwriting each other!
    // Example: "mydata" becomes "mydata-1719876543210-4829381.json"
    
    // Get the file extension (e.g., '.csv', '.json', '.xlsx')
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, require('crypto').randomUUID() + ext);
  }
});

// 2. File Filter Configuration
// Filters out any file types that are not explicitly allowed.
const fileFilter = (req, file, cb) => {
  // Get the file extension
  const ext = path.extname(file.originalname).toLowerCase();
  
  // Define an array of allowed extensions
  const allowedExtensions = ['.csv', '.xlsx', '.json', '.txt', '.pdf', '.docx'];
  
  // Check if the uploaded file's extension is included in our allowed list
  if (allowedExtensions.includes(ext)) {
    // Accept the file by passing 'null' as the error and 'true' as the acceptance status
    cb(null, true);
  } else {
    // Reject the file by passing a custom error object and 'false' as the status
    cb(new Error('Invalid file format. Only CSV, XLSX, JSON, TXT, PDF, and DOCX files are allowed!'), false);
  }
};

// 3. Set Constraints
// Configures constraints like maximum file size.
const limits = {
  fileSize: 10 * 1024 * 1024 // 10 Megabytes in bytes (10 * 1024 Kilobytes * 1024 Bytes)
};

// 4. Combine Configurations into a Multer Instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: limits
});

module.exports = upload;
