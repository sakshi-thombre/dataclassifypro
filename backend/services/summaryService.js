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
const { analyzeColumn } = require('./typeDetectionService');
const { generateStatistics } = require('./statisticsService');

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
  const columnMetadata = {};
  
  columns.forEach(col => {
    columnMetadata[col] = analyzeColumn(parsedData.map(row => row[col]));
  });

  return {
    isValid,
    hasHeaders,
    isEmpty,
    rowCount: parsedData.length,
    columnCount: columns.length,
    columns,
    columnMetadata,
    missingValues: detectMissingValues(parsedData, columns),
    duplicateInfo: detectDuplicates(parsedData, columns),
    statistics: generateStatistics(parsedData, columnMetadata),
    fileSizeFormatted: formatFileSize(fileSize)
  };
}

module.exports = {
  generateSummary
};
