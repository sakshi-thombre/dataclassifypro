const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const JSZip = require('jszip');
const { parseFile } = require('../services/parserService');
const { scanDataset } = require('../services/detectionService');

// Construct a minimal text PDF with a valid cross-reference table.
function makePdf(text) {
  const stream = text ? `BT /F1 12 Tf 50 750 Td (${text}) Tj ET` : '';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`
  ];
  let output = '%PDF-1.4\n'; const offsets = [0];
  objects.forEach((item, i) => { offsets.push(Buffer.byteLength(output)); output += `${i+1} 0 obj\n${item}\nendobj\n`; });
  const start = Buffer.byteLength(output);
  output += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(n => { output += `${String(n).padStart(10,'0')} 00000 n \n`; });
  output += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return Buffer.from(output);
}
async function makeDocx() {
  const zip = new JSZip();
  zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>person@example.com</w:t></w:r></w:p></w:body></w:document>');
  return zip.generateAsync({ type: 'nodebuffer' });
}
test('extracts text documents locally and rejects an empty PDF', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dcp-document-test-'));
  try {
    for (const [name, data] of [['sample.txt', 'person@example.com'], ['sample.pdf', makePdf('person@example.com')], ['sample.docx', await makeDocx()]]) {
      const file = path.join(dir, name); await fs.writeFile(file, data);
      const result = scanDataset(await parseFile(file, name));
      assert.equal(result.findings.find(item => item.type === 'email')?.count, 1, name);
      assert.equal(JSON.stringify(result).includes('person@example.com'), false);
    }
    const empty = path.join(dir, 'empty.pdf'); await fs.writeFile(empty, makePdf(''));
    await assert.rejects(parseFile(empty, 'empty.pdf'), /No readable text/);
  } finally { await fs.rm(dir, { recursive: true, force: true }); }
});
