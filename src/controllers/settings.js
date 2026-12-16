const Setting = require('../models/Setting');
const { SETTINGS } = require('../seed/defaults');
const { getSettings } = require('../services/settings');
const updates = require('../services/updates');
const { cleanVal } = require('../utils/clean');
exports.get = async (_, res) => res.json(await getSettings());
exports.update = async (req, res) => {
  const data = {}; Object.keys(SETTINGS).forEach(k => data[k] = cleanVal(req.body?.[k], 20000));
  await Setting.findByIdAndUpdate('main', { data }, { upsert: true });
  updates.publish('content');
  res.json({ ok: true });
};
