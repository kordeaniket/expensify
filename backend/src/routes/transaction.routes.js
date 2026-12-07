const r = require('express').Router();
const c = require('../controllers/transaction.controller');
r.use(require('../middleware/auth'));
r.route('/').get(c.list).post(c.create);
r.route('/:id').put(c.update).delete(c.remove);
module.exports = r;
