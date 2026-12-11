const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Policy = require('../models/Policy');
const { getPolicy, validatePolicy, keys } = require('../services/policyService');
router.use(protect);
router.get('/', async (req, res) => {
  try { res.json({ success: true, levels: await getPolicy(req.user.id) }); }
  catch (_) { res.status(500).json({ success: false, message: 'Could not load classification rules.' }); }
});
router.put('/', async (req, res) => {
  const levels = req.body?.levels;
  if (!validatePolicy(levels)) return res.status(400).json({ success: false, message: 'Choose a valid classification for each category.' });
  try {
    const fields = Object.fromEntries(keys.map(key => [key, levels[key]]));
    await Policy.findOneAndUpdate({ userId: req.user.id }, { $set: fields }, { upsert: true, runValidators: true, returnDocument: 'after' });
    res.json({ success: true, levels: fields });
  } catch (_) { res.status(500).json({ success: false, message: 'Could not save classification rules.' }); }
});
module.exports = router;
