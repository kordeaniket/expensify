import { Router } from 'express';
import * as c from '../controllers/transaction.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/income-summary', c.incomeSummary);
r.get('/expense-summary', c.expenseSummary);
r.route('/').get(c.list).post(c.create);
r.route('/:id').put(c.update).delete(c.remove);
export default r;
