import { Router } from 'express';
import * as c from '../controllers/loanClient.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/summary', c.summary);
r.post('/:id/ledger', c.addLedgerEntry);
r.delete('/:id/ledger/:entryId', c.removeLedgerEntry);
r.route('/').get(c.list).post(c.create);
r.route('/:id').put(c.update).delete(c.remove);
export default r;
