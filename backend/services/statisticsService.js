/**
 * Statistics Service
 * Computes descriptive statistics for numeric columns.
 */

function calculateMean(data) {
  return data.reduce((a, b) => a + b, 0) / data.length;
}

function calculateMedian(data) {
  const sorted = [...data].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function calculateMode(data) {
  const freq = {};
  let maxFreq = 0;
  data.forEach(v => {
    freq[v] = (freq[v] || 0) + 1;
    if (freq[v] > maxFreq) maxFreq = freq[v];
  });
  
  if (maxFreq === 1) return { values: null, frequency: 1 };
  
  const modes = Object.keys(freq)
    .filter(k => freq[k] === maxFreq)
    .map(Number);
    
  return { values: modes, frequency: maxFreq };
}

/**
 * Calculates Population Variance: ∑(x - mean)² / N
 */
function calculateVariance(data, mean) {
  return data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / data.length;
}

function calculateStandardDeviation(variance) {
  return Math.sqrt(variance);
}

/**
 * Generates statistics for all numeric columns.
 */
function generateStatistics(parsedData, columnMetadata) {
  const statistics = {};
  const totalRows = parsedData.length;

  Object.keys(columnMetadata).forEach(col => {
    // Only process columns detected as Number (including numeric strings)
    if (columnMetadata[col].type === 'Number') {
      const values = parsedData
        .map(row => row[col])
        .filter(v => v !== null && v !== undefined && v !== '')
        .map(v => (typeof v === 'string' ? parseFloat(v) : v))
        .filter(v => !isNaN(v));
      
      if (values.length === 0) return;

      const count = values.length;
      const sorted = [...values].sort((a, b) => a - b);
      const sum = values.reduce((a, b) => a + b, 0);
      const mean = calculateMean(values);
      const variance = calculateVariance(values, mean);

      statistics[col] = {
        count,
        missing: totalRows - count,
        min: parseFloat(sorted[0].toFixed(2)),
        max: parseFloat(sorted[count - 1].toFixed(2)),
        range: parseFloat((sorted[count - 1] - sorted[0]).toFixed(2)),
        sum: parseFloat(sum.toFixed(2)),
        mean: parseFloat(mean.toFixed(2)),
        median: parseFloat(calculateMedian(values).toFixed(2)),
        mode: calculateMode(values),
        variance: parseFloat(variance.toFixed(2)),
        standardDeviation: parseFloat(calculateStandardDeviation(variance).toFixed(2))
      };
    }
  });

  return statistics;
}

module.exports = {
  generateStatistics
};
