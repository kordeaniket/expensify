const r = require('express').Router();
const c = require('../controllers/insight.controller');
r.use(require('../middleware/auth'));
r.get('/summary', c.summary);
r.get('/categories', c.categories);
r.get('/trend', c.trend);
module.exports = r;
