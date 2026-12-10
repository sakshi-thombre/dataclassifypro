const test = require('node:test');
const assert = require('node:assert/strict');
const { scanDataset } = require('../services/detectionService');
const finding = (text, type) => scanDataset([{ text }]).findings.find(item => item.type === type)?.count || 0;

test('pattern rules handle examples and obvious non-matches', () => {
  assert.equal(finding('person@example.com', 'email'), 1);
  assert.equal(finding('person at example dot com', 'email'), 0);
  assert.equal(finding('+91 9876543210', 'phone'), 1);
  assert.equal(finding('12345', 'phone'), 0);
  assert.equal(finding('ABCDE1234F', 'pan'), 1);
  assert.equal(finding('ABCDE123F', 'pan'), 0);
  assert.equal(finding('4111 1111 1111 1111', 'card'), 1);
  assert.equal(finding('4111 1111 1111 1112', 'card'), 0);
  assert.equal(finding('AKIAIOSFODNN7EXAMPLE', 'aws_key'), 1);
  assert.equal(finding('AKIA12345', 'aws_key'), 0);
  assert.equal(scanDataset([{ notes: 'No known pattern' }]).classification, 'Needs review');
});
