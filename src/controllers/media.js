const mongoose = require('mongoose');
const Media = require('../models/Media');
const sniff = b => !Buffer.isBuffer(b) || b.length < 12 ? null
  : b.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ? 'image/png'
  : b.slice(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'image/jpeg'
  : b.slice(0, 4).toString() === 'GIF8' ? 'image/gif'
  : b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP' ? 'image/webp' : null;
exports.upload = async (req, res) => {
  const mime = sniff(req.body);
  if (!mime) return res.status(400).json({ error: 'PNG, JPEG, WebP, GIF up to 3 MB' });
  const m = await Media.create({ mime, data: req.body });
  res.json({ url: `${req.protocol}://${req.get('host')}/media/${m._id}` });   // absolute: frontend lives on another domain
};
exports.serve = async (req, res) => {
  const m = mongoose.isValidObjectId(req.params.id) && await Media.findById(req.params.id);
  if (!m) return res.sendStatus(404);
  res.set({ 'Content-Type': m.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'Cross-Origin-Resource-Policy': 'cross-origin' }).send(m.data);
};
