const Setting = require('../models/Setting');
const { SETTINGS } = require('../seed/defaults');
exports.getSettings = async () => ({ ...SETTINGS, ...((await Setting.findById('main').lean())?.data || {}) });
