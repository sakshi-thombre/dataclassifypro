/**
 * Formats file size in bytes to a human-readable string.
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Helper to collect all unique columns across all rows.
 */
function collectColumns(parsedData) {
  const columnSet = new Set();
  parsedData.forEach(row => {
    Object.keys(row).forEach(key => columnSet.add(key));
  });
  return Array.from(columnSet);
}

const { detectDuplicates } = require('./duplicateService');
// ... (isDateString, detectValueType, detectColumnType, detectMissingValues remain unchanged)

/**
 * Checks if a string represents a valid date format.
 */
function isDateString(val) {
  if (typeof val !== 'string') return false;
  if (/^\s*\d+\s*$/.test(val)) return false;
  const parsedTimestamp = Date.parse(val);
  return !isNaN(parsedTimestamp) && /[-/:\.]|T/.test(val);
}

/**
 * Detects the type of a single value.
 */
function detectValueType(val) {
  if (val === null || val === undefined) return 'Null';
  if (val instanceof Date) return 'Date';
  if (typeof val === 'number') return 'Number';
  if (typeof val === 'boolean') return 'Boolean';
  if (isDateString(val)) return 'Date';
  return 'String';
}

/**
 * Detects column type based on improved rules:
 * - Ignores null/undefined.
 * - Single type -> returns type name.
 * - Multiple types -> returns 'Mixed'.
 * - All null -> returns 'Null'.
 */
function detectColumnType(values) {
  const nonNullValues = values.filter(v => v !== null && v !== undefined && !(typeof v === 'string' && v.trim() === ''));
  if (nonNullValues.length === 0) return 'Null';

  const types = new Set(nonNullValues.map(v => detectValueType(v)));
  return types.size === 1 ? Array.from(types)[0] : 'Mixed';
}

/**
 * Detects missing values in the dataset (null, undefined, empty/whitespace strings).
 * Returns count and percentage.
 * 
 * @param {Array<Object>} parsedData - The dataset.
 * @param {Array<string>} columns - List of columns.
 * @returns {Object} - Missing value statistics per column.
 */
function detectMissingValues(parsedData, columns) {
  const totalRows = parsedData.length;
  const missingStats = {};

  columns.forEach(col => {
    let count = 0;
    parsedData.forEach(row => {
      const val = row[col];
      if (val === null || val === undefined || (typeof val === 'string' && val.trim() === '')) {
        count++;
      }
    });

    const percentage = totalRows > 0 ? (count / totalRows) * 100 : 0;
    missingStats[col] = {
      count,
      percentage: parseFloat(percentage.toFixed(2))
    };
  });
  return missingStats;
}

/**
 * Generates an improved dataset summary.
 */
function generateSummary(parsedData, fileSize) {
  const isEmpty = parsedData.length === 0;
  const hasHeaders = !isEmpty && Object.keys(parsedData[0]).length > 0;
  const isValid = !isEmpty; 
  
  const columns = collectColumns(parsedData);
  const columnTypes = {};
  
  columns.forEach(col => {
    columnTypes[col] = detectColumnType(parsedData.map(row => row[col]));
  });

  return {
    isValid,
    hasHeaders,
    isEmpty,
    rowCount: parsedData.length,
    columnCount: columns.length,
    columns,
    columnTypes,
    missingValues: detectMissingValues(parsedData, columns),
    duplicateInfo: detectDuplicates(parsedData, columns),
    fileSizeFormatted: formatFileSize(fileSize)
  };
}

module.exports = {
  generateSummary
};
