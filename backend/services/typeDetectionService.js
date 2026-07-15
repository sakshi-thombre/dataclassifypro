/**
 * Data Type Detection Service
 * Analyzes column data to determine type, nullability, confidence, and sample values.
 */

/**
 * Strict regex for numeric values (integers and decimals, optional negative sign).
 * Rejects scientific notation (e.g., "12e").
 */
const NUMERIC_REGEX = /^-?\d+(\.\d+)?$/;

/**
 * Enhanced Date parser.
 */
function isDate(val) {
  if (typeof val !== 'string' && !(val instanceof Date)) return false;
  if (val instanceof Date) return true;
  // Exclude purely numeric strings
  if (/^\s*\d+\s*$/.test(val)) return false;
  const timestamp = Date.parse(val);
  return !isNaN(timestamp);
}

/**
 * Detects the type of a single value based on strict production rules.
 */
function getValueType(val) {
  if (val === null || val === undefined || (typeof val === 'string' && val.trim() === '')) {
    return 'Null';
  }
  
  // Directly detected numbers
  if (typeof val === 'number') return 'Number';
  
  // String-based detection
  if (typeof val === 'string') {
    const trimmed = val.trim();
    // Strict numeric check
    if (NUMERIC_REGEX.test(trimmed)) return 'Number';
    
    const lower = trimmed.toLowerCase();
    if (lower === 'true' || lower === 'false') return 'Boolean';
    if (isDate(trimmed)) return 'Date';
    return 'String';
  }
  
  if (typeof val === 'boolean') return 'Boolean';
  if (val instanceof Date) return 'Date';
  
  return 'String';
}

/**
 * Analyzes a column to determine type, nullability, confidence, and samples.
 */
function analyzeColumn(values) {
  const total = values.length;
  const nonNullValues = values.filter(v => v !== null && v !== undefined && !(typeof v === 'string' && v.trim() === ''));
  const nullable = nonNullValues.length < total;
  
  // Improvement 2: Confidence 100% for all-null columns
  if (nonNullValues.length === 0) {
    return { type: 'Null', nullable: true, confidence: 100, sampleValues: [] };
  }

  const typeCounts = {};
  nonNullValues.forEach(v => {
    const t = getValueType(v);
    typeCounts[t] = (typeCounts[t] || 0) + 1;
  });

  const types = Object.keys(typeCounts);
  let finalType;
  let confidence = 100;

  if (types.length === 1) {
    finalType = types[0];
    confidence = 100;
  } else {
    finalType = 'Mixed';
    const maxCount = Math.max(...Object.values(typeCounts));
    confidence = Math.round((maxCount / nonNullValues.length) * 100);
  }

  const sampleValues = Array.from(new Set(nonNullValues)).slice(0, 3);

  return {
    type: finalType,
    nullable,
    confidence,
    sampleValues
  };
}

module.exports = {
  analyzeColumn
};
