const mongoose = require('mongoose');
const env = require('./env');
module.exports = () => mongoose.connect(env.mongo, { serverSelectionTimeoutMS: 10000 });
