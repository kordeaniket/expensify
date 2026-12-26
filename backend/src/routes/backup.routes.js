import { Router } from 'express';
import * as c from '../controllers/backup.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/export', c.exportBackup);
r.post('/restore', c.restoreBackup);
r.post('/reset', c.resetTransactionalData);
export default r;
