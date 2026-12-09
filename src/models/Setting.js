const { Schema, model } = require('mongoose');
module.exports = model('Setting', new Schema({ _id: String, data: {} }));
