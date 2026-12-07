const r = require('express').Router();
const c = require('../controllers/card.controller');
r.use(require('../middleware/auth'));
r.route('/').get(c.list).post(c.create);
r.delete('/:id', c.remove);
module.exports = r;
