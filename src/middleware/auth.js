const crypto = require('crypto');
const env = require('../config/env');
const mac = v => crypto.createHmac('sha256', env.secret).update(v).digest('hex');
const sign = () => { const e = String(Date.now() + 7 * 864e5); return e + '.' + mac(e); };
const valid = t => { const [e, h] = (t || '').split('.'); return !!e && +e > Date.now() && h === mac(e); };
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
const sameSecret = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));
const requireAdmin = (req, res, next) => valid((req.headers.authorization || '').slice(7)) ? next() : res.status(401).json({ error: 'auth' });
module.exports = { sign, requireAdmin, sameSecret };
