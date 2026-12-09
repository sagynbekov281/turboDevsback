const Item = require('../models/Item');
const { KINDS } = require('../seed/defaults');
const { getSettings } = require('../services/settings');
exports.getContent = async (_, res) => {
  const items = await Item.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean();
  const out = {}; KINDS.forEach(k => out[k] = []);
  items.forEach(i => out[i.kind]?.push({ id: String(i._id), ...i.data }));
  out.settings = await getSettings();
  res.json(out);
};
