const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Event = require('../models/MonitoringEvent');
const allowed = new Set(['email', 'phone', 'pan', 'card', 'aws_key']);
const statuses = ['New', 'Under Review', 'Resolved', 'False Positive'];

router.use(protect);
router.get('/events', async (req, res) => {
  try {
    const events = await Event.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, data: events });
  } catch (_) { res.status(500).json({ success: false, message: 'Could not load monitoring events.' }); }
});
router.post('/events', async (req, res) => {
  const { filename, findings, observedAt } = req.body || {};
  const date = new Date(observedAt);
  if (typeof filename !== 'string' || !filename.trim() || filename.length > 255 || /[\\/\x00-\x1f]/.test(filename) || !Array.isArray(findings) || !findings.length || findings.length > allowed.size || !findings.every(f => f && allowed.has(f.type) && Number.isSafeInteger(f.count) && f.count > 0 && f.count <= 1000000) || new Set(findings.map(f => f.type)).size !== findings.length || !observedAt || Number.isNaN(date.getTime())) {
    return res.status(400).json({ success: false, message: 'Invalid monitoring event.' });
  }
  try {
    const event = await Event.create({ userId: req.user.id, filename, findings: findings.map(({ type, count }) => ({ type, count })), observedAt: date });
    res.status(201).json({ success: true, data: event });
  } catch (_) { res.status(500).json({ success: false, message: 'Could not save monitoring event.' }); }
});
router.patch('/events/:id', async (req, res) => {
  if (!statuses.includes(req.body?.status)) return res.status(400).json({ success: false, message: 'Invalid status.' });
  try {
    const event = await Event.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { status: req.body.status }, { returnDocument: 'after' });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.json({ success: true, data: event });
  } catch (_) { res.status(400).json({ success: false, message: 'Could not update monitoring event.' }); }
});
router.delete('/events/:id', async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.json({ success: true });
  } catch (_) { res.status(400).json({ success: false, message: 'Could not delete monitoring event.' }); }
});
module.exports = router;
