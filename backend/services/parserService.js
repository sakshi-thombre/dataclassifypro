const ExcelJS = require('exceljs');
const { parse } = require('csv-parse/sync');
const fs = require('fs').promises;
const path = require('path');

const MAX_ROWS = 100000;
const MAX_COLUMNS = 500;
function validateRows(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.length > MAX_ROWS || !rows.every(row => row && typeof row === 'object' && !Array.isArray(row) && Object.keys(row).length <= MAX_COLUMNS)) throw new Error('Empty or unsupported dataset shape, or dataset exceeds scan limits.');
  return rows;
}
async function parseCSV(filePath) {
  const content = await fs.readFile(filePath, 'utf8');
  return validateRows(parse(content, { bom: true, columns: true, skip_empty_lines: true, relax_column_count: true }));
}
function cellValue(value) {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') {
    if ('result' in value) return cellValue(value.result);
    if ('text' in value) return value.text;
    if (Array.isArray(value.richText)) return value.richText.map(part => part.text).join('');
    return null;
  }
  return value;
}
async function parseXLSX(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const sheet = workbook.worksheets[0];
  if (!sheet || sheet.rowCount > MAX_ROWS + 1 || sheet.columnCount > MAX_COLUMNS) throw new Error('Excel sheet is empty or exceeds scan limits.');
  const header = sheet.getRow(1);
  const seen = new Set();
  const names = [];
  for (let i = 1; i <= sheet.columnCount; i++) {
    let name = String(cellValue(header.getCell(i).value) ?? '').trim() || `Column ${i}`;
    const base = name;
    let suffix = 2;
    while (seen.has(name)) name = `${base}_${suffix++}`;
    seen.add(name); names.push(name);
  }
  const rows = [];
  sheet.eachRow((row, number) => {
    if (number === 1) return;
    const record = Object.create(null);
    names.forEach((name, i) => { record[name] = cellValue(row.getCell(i + 1).value); });
    rows.push(record);
  });
  return validateRows(rows);
}
async function parseJSON(filePath) {
  const value = JSON.parse(await fs.readFile(filePath, 'utf8'));
  return validateRows(Array.isArray(value) ? value : [value]);
}
async function parseDocument(filePath, ext) {
  let text;
  if (ext === '.txt') text = await fs.readFile(filePath, 'utf8');
  else if (ext === '.docx') text = (await require('mammoth').extractRawText({ path: filePath })).value;
  else {
    const { PDFParse } = require('pdf-parse');
    const parser = new PDFParse({ data: await fs.readFile(filePath) });
    try { text = (await parser.getText()).pages.map(page => page.text).join('\n'); } finally { await parser.destroy(); }
  }
  if (!text.trim()) throw new Error('No readable text found. Image-only documents need OCR.');
  if (text.length > 2000000) throw new Error('Extracted text exceeds the scan limit.');
  return [{ text }];
}
async function parseFile(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  switch (ext) {
    case '.csv': return parseCSV(filePath);
    case '.xlsx': return parseXLSX(filePath);
    case '.json': return parseJSON(filePath);
    case '.txt': case '.pdf': case '.docx': return parseDocument(filePath, ext);
    default: throw new Error(`Unsupported file extension: ${ext}`);
  }
}
module.exports = { parseCSV, parseXLSX, parseJSON, parseDocument, parseFile };
