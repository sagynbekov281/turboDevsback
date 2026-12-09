const env = require('../config/env');
const { sign, sameSecret } = require('../middleware/auth');
exports.login = (req, res) => {
  if (env.adminPassword && sameSecret(req.body?.password, env.adminPassword)) return res.json({ token: sign() });
  res.status(401).json({ error: 'Неверный пароль' });
};
