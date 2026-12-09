const env = require('../config/env');
const post = (u, b) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
module.exports = async l => {
  const text = `Новая заявка\n${l.name}\n${l.contact}${l.plan ? '\nТариф: ' + l.plan : ''}${l.message ? '\n' + l.message : ''}`;
  const jobs = [];
  if (env.tgToken && env.tgChat) jobs.push(post(`https://api.telegram.org/bot${env.tgToken}/sendMessage`, { chat_id: env.tgChat, text }));
  if (env.webhook) jobs.push(post(env.webhook, { name: l.name, contact: l.contact, message: l.message, plan: l.plan }));
  await Promise.allSettled(jobs);
};
