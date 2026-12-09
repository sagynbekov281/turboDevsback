const Item = require('../models/Item');
const { KINDS } = require('../seed/defaults');
const { cleanData } = require('../utils/clean');
exports.list = async (req, res) => res.json(await Item.find({ kind: req.params.kind }).sort({ order: 1, createdAt: 1 }));
exports.create = async (req, res) => {
  const { kind, data, order = 0, published = false } = req.body;
  if (!KINDS.includes(kind)) return res.status(400).json({ error: 'kind' });
  res.json(await Item.create({ kind, data: cleanData(data), order: +order || 0, published: !!published }));
};
exports.update = async (req, res) => {
  const set = {}, { data, order, published } = req.body;
  if (data) set.data = cleanData(data);
  if (order !== undefined) set.order = +order || 0;
  if (published !== undefined) set.published = !!published;
  res.json(await Item.findByIdAndUpdate(req.params.id, set, { new: true }));
};
exports.remove = async (req, res) => { await Item.findByIdAndDelete(req.params.id); res.json({ ok: true }); };
