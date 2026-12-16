import { Router } from 'express';
import * as c from '../controllers/masterOption.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.post('/seed', c.seedDefaults);
r.route('/').get(c.list).post(c.create);
r.route('/:id').put(c.update).delete(c.remove);
export default r;
