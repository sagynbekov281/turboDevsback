const express = require('express'), cors = require('cors');
const env = require('./config/env');
const { wrap, notFound, errorHandler } = require('./middleware/error');
const media = require('./controllers/media');
const app = express();
app.set('trust proxy', 1);                 // Render is behind a proxy: correct client IPs for rate limiting
app.disable('x-powered-by');
app.use(cors({ origin: env.origins.includes('*') ? true : env.origins }));
app.use((req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' }); next(); });
app.use(express.json({ limit: '200kb' }));
app.use('/api', (_, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.get('/health', (_, res) => res.send('ok'));
app.get('/media/:id', wrap(media.serve));
app.use('/api', require('./routes/public'));
app.use('/api/admin', require('./routes/admin'));
app.use(notFound);
app.use(errorHandler);
module.exports = app;
