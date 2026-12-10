// Runs against a disposable real MongoDB database: DCP_TEST_MONGO=mongodb://127.0.0.1:27028 node --test tests/integration/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const XLSX = require('xlsx');
const crypto = require('node:crypto');

const mongo = process.env.DCP_TEST_MONGO;
test('accounts, scans, stored results, and monitoring reviews work against MongoDB', { skip: !mongo }, async () => {
  const dbName = `dcp_integration_${crypto.randomBytes(6).toString('hex')}`;
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  await mongoose.connect(mongo, { dbName, serverSelectionTimeoutMS: 5000 });
  const User = require('../../models/User');
  await User.init();
  const app = require('../../app');
  const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const json = (method, body, token) => ({ method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  async function account(email) {
    const pass = 'synthetic-password-123';
    const register = await fetch(`${base}/api/auth/register`, json('POST', { name: 'Test User', email, password: pass }));
    assert.equal(register.status, 201);
    const login = await fetch(`${base}/api/auth/login`, json('POST', { email, password: pass }));
    assert.equal(login.status, 200);
    return (await login.json()).token;
  }
  try {
    const a = await account('first@example.test');
    const b = await account('second@example.test');
    assert.equal((await fetch(`${base}/api/reports`)).status, 401);
    assert.equal((await fetch(`${base}/api/auth/login`, json('POST', { email: 'first@example.test', password: 'incorrect' }))).status, 401);
    async function scan(filename, contents, type) {
      const form = new FormData(); form.append('file', new Blob([contents], { type }), filename);
      const response = await fetch(`${base}/api/upload/file`, { method: 'POST', headers: { Authorization: `Bearer ${a}` }, body: form });
      assert.equal(response.status, 200, await response.clone().text());
      return response.json();
    }
    const csv = await scan('sample.csv', 'email\nsynthetic@example.com\n', 'text/csv');
    assert.equal(csv.classification, 'Internal');
    assert.equal(JSON.stringify(csv).includes('synthetic@example.com'), false);
    const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet([{ card: '4111 1111 1111 1111' }]), 'Sheet1');
    const excel = await scan('sample.xlsx', XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    assert.equal(excel.classification, 'Highly Confidential');
    const clean = await scan('sample.json', JSON.stringify([{ comment: 'hello' }]), 'application/json');
    assert.equal(clean.classification, 'Needs review');
    const reports = await (await fetch(`${base}/api/reports`, { headers: { Authorization: `Bearer ${a}` } })).json();
    assert.equal(reports.data.length, 3);
    assert.equal(JSON.stringify(reports).includes('synthetic@example.com'), false);
    assert.equal((await fetch(`${base}/api/report/${csv.reportId}`, { headers: { Authorization: `Bearer ${b}` } })).status, 403);
    const event = await fetch(`${base}/api/monitor/events`, json('POST', { filename: 'watched.csv', observedAt: new Date().toISOString(), findings: [{ type: 'email', count: 1 }] }, a));
    assert.equal(event.status, 201);
    const eventId = (await event.json()).data._id;
    assert.equal((await fetch(`${base}/api/monitor/events/${eventId}`, json('PATCH', { status: 'Resolved' }, b))).status, 404);
    assert.equal((await fetch(`${base}/api/monitor/events/${eventId}`, json('PATCH', { status: 'Under Review' }, a))).status, 200);
    const events = await (await fetch(`${base}/api/monitor/events`, { headers: { Authorization: `Bearer ${a}` } })).json();
    assert.equal(events.data.length, 1); assert.equal(events.data[0].status, 'Under Review');
    const other = await (await fetch(`${base}/api/monitor/events`, { headers: { Authorization: `Bearer ${b}` } })).json();
    assert.equal(other.data.length, 0);
    assert.equal((await fetch(`${base}/uploads/sample.csv`)).status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
