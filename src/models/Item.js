const { Schema, model } = require('mongoose');
module.exports = model('Item', new Schema({
  kind: { type: String, index: true }, data: {}, order: { type: Number, default: 0 }, published: { type: Boolean, default: false }
}, { timestamps: true }));
