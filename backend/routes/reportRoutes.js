const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const fileService = require('../services/fileService');
const reportService = require('../services/reportService');

// Helper to validate report ownership
const validateOwnership = (report, userId) => {
  if (!report) throw { status: 404, message: 'Report not found' };
  if (report.userId.toString() !== userId) throw { status: 403, message: 'Unauthorized' };
  return report;
};

router.get('/reports', protect, async (req, res) => {
  try {
    const reports = await require('../models/Report').find({ userId: req.user.id }).populate('fileId', 'originalName').sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: reports });
  } catch (_) {
    return res.status(500).json({ success: false, message: 'Could not retrieve reports.' });
  }
});

// GET /api/history - Get all user files
router.get('/history', protect, async (req, res) => {
  try {
    const files = await fileService.getUserFiles(req.user.id);
    res.status(200).json({ success: true, data: files });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve history' });
  }
});

// GET /api/report/:id - Get a report by ID
router.get('/report/:id', protect, async (req, res) => {
  try {
    const report = await reportService.getReportById(req.params.id);
    validateOwnership(report, req.user.id);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    const status = error.status || 500;
    res.status(status).json({ success: false, message: error.message || 'Failed to retrieve report' });
  }
});

// DELETE /api/report/:id - Delete a report
router.delete('/report/:id', protect, async (req, res) => {
  try {
    const report = await reportService.getReportById(req.params.id);
    validateOwnership(report, req.user.id);
    await reportService.deleteReport(req.params.id);
    const fileId = report.fileId?._id;
    if (fileId && !(await require('../models/Report').exists({ fileId }))) {
      await require('../models/File').deleteOne({ _id: fileId, userId: req.user.id });
    }
    res.status(200).json({ success: true, message: 'Report deleted successfully' });
  } catch (error) {
    const status = error.status || 500;
    res.status(status).json({ success: false, message: error.message || 'Failed to delete report' });
  }
});

module.exports = router;
