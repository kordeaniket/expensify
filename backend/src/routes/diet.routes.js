import { Router } from 'express';
import * as c from '../controllers/diet.controller.js';
import auth from '../middleware/auth.js';

const r = Router();
r.use(auth);
r.get('/plans', c.listPlans);
r.get('/summary', c.getSummary);
r.post('/plans', c.createPlan);
r.put('/plans/:id', c.updatePlan);
r.patch('/plans/:id/toggle', c.togglePlan);
r.delete('/plans/:id', c.deletePlan);
r.post('/copy-weekly', c.copyWeeklyToDaily);
r.get('/goals', c.getGoals);
r.put('/goals', c.updateGoals);
r.patch('/water', c.updateWater);
export default r;
