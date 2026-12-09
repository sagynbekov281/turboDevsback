const { Schema, model } = require('mongoose');
module.exports = model('Lead', new Schema({
  name: String, contact: String, message: String, plan: String,
  key: { type: String, unique: true, sparse: true }, status: { type: String, default: 'new' }
}, { timestamps: true }));
