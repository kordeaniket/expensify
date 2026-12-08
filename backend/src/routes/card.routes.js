import { Router } from 'express';
import * as c from '../controllers/card.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.route('/').get(c.list).post(c.create);
r.delete('/:id', c.remove);
export default r;
