import { Router } from 'express';
import * as c from '../controllers/insight.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/summary', c.summary);
r.get('/categories', c.categories);
r.get('/trend', c.trend);
r.get('/dashboard', c.dashboard);
export default r;
