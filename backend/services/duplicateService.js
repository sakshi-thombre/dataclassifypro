/**
 * Duplicate Detection Service
 * 
 * Provides efficient O(n) detection of duplicate rows in a dataset.
 * Time Complexity: O(n * m), where n is the number of rows and m is the number of columns.
 * Space Complexity: O(n * m), for storing hashed representations of rows.
 */

/**
 * Normalizes a row object to ensure consistent key ordering and missing key handling.
 * Uses a pre-sorted list of columns for efficiency.
 * 
 * @param {Object} row - The row to normalize.
 * @param {Array<string>} sortedColumns - Pre-sorted list of all columns.
 * @returns {Object} - A normalized row with consistent keys.
 */
function normalizeRow(row, sortedColumns) {
  const normalized = {};
  for (let i = 0; i < sortedColumns.length; i++) {
    const col = sortedColumns[i];
    // Treat missing keys (undefined/null) consistently as null
    normalized[col] = row.hasOwnProperty(col) && row[col] !== undefined ? row[col] : null;
  }
  return normalized;
}

/**
 * Detects duplicate rows in the parsed dataset.
 * 
 * @param {Array<Object>} parsedData - The parsed dataset.
 * @param {Array<string>} allColumns - All unique columns in the dataset.
 * @returns {Object} - Duplicate detection statistics and row indexes.
 */
function detectDuplicates(parsedData, allColumns) {
  const totalRows = parsedData.length;
  if (totalRows === 0) {
    return { duplicateRows: 0, duplicatePercentage: 0, duplicateIndexes: [] };
  }

  // Optimize: Sort columns once before processing rows
  const sortedColumns = [...allColumns].sort();

  const seenRows = new Map();
  const duplicateIndexes = [];

  parsedData.forEach((row, index) => {
    const normalized = normalizeRow(row, sortedColumns);
    // Use JSON.stringify for hashing/comparison
    const rowHash = JSON.stringify(normalized);

    if (seenRows.has(rowHash)) {
      duplicateIndexes.push(index);
    } else {
      seenRows.set(rowHash, true);
    }
  });

  const duplicateRowsCount = duplicateIndexes.length;
  const duplicatePercentage = (duplicateRowsCount / totalRows) * 100;

  return {
    duplicateRows: duplicateRowsCount,
    duplicatePercentage: parseFloat(duplicatePercentage.toFixed(2)),
    duplicateIndexes
  };
}

module.exports = {
  detectDuplicates
};
