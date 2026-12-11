// Rules describe signals, not proof that a document is sensitive.
const policy = require('../config/detectionPolicy.json');

function luhn(value) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19 || /^(\d)\1+$/.test(digits)) return false;
  let sum = 0;
  for (let i = digits.length - 1, double = false; i >= 0; i--, double = !double) {
    let n = Number(digits[i]);
    if (double && (n *= 2) > 9) n -= 9;
    sum += n;
  }
  return sum % 10 === 0;
}

const rules = [
  { key: 'aws_key', label: 'Possible AWS access key IDs', regex: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g },
  { key: 'email', label: 'Email addresses', regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi },
  { key: 'pan', label: 'Possible Indian PAN identifiers', regex: /\b[A-Z]{5}\d{4}[A-Z]\b/g },
  { key: 'card', label: 'Possible payment card numbers', regex: /(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g, validate: luhn },
  { key: 'phone', label: 'Possible Indian phone numbers', regex: /(?<!\d)(?:\+91[ -]?)?[6-9]\d{4}[ -]?\d{5}(?!\d)/g },
];

function scanDataset(rows, levels = policy.levels) {
  const counts = Object.fromEntries(rules.map(rule => [rule.key, 0]));
  function visit(value) {
    if (value === null || value === undefined) return;
    if (Array.isArray(value)) return value.forEach(visit);
    if (typeof value === 'object') return Object.values(value).forEach(visit);
    const text = String(value);
    for (const rule of rules) {
      for (const match of text.matchAll(rule.regex)) {
        if (!rule.validate || rule.validate(match[0])) counts[rule.key]++;
      }
    }
  }
  rows.forEach(visit);
  const findings = rules.filter(rule => counts[rule.key]).map(rule => ({
    type: rule.key, label: rule.label, count: counts[rule.key]
  }));
  const matchedLevels = findings.map(item => levels[item.type] || 'Internal');
  const order = ['Public', 'Internal', 'Confidential', 'Highly Confidential'];
  const classification = findings.length ? matchedLevels.reduce((a, b) => order.indexOf(b) > order.indexOf(a) ? b : a, 'Public') : 'Needs review';
  return {
    classification,
    findings,
    rationale: findings.length
      ? `Suggested ${classification}: found ${findings.map(item => `${item.count} ${item.label.toLowerCase()}`).join(', ')}. Pattern matches require human review.`
      : 'No configured patterns matched. This does not mean the file is public or free of sensitive data; review is still needed.',
    recommendations: findings.length ? ['Review the matched categories and confirm whether they are sensitive in context.', 'Check recipients and sharing permissions before transferring this file.'] : ['Review the file manually before sharing; an unmatched file may still contain sensitive information.'],
    limitations: 'Pattern matching can miss sensitive data or flag harmless data. No leak or unsafe handling has been assessed.'
  };
}
module.exports = { scanDataset, luhn };
