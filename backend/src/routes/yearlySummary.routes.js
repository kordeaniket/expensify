import { Router } from 'express';
import * as c from '../controllers/yearlySummary.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/', c.list);
r.post('/', c.upsert);
r.put('/:id', c.update);
r.delete('/:id', c.remove);
export default r;
