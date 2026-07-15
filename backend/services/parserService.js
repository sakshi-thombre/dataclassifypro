const XLSX = require('xlsx');
const fs = require('fs').promises;
const path = require('path');

/**
 * Parses a CSV file and converts it to a standard JavaScript array of objects.
 * Uses SheetJS (xlsx) internally for robust delimiter, quote, and encoding handling.
 * 
 * @param {string} filePath - Absolute or relative path to the CSV file.
 * @returns {Promise<Array<Object>>} - Resolves to an array of parsed objects.
 */
async function parseCSV(filePath) {
  try {
    // Read the CSV file using SheetJS
    const workbook = XLSX.readFile(filePath, { codepage: 65001 }); // UTF-8 codepage
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      throw new Error('CSV file contains no readable data.');
    }
    const worksheet = workbook.Sheets[sheetName];
    // defval: null ensures keys for blank columns are kept as null (crucial for data cleaning)
    const data = XLSX.utils.sheet_to_json(worksheet, { defval: null });
    return data;
  } catch (error) {
    throw new Error(`Failed to parse CSV file: ${error.message}`);
  }
}

/**
 * Parses an XLSX file and converts it to a standard JavaScript array of objects.
 * Uses SheetJS (xlsx) internally to parse Excel sheets.
 * 
 * @param {string} filePath - Absolute or relative path to the XLSX file.
 * @returns {Promise<Array<Object>>} - Resolves to an array of parsed objects.
 */
async function parseXLSX(filePath) {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0]; // Extract data from the first worksheet
    if (!sheetName) {
      throw new Error('Excel file contains no sheets.');
    }
    const worksheet = workbook.Sheets[sheetName];
    // defval: null ensures keys for blank cells are populated as null for consistency
    const data = XLSX.utils.sheet_to_json(worksheet, { defval: null });
    return data;
  } catch (error) {
    throw new Error(`Failed to parse Excel file: ${error.message}`);
  }
}

/**
 * Parses a JSON file and converts it to a standard JavaScript array of objects.
 * 
 * @param {string} filePath - Absolute or relative path to the JSON file.
 * @returns {Promise<Array<Object>>} - Resolves to an array of parsed objects.
 */
async function parseJSON(filePath) {
  try {
    const rawContent = await fs.readFile(filePath, 'utf-8');
    const parsedData = JSON.parse(rawContent);

    if (Array.isArray(parsedData)) {
      return parsedData;
    } else if (typeof parsedData === 'object' && parsedData !== null) {
      // Wrap single objects in an array for consistency
      return [parsedData];
    } else {
      throw new Error('JSON format is not an array or a valid object.');
    }
  } catch (error) {
    throw new Error(`Failed to parse JSON file: ${error.message}`);
  }
}

/**
 * Dispatcher function that detects the file type (by extension) and executes the corresponding parser.
 * 
 * @param {string} filePath - Path to the uploaded file.
 * @param {string} originalName - Original name of the file (to determine extension).
 * @returns {Promise<Array<Object>>} - Resolves to the parsed array of objects.
 */
async function parseFile(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();

  switch (ext) {
    case '.csv':
      return await parseCSV(filePath);
    case '.xlsx':
      return await parseXLSX(filePath);
    case '.json':
      return await parseJSON(filePath);
    default:
      throw new Error(`Unsupported file extension: ${ext}`);
  }
}

module.exports = {
  parseCSV,
  parseXLSX,
  parseJSON,
  parseFile
};
