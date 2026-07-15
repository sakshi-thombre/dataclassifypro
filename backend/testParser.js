const { generateSummary } = require('./services/summaryService');

async function runTests() {
  console.log('Running Refactored Step 8.3 Tests...');

  try {
    // --- TEST: INCONSISTENT COLUMNS ---
    console.log('\n--- Test: Inconsistent columns ---');
    const inconsistentData = [
      { name: "Alice" },
      { name: "Bob", salary: 1000 },
      { salary: 2000 }
    ];
    const summaryInc = generateSummary(inconsistentData, 1024);
    // name appears in 1 row (row 0, row 1), missing in 1 (row 2). Wait, check logic.
    // name exists in row 0, 1. missing in row 2?
    // Row 0: name="Alice"
    // Row 1: name="Bob"
    // Row 2: name=undefined
    // Missing: row 2.
    // Salary: missing in row 0.
    if (summaryInc.missingValues.name.count !== 1) throw new Error(`Expected 1 missing name, got ${summaryInc.missingValues.name.count}`);
    if (summaryInc.missingValues.salary.count !== 1) throw new Error(`Expected 1 missing salary, got ${summaryInc.missingValues.salary.count}`);
    if (summaryInc.columnCount !== 2) throw new Error(`Expected 2 columns, got ${summaryInc.columnCount}`);
    console.log('✓ Inconsistent columns detection verified.');

    // --- TEST: MISSING VALUE PERCENTAGES ---
    console.log('\n--- Test: Missing value percentages ---');
    const percentData = [
      { col1: 1 },
      { col1: null },
      { col1: null },
      { col1: null }
    ];
    const summaryPercent = generateSummary(percentData, 1024);
    // count=3, total=4 -> 75%
    if (summaryPercent.missingValues.col1.percentage !== 75.0) throw new Error(`Expected 75%, got ${summaryPercent.missingValues.col1.percentage}`);
    console.log('✓ Missing value percentages verified.');

    // --- TEST: EMPTY DATASET ---
    console.log('\n--- Test: Empty dataset ---');
    const summaryEmpty = generateSummary([], 0);
    if (!summaryEmpty.isEmpty) throw new Error('Should be empty');
    console.log('✓ Empty dataset detection verified.');

    // --- TEST: ONLY MISSING VALUES ---
    console.log('\n--- Test: Only missing values ---');
    const onlyMissing = [{ col1: null }, { col1: '' }];
    const summaryOnlyMissing = generateSummary(onlyMissing, 1024);
    if (summaryOnlyMissing.missingValues.col1.count !== 2) throw new Error('Should have 2 missing');
    if (summaryOnlyMissing.missingValues.col1.percentage !== 100) throw new Error('Should be 100%');
    console.log('✓ Only missing values detected.');

    console.log('\nAll tests PASSED successfully! 🎉');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exitCode = 1;
  }
}

runTests();
