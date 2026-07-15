const Report = require('../models/Report');

async function createReport(reportData) {
  return await Report.create(reportData);
}

async function getReportById(reportId) {
  // Populate the linked File document for better frontend usability
  return await Report.findById(reportId).populate('fileId');
}

async function deleteReport(reportId) {
  return await Report.findByIdAndDelete(reportId);
}

module.exports = {
  createReport,
  getReportById,
  deleteReport
};
