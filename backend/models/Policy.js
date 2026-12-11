const mongoose = require('mongoose');
const levels = ['Public', 'Internal', 'Confidential', 'Highly Confidential'];
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  email: { type: String, enum: levels, required: true },
  phone: { type: String, enum: levels, required: true },
  pan: { type: String, enum: levels, required: true },
  card: { type: String, enum: levels, required: true },
  aws_key: { type: String, enum: levels, required: true }
}, { timestamps: true });
module.exports = mongoose.model('Policy', schema);
