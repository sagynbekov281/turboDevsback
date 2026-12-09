const { Schema, model } = require('mongoose');
module.exports = model('Media', new Schema({ mime: String, data: Buffer }, { timestamps: true }));
