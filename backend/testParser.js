const { generateSummary } = require('./services/summaryService');

async function runTests() {
  console.log('Running Refactored Statistics Engine Tests...');

  try {
    // --- TEST: STATISTICS INCLUDING NUMERIC STRINGS ---
    console.log('\n--- Test: Numeric strings and Population Variance ---');
    const data = [
      { age: "10" },
      { age: 20 },
      { age: "30" },
      { age: 40 }
    ];
    // count: 4, mean: 25
    // variance: ((10-25)^2+(20-25)^2+(30-25)^2+(40-25)^2)/4 = 500/4 = 125
    const summary = generateSummary(data, 1024);
    const stats = summary.statistics.age;
    
    if (stats.count !== 4) throw new Error(`Expected count 4, got ${stats.count}`);
    if (stats.mean !== 25) throw new Error(`Expected mean 25, got ${stats.mean}`);
    if (stats.variance !== 125) throw new Error(`Expected variance 125, got ${stats.variance}`);
    
    console.log('✓ Numeric strings and variance verified.');

    // --- TEST: MODE METADATA ---
    console.log('\n--- Test: Mode metadata ---');
    const modeData = [{ col: 1 }, { col: 1 }, { col: 2 }, { col: 2 }];
    const statsMode = generateSummary(modeData, 1024).statistics.col.mode;
    
    if (!statsMode.values || statsMode.values.length !== 2) throw new Error('Expected 2 mode values');
    if (statsMode.frequency !== 2) throw new Error('Expected frequency 2');
    console.log('✓ Mode metadata verified.');

    console.log('\nAll tests PASSED successfully! 🎉');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exitCode = 1;
  }
}

runTests();
