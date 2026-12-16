const Item = require('../models/Item');
const { KINDS } = require('../seed/defaults');
const { cleanData } = require('../utils/clean');
const updates = require('../services/updates');
exports.list = async (req, res) => res.json(await Item.find({ kind: req.params.kind }).sort({ order: 1, createdAt: 1 }));
exports.create = async (req, res) => {
  const { kind, data, order = 0, published = false } = req.body;
  if (!KINDS.includes(kind)) return res.status(400).json({ error: 'kind' });
  const item = await Item.create({ kind, data: cleanData(data), order: +order || 0, published: !!published });
  updates.publish('content');
  res.json(item);
};
exports.update = async (req, res) => {
  const set = {}, { data, order, published } = req.body;
  if (data) set.data = cleanData(data);
  if (order !== undefined) set.order = +order || 0;
  if (published !== undefined) set.published = !!published;
  const item = await Item.findByIdAndUpdate(req.params.id, set, { new: true });
  updates.publish('content');
  res.json(item);
};
exports.remove = async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  updates.publish('content');
  res.json({ ok: true });
};
