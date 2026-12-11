const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Event = require('../models/MonitoringEvent');
const Policy = require('../models/Policy');

test('observations require authentication, validate input, and scope updates to the owner', async () => {
  process.env.JWT_SECRET = 'test-only-secret';
  const id = '507f1f77bcf86cd799439011';
  User.findById = () => ({ select: async () => ({ id }) });
  Policy.findOne = () => ({ lean: async () => null });
  let saved, query;
  Event.create = async data => (saved = { ...data, _id: '507f1f77bcf86cd799439013', status: 'New' });
  Event.findOneAndUpdate = async (where, update) => { query = where; return { ...saved, ...update.$set }; };
  const app = require('../app');
  const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const url = `http://127.0.0.1:${server.address().port}/api/monitor/events`;
  const auth = { Authorization: `Bearer ${jwt.sign({ id }, process.env.JWT_SECRET)}`, 'Content-Type': 'application/json' };
  const body = { filename: 'sample.csv', observedAt: new Date().toISOString(), findings: [{ type: 'email', count: 2, value: 'not-saved@example.com' }] };
  try {
    assert.equal((await fetch(url)).status, 401);
    const response = await fetch(url, { method: 'POST', headers: auth, body: JSON.stringify(body) });
    assert.equal(response.status, 201);
    assert.equal(JSON.stringify(saved).includes('not-saved@example.com'), false);
    assert.equal(saved.userId, id);
    assert.equal((await fetch(url, { method: 'POST', headers: auth, body: JSON.stringify({ ...body, filename: '../private.csv' }) })).status, 400);
    const update = await fetch(`${url}/507f1f77bcf86cd799439013`, { method: 'PATCH', headers: auth, body: JSON.stringify({ status: 'Under Review' }) });
    assert.equal(update.status, 200);
    assert.equal(query.userId, id);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
