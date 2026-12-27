import { Router } from 'express';
import * as c from '../controllers/document.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/', c.list);
r.get('/summary', c.summary);
r.get('/:id/file', c.getFile);
r.post('/', c.create);
r.put('/:id', c.update);
r.patch('/:id/pin', c.togglePin);
r.delete('/:id', c.remove);
export default r;
