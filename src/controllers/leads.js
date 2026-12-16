const Lead = require('../models/Lead');
const notify = require('../services/notify');
exports.create = async (req, res) => {
  const { name = '', contact = '', message = '', plan = '', key = '', consent, website } = req.body || {};
  if (website) return res.json({ ok: true });                       // honeypot: bots fill the hidden field
  if (!consent) return res.status(400).json({ error: 'consent' });
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact), phoneOk = /^\+?[\d\s()-]{7,20}$/.test(contact);
  if (String(name).trim().length < 2 || !(emailOk || phoneOk)) return res.status(400).json({ error: 'invalid' });
  const doc = { name: String(name).trim().slice(0, 100), contact: String(contact).trim(), message: String(message).slice(0, 2000), plan: String(plan).slice(0, 100), key: String(key).slice(0, 64) || undefined };
  try { await Lead.create(doc); } catch (e) { if (e.code === 11000) return res.json({ ok: true }); throw e; } // duplicate = already saved
  notify(doc).catch(() => {});
  res.json({ ok: true });
};
exports.list = async (_, res) => res.json(await Lead.find().sort({ createdAt: -1 }).limit(1000));
exports.update = async (req, res) => {
  if (!['new', 'done'].includes(req.body.status)) return res.status(400).json({ error: 'status' });
  const lead = await Lead.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json(lead);
};
exports.remove = async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
};
