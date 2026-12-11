const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const File = require('../models/File');
const Policy = require('../models/Policy');
const Report = require('../models/Report');
const { scanDataset } = require('../services/detectionService');

test('pattern matches are counted without exposing values, and no match is not public', () => {
  const input = 'person@example.com';
  const result = scanDataset([{ email: input, card: '4111 1111 1111 1111', badCard: '4111 1111 1111 1112' }]);
  assert.equal(result.classification, 'Highly Confidential');
  assert.equal(result.findings.find(f => f.type === 'card').count, 1);
  assert.equal(JSON.stringify(result).includes(input), false);
  assert.equal(scanDataset([{ text: 'ordinary text' }]).classification, 'Needs review');
});

test('authenticated scan saves a redacted report and removes temporary files', async () => {
  process.env.JWT_SECRET = 'test-only-secret';
  const userId = '507f1f77bcf86cd799439011';
  const fileId = '507f1f77bcf86cd799439012';
  User.findById = () => ({ select: async () => ({ id: userId }) });
  Policy.findOne = () => ({ lean: async () => null });
  File.create = async data => ({ ...data, _id: fileId });
  let saved;
  Report.create = async data => (saved = { ...data, _id: '507f1f77bcf86cd799439013', createdAt: new Date() });
  const app = require('../app');
  const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET);
  const uploadDir = path.join(__dirname, '..', 'uploads');
  const before = await fs.readdir(uploadDir);
  try {
    const payload = new FormData();
    payload.append('file', new Blob(['email\nperson@example.com\n'], { type: 'text/csv' }), 'sample.csv');
    const response = await fetch(`${base}/api/upload/file`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: payload });
    assert.equal(response.status, 200);
    const json = await response.json();
    assert.equal(json.classification, 'Internal');
    assert.equal(json.findings[0].type, 'email');
    assert.equal(JSON.stringify(json).includes('person@example.com'), false);
    assert.equal(JSON.stringify(saved).includes('person@example.com'), false);
    const invalid = new FormData();
    invalid.append('file', new Blob(['{invalid']), 'bad.json');
    assert.equal((await fetch(`${base}/api/upload/file`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: invalid })).status, 400);
    assert.equal((await fetch(`${base}/uploads/sample.csv`)).status, 404);
    assert.deepEqual((await fs.readdir(uploadDir)).sort(), before.sort());
  } finally { await new Promise(resolve => server.close(resolve)); }
});
