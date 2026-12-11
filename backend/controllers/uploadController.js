const fs = require('fs').promises;
const { parseFile } = require('../services/parserService');
const { scanDataset } = require('../services/detectionService');
const { createFile } = require('../services/fileService');
const { createReport } = require('../services/reportService');
const File = require('../models/File');
const { getPolicy } = require('../services/policyService');

const uploadFile = async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'Choose a file to scan.' });
  let fileDoc;
  try {
    let rows;
    try {
      rows = await parseFile(req.file.path, req.file.originalname);
      if (!rows.length || !rows.every(row => row && typeof row === 'object' && !Array.isArray(row))) throw new Error('Dataset must contain rows of objects.');
    } catch (_) {
      return res.status(400).json({ success: false, message: 'Could not read file contents. Check the format, ensure it is not empty, and note that scanned images require OCR.' });
    }
    const summary = { rowCount: rows.length, columnCount: new Set(rows.flatMap(row => Object.keys(row))).size };
    const result = scanDataset(rows, await getPolicy(req.user.id));
    fileDoc = await createFile({ userId: req.user.id, originalName: req.file.originalname, fileType: req.file.mimetype || 'application/octet-stream', fileSize: req.file.size });
    let report;
    try {
      report = await createReport({ userId: req.user.id, fileId: fileDoc._id, classification: result.classification, summary: result.rationale, recommendations: result.recommendations, analysisResults: { findings: result.findings, limitations: result.limitations, rowCount: summary.rowCount, columnCount: summary.columnCount } });
    } catch (error) {
      await File.findByIdAndDelete(fileDoc._id);
      throw error;
    }
    return res.status(200).json({ success: true, reportId: report._id, fileName: fileDoc.originalName, scannedAt: report.createdAt, datasetSummary: { rowCount: summary.rowCount, columnCount: summary.columnCount }, ...result });
  } catch (error) {
    console.error('File processing failed:', error.name);
    return res.status(500).json({ success: false, message: 'The scan could not be completed.' });
  } finally {
    try { await fs.unlink(req.file.path); } catch (error) { if (error.code !== 'ENOENT') console.error('Temporary file cleanup failed:', error.code); }
  }
};
module.exports = { uploadFile };
