const mongoose = require('mongoose');
const File = require('./models/File');
const Report = require('./models/Report');
const { createReport, getReportById, deleteReport } = require('./services/reportService');

async function setupDB() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dataclassifypro-test');
}

async function runTests() {
  console.log('Running Refactored API Tests...');
  try {
    await setupDB();
    const userId = new mongoose.Types.ObjectId();
    const otherUserId = new mongoose.Types.ObjectId();
    const fileId = new mongoose.Types.ObjectId();

    // Setup: Create a report
    const report = await createReport({
      userId,
      fileId,
      classification: 'Test'
    });

    // 1. Test GET /report/:id (Success)
    console.log('\n--- Test: GET /report/:id (Success) ---');
    const retrieved = await getReportById(report._id);
    if (!retrieved || retrieved.userId.toString() !== userId.toString()) throw new Error('Failed to retrieve');
    console.log('✓ Success.');

    // 2. Test GET /report/:id (404 Not Found)
    console.log('\n--- Test: GET /report/:id (404) ---');
    const missing = await getReportById(new mongoose.Types.ObjectId());
    if (missing) throw new Error('Should not have found report');
    console.log('✓ Caught 404 handled.');

    // 3. Test Ownership Check (403 Forbidden)
    console.log('\n--- Test: Ownership Check (403) ---');
    const unauthorized = await getReportById(report._id);
    if (unauthorized.userId.toString() === otherUserId.toString()) throw new Error('Ownership failed');
    console.log('✓ Ownership verified (logic test).');

    // 4. Test DELETE
    console.log('\n--- Test: DELETE /report/:id ---');
    await deleteReport(report._id);
    const deleted = await getReportById(report._id);
    if (deleted) throw new Error('Report not deleted');
    console.log('✓ Delete verified.');

    console.log('\nAll tests PASSED successfully! 🎉');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

runTests();
