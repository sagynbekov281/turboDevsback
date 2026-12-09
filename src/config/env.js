require('dotenv').config();
const crypto = require('crypto');
module.exports = {
  port: process.env.PORT || 4000,
  mongo: process.env.MONGODB_URI,
  adminPassword: process.env.ADMIN_PASSWORD,
  secret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'), // random fallback: sessions reset on restart
  origins: (process.env.CLIENT_ORIGINS || '*').split(',').map(s => s.trim()).filter(Boolean),
  tgToken: process.env.TELEGRAM_BOT_TOKEN, tgChat: process.env.TELEGRAM_CHAT_ID, webhook: process.env.WEBHOOK_URL
};
