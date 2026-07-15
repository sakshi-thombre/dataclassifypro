// Controller for handling file uploads
const uploadFile = (req, res) => {
  try {
    // 1. Check if a file was actually uploaded and populated by Multer
    if (!req.file) {
      console.warn('Upload failed: No file found in req.file');
      return res.status(400).json({
        success: false,
        message: 'No file uploaded or file was rejected due to format mismatch.'
      });
    }

    console.log('File metadata received in controller:', req.file.originalname);
    // 2. Format a user-friendly size display (e.g., "24.50 KB" or "1.20 MB")
    const sizeInKB = (req.file.size / 1024).toFixed(2) + ' KB';

    // 3. Send a successful response containing all the metadata about the uploaded file
    return res.status(200).json({
      success: true,
      message: 'File uploaded successfully!',
      fileDetails: {
        originalName: req.file.originalname,     // Original name (e.g., "students.csv")
        storedName: req.file.filename,           // Unique timestamped name inside "uploads/" folder
        filePath: req.file.path.replace(/\\/g, '/'), // Replace backslashes with forward slashes for URLs
        fileSize: req.file.size,                  // Exact file size in bytes
        fileSizeFormatted: sizeInKB,             // Readable size format
        mimeType: req.file.mimetype,              // Document type identifier
        uploadedAt: new Date()                    // Current timestamp
      }
    });

  } catch (error) {
    // Handle unexpected server errors
    console.error(`Error in uploadFile controller: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'An unexpected server error occurred during file upload.'
    });
  }
};

module.exports = {
  uploadFile
};
