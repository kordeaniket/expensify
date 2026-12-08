import { Router } from 'express';
import * as c from '../controllers/auth.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.post('/register', c.register);
r.post('/login', c.login);
r.get('/me', auth, c.me);
r.post('/family-members', auth, c.addFamilyMember);
r.delete('/family-members/:memberId', auth, c.removeFamilyMember);
export default r;
