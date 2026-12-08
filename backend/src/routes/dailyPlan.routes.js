import { Router } from 'express';
import * as c from '../controllers/dailyPlan.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/summary', c.summary);
r.patch('/:id/toggle', c.toggle);
r.patch('/:id/subtasks/:subId', c.toggleSubtask);
r.route('/').get(c.list).post(c.create);
r.route('/:id').put(c.update).delete(c.remove);
export default r;
