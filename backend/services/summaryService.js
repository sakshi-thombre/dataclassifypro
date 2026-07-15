/**
 * Formats file size in bytes to a human-readable string.
 * Supports: B, KB, MB, GB.
 * 
 * @param {number} bytes - The file size in bytes.
 * @returns {string} - Formatted size (e.g., "512 B", "12.45 KB").
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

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
  const nonNullValues = values.filter(v => v !== null && v !== undefined);
  if (nonNullValues.length === 0) return 'Null';

  const types = new Set(nonNullValues.map(v => detectValueType(v)));
  return types.size === 1 ? Array.from(types)[0] : 'Mixed';
}

/**
 * Generates an improved dataset summary.
 */
function generateSummary(parsedData, fileSize) {
  const isEmpty = parsedData.length === 0;
  const hasHeaders = !isEmpty && Object.keys(parsedData[0]).length > 0;
  const isValid = !isEmpty; // Example rule: dataset is valid if not empty
  
  const columnSet = new Set();
  parsedData.forEach(row => {
    Object.keys(row).forEach(key => columnSet.add(key));
  });
  
  const columns = Array.from(columnSet);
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
    fileSizeFormatted: formatFileSize(fileSize)
  };
}

module.exports = {
  generateSummary
};
