const Policy = require('../models/Policy');
const defaults = require('../config/detectionPolicy.json').levels;
const keys = Object.keys(defaults);
const allowed = ['Public', 'Internal', 'Confidential', 'Highly Confidential'];
async function getPolicy(userId) {
  const policy = await Policy.findOne({ userId }).lean();
  return Object.fromEntries(keys.map(key => [key, policy?.[key] || defaults[key]]));
}
function validatePolicy(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every(key => allowed.includes(value[key]));
}
module.exports = { getPolicy, validatePolicy, keys };
