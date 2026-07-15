const fs = require('fs').promises;
const path = require('path');
const XLSX = require('xlsx');
const { parseFile } = require('./services/parserService');
const { generateSummary } = require('./services/summaryService');

async function runTests() {
  console.log('Running Improved Dataset Parser & Summary tests...');
  const filesToCleanup = [];

  try {
    // --- TEST: MIXED TYPES AND NULLS ---
    console.log('\n--- Test: Mixed types and nulls ---');
    const mixedData = [
      { col1: 10, col2: 'A', col3: true },
      { col1: null, col2: 'B', col3: false },
      { col1: 20, col2: 'C', col3: null }
    ];
    // col1: Number + null -> Number
    // col2: String + String -> String
    // col3: Boolean + null -> Boolean
    const summaryMixed = generateSummary(mixedData, 1024);
    if (summaryMixed.columnTypes.col1 !== 'Number') throw new Error('col1 should be Number');
    if (summaryMixed.columnTypes.col2 !== 'String') throw new Error('col2 should be String');
    if (summaryMixed.columnTypes.col3 !== 'Boolean') throw new Error('col3 should be Boolean');
    console.log('✓ Mixed types with nulls verified.');

    // --- TEST: TRUE MIXED ---
    console.log('\n--- Test: True Mixed types ---');
    const trueMixedData = [
      { col1: 10 },
      { col1: 'text' }
    ];
    const summaryTrueMixed = generateSummary(trueMixedData, 1024);
    if (summaryTrueMixed.columnTypes.col1 !== 'Mixed') throw new Error('col1 should be Mixed');
    console.log('✓ True mixed types verified.');

    // --- TEST: FILE SIZE FORMATTING ---
    console.log('\n--- Test: File size formatting ---');
    const s1 = generateSummary([], 512).fileSizeFormatted;
    const s2 = generateSummary([], 12.45 * 1024).fileSizeFormatted;
    const s3 = generateSummary([], 3.41 * 1024 * 1024).fileSizeFormatted;
    const s4 = generateSummary([], 1.20 * 1024 * 1024 * 1024).fileSizeFormatted;
    if (s1 !== '512 B') throw new Error(`Expected 512 B, got ${s1}`);
    if (s2 !== '12.45 KB') throw new Error(`Expected 12.45 KB, got ${s2}`);
    if (s3 !== '3.41 MB') throw new Error(`Expected 3.41 MB, got ${s3}`);
    if (s4 !== '1.2 GB') throw new Error(`Expected 1.2 GB, got ${s4}`);
    console.log('✓ File size formatting verified.');

    // --- TEST: EMPTY DATASET ---
    console.log('\n--- Test: Empty dataset ---');
    const summaryEmpty = generateSummary([], 0);
    if (!summaryEmpty.isEmpty) throw new Error('Should be empty');
    if (summaryEmpty.isValid) throw new Error('Should not be valid');
    console.log('✓ Empty dataset detection verified.');

    console.log('\nAll improved tests PASSED successfully! 🎉');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exitCode = 1;
  } finally {
    for (const filePath of filesToCleanup) {
      try { await fs.unlink(filePath); } catch (e) {}
    }
  }
}

runTests();
