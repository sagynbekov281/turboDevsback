const router = require('express').Router();
const { wrap } = require('../middleware/error');
const rateLimit = require('../middleware/rateLimit');
const { getContent } = require('../controllers/content');
const leads = require('../controllers/leads');
router.get('/content', wrap(getContent));
router.post('/leads', rateLimit(5, 60000), wrap(leads.create));
module.exports = router;
