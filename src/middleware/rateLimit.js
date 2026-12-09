const hits = new Map();
setInterval(() => hits.clear(), 10 * 60 * 1000).unref();
module.exports = (max, ms) => (req, res, next) => {
  const k = req.ip + req.path, now = Date.now(), a = (hits.get(k) || []).filter(t => now - t < ms);
  if (a.length >= max) return res.status(429).json({ error: 'Too many requests' });
  a.push(now); hits.set(k, a); next();
};
