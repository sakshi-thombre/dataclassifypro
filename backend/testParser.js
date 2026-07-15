const { analyzeColumn } = require('./services/typeDetectionService');

async function runTests() {
  console.log('Running Improved Data Type Detection Tests...');

  try {
    // --- TEST: STRICT NUMERIC DETECTION ---
    console.log('\n--- Test: Strict Numeric Detection ---');
    const validNums = [10, -10, 3.14, 0, 0.5, -0.5, "10", "-10", "3.14"];
    const invalidNums = ["123abc", "12e", "10-20", "12.3.4", "abc123", "", " "];
    
    for (const val of validNums) {
      if (analyzeColumn([val]).type !== 'Number') throw new Error(`Should be Number: ${val}`);
    }
    for (const val of invalidNums) {
      const type = analyzeColumn([val]).type;
      if (type === 'Number') throw new Error(`Should NOT be Number: ${val}`);
    }
    console.log('✓ Strict numeric detection verified.');

    // --- TEST: NULL COLUMN CONFIDENCE ---
    console.log('\n--- Test: Null column confidence ---');
    const nullCol = [null, undefined, "", "  "];
    const summaryNull = analyzeColumn(nullCol);
    if (summaryNull.type !== 'Null') throw new Error('Should be Null type');
    if (summaryNull.confidence !== 100) throw new Error('Null confidence should be 100');
    console.log('✓ Null column confidence 100 verified.');

    // --- TEST: MIXED DATA ---
    console.log('\n--- Test: Mixed types ---');
    const mixedData = [10, 'text'];
    const summaryMixed = analyzeColumn(mixedData);
    if (summaryMixed.type !== 'Mixed') throw new Error('col should be Mixed');
    if (summaryMixed.confidence !== 50) throw new Error('col confidence should be 50');
    console.log('✓ Mixed type detection verified.');

    console.log('\nAll tests PASSED successfully! 🎉');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exitCode = 1;
  }
}

runTests();
