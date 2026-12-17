const env = require('./config/env');
const connect = require('./config/db');
const seed = require('./services/seed');
const app = require('./app');
if (!env.adminPassword) console.warn('WARNING: ADMIN_PASSWORD is not set — admin login is disabled');
connect().then(seed).then(() => app.listen(env.port, () => console.log('IP Amanbaev API on :' + env.port)))
  .catch(e => { console.error('Startup failed:', e.message); process.exit(1); });
