import { Router } from 'express';
import * as c from '../controllers/trade.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/', c.list);
r.get('/analytics', c.analytics);
r.post('/', c.create);
r.put('/:id', c.update);
r.patch('/:id/close', c.closeTrade);
r.delete('/:id', c.remove);
export default r;
