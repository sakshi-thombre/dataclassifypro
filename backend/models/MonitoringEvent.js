const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  filename: { type: String, required: true, maxlength: 255 },
  findings: [{ type: { type: String, required: true }, count: { type: Number, required: true } }],
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  notes: { type: String, default: '', maxlength: 2000 },
  status: { type: String, enum: ['New', 'Under Review', 'Resolved', 'False Positive'], default: 'New' },
  observedAt: { type: Date, required: true }
}, { timestamps: true });
module.exports = mongoose.model('MonitoringEvent', schema);
