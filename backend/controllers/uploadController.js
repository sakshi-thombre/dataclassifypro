// Controller for handling file uploads
const { parseFile } = require('../services/parserService');
const { generateSummary } = require('../services/summaryService');
const { createFile } = require('../services/fileService');

const uploadFile = async (req, res) => {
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
    
    // 2. Parse the uploaded file using the modular parsing service
    console.log('Parsing file:', req.file.filename);
    let parsedData;
    try {
      parsedData = await parseFile(req.file.path, req.file.originalname);
    } catch (parseError) {
      console.error(`Parsing error for file ${req.file.originalname}: ${parseError.message}`);
      return res.status(400).json({
        success: false,
        message: `Failed to parse file: ${parseError.message}`
      });
    }

    console.log(`Successfully parsed ${parsedData.length} records from ${req.file.originalname}`);

    // 3. Generate the dataset summary using the summary service
    console.log('Generating dataset summary...');
    let summary;
    try {
      summary = generateSummary(parsedData, req.file.size);
    } catch (summaryError) {
      console.error(`Summary generation error for file ${req.file.originalname}: ${summaryError.message}`);
      return res.status(500).json({
        success: false,
        message: `Failed to generate dataset summary: ${summaryError.message}`
      });
    }

    // 4. Save file metadata to MongoDB
    const fileDoc = await createFile({
      userId: req.user.id,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      filePath: req.file.path.replace(/\\/g, '/'),
      fileType: req.file.mimetype,
      fileSize: req.file.size
    });

    // 5. Send a successful response containing metadata, the summary, and the new file ID
    return res.status(200).json({
      success: true,
      message: 'File uploaded, parsed, and summarized successfully!',
      fileId: fileDoc._id,
      fileDetails: {
        originalName: req.file.originalname,
        storedName: req.file.filename,
        filePath: req.file.path.replace(/\\/g, '/'),
        fileSize: req.file.size,
        fileSizeFormatted: summary.fileSizeFormatted,
        mimeType: req.file.mimetype,
        uploadedAt: new Date()
      },
      datasetSummary: {
        isValid: summary.isValid,
        hasHeaders: summary.hasHeaders,
        isEmpty: summary.isEmpty,
        rowCount: summary.rowCount,
        columnCount: summary.columnCount,
        columns: summary.columns,
        columnMetadata: summary.columnMetadata,
        missingValues: summary.missingValues,
        duplicateInfo: summary.duplicateInfo
      }
    });

  } catch (error) {
    // Handle unexpected server errors
    console.error(`Error in uploadFile controller: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'An unexpected server error occurred during file upload and processing.'
    });
  }
};

module.exports = {
  uploadFile
};
