const fs = require('fs').promises;
const path = require('path');
const XLSX = require('xlsx');
const { parseFile } = require('./services/parserService');

async function runTests() {
  console.log('Starting Dataset Parser tests...');
  const filesToCleanup = [];

  try {
    // 1. Prepare dummy JSON file
    const jsonPath = path.join(__dirname, 'test_dummy.json');
    const jsonData = [
      { id: 1, name: 'Alice', role: 'Admin', score: 95.5 },
      { id: 2, name: 'Bob', role: 'User', score: 88.0 },
      { id: 3, name: 'Charlie', role: null, score: 72.3 }
    ];
    await fs.writeFile(jsonPath, JSON.stringify(jsonData, null, 2), 'utf-8');
    filesToCleanup.push(jsonPath);
    console.log('✓ Dummy JSON file created.');

    // 2. Prepare dummy CSV file (with quotes, commas, and blank values)
    const csvPath = path.join(__dirname, 'test_dummy.csv');
    const csvContent = `id,name,role,score
1,Alice,Admin,95.5
2,Bob,User,88
3,Charlie,,72.3`;
    await fs.writeFile(csvPath, csvContent, 'utf-8');
    filesToCleanup.push(csvPath);
    console.log('✓ Dummy CSV file created.');

    // 3. Prepare dummy XLSX file using SheetJS
    const xlsxPath = path.join(__dirname, 'test_dummy.xlsx');
    const xlsxData = [
      { id: 1, name: 'Alice', role: 'Admin', score: 95.5 },
      { id: 2, name: 'Bob', role: 'User', score: 88.0 },
      { id: 3, name: 'Charlie', role: null, score: 72.3 }
    ];
    const worksheet = XLSX.utils.json_to_sheet(xlsxData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    XLSX.writeFile(workbook, xlsxPath);
    filesToCleanup.push(xlsxPath);
    console.log('✓ Dummy XLSX file created.');

    // --- TEST JSON PARSING ---
    console.log('\nTesting JSON parsing...');
    const parsedJSON = await parseFile(jsonPath, 'test_dummy.json');
    console.log('Parsed JSON output:', parsedJSON);
    if (parsedJSON.length !== 3) throw new Error('JSON parsing row count mismatch');
    if (parsedJSON[0].name !== 'Alice') throw new Error('JSON parsing data content mismatch');
    if (parsedJSON[2].role !== null) throw new Error('JSON parsing null value mismatch');
    console.log('✓ JSON parsing verified successfully.');

    // --- TEST CSV PARSING ---
    console.log('\nTesting CSV parsing...');
    const parsedCSV = await parseFile(csvPath, 'test_dummy.csv');
    console.log('Parsed CSV output:', parsedCSV);
    if (parsedCSV.length !== 3) throw new Error('CSV parsing row count mismatch');
    if (parsedCSV[0].name !== 'Alice') throw new Error('CSV parsing data content mismatch');
    // Note: SheetJS might parse missing value as null if defval: null is set, let's verify
    if (parsedCSV[2].role !== null) throw new Error('CSV parsing null value mismatch');
    console.log('✓ CSV parsing verified successfully.');

    // --- TEST XLSX PARSING ---
    console.log('\nTesting XLSX parsing...');
    const parsedXLSX = await parseFile(xlsxPath, 'test_dummy.xlsx');
    console.log('Parsed XLSX output:', parsedXLSX);
    if (parsedXLSX.length !== 3) throw new Error('XLSX parsing row count mismatch');
    if (parsedXLSX[0].name !== 'Alice') throw new Error('XLSX parsing data content mismatch');
    if (parsedXLSX[2].role !== null) throw new Error('XLSX parsing null value mismatch');
    console.log('✓ XLSX parsing verified successfully.');

    console.log('\nAll parser tests PASSED successfully! 🎉');

  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    process.exitCode = 1;
  } finally {
    console.log('\nCleaning up test files...');
    for (const filePath of filesToCleanup) {
      try {
        await fs.unlink(filePath);
        console.log(`Cleaned up ${path.basename(filePath)}`);
      } catch (e) {
        console.error(`Failed to delete ${filePath}:`, e.message);
      }
    }
    console.log('Cleanup finished.');
  }
}

runTests();
