const { generateSummary } = require('./services/summaryService');

async function runTests() {
  console.log('Running Duplicate Detection Tests...');

  try {
    // --- TEST: NO DUPLICATES ---
    console.log('\n--- Test: No duplicates ---');
    const noDupData = [{ name: "Alice", age: 20 }, { name: "Bob", age: 21 }];
    const summaryNoDup = generateSummary(noDupData, 1024);
    if (summaryNoDup.duplicateInfo.duplicateRows !== 0) throw new Error('Should have 0 duplicates');
    console.log('✓ No duplicates detected.');

    // --- TEST: ONE DUPLICATE ---
    console.log('\n--- Test: One duplicate ---');
    const oneDupData = [{ name: "Alice", age: 20 }, { name: "Alice", age: 20 }];
    const summaryOneDup = generateSummary(oneDupData, 1024);
    if (summaryOneDup.duplicateInfo.duplicateRows !== 1) throw new Error('Should have 1 duplicate');
    if (summaryOneDup.duplicateInfo.duplicateIndexes[0] !== 1) throw new Error('Duplicate index should be 1');
    console.log('✓ One duplicate detected.');

    // --- TEST: DIFFERENT KEY ORDER ---
    console.log('\n--- Test: Different key order ---');
    const keyOrderData = [{ name: "Alice", age: 20 }, { age: 20, name: "Alice" }];
    const summaryKeyOrder = generateSummary(keyOrderData, 1024);
    if (summaryKeyOrder.duplicateInfo.duplicateRows !== 1) throw new Error('Different key order should be duplicate');
    console.log('✓ Key order inconsistency handled.');

    // --- TEST: INCONSISTENT COLUMNS ---
    console.log('\n--- Test: Inconsistent columns ---');
    const incColsData = [{ name: "Alice" }, { name: "Alice", age: 20 }, { name: "Alice", age: 20 }];
    // normalize: {name: "Alice", age: null}, {name: "Alice", age: 20}, {name: "Alice", age: 20}
    // Only last two are duplicates
    const summaryIncCols = generateSummary(incColsData, 1024);
    if (summaryIncCols.duplicateInfo.duplicateRows !== 1) throw new Error('Should be 1 duplicate');
    console.log('✓ Inconsistent columns handled.');

    // --- TEST: EMPTY DATASET ---
    console.log('\n--- Test: Empty dataset ---');
    const summaryEmpty = generateSummary([], 0);
    if (summaryEmpty.duplicateInfo.duplicateRows !== 0) throw new Error('Empty dataset should have 0 duplicates');
    console.log('✓ Empty dataset handled.');

    console.log('\nAll duplicate detection tests PASSED successfully! 🎉');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exitCode = 1;
  }
}

runTests();
