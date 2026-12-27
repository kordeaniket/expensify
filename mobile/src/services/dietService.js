import api from './api';

export const getDietPlans = (params) => api.get('/diet/plans', { params }).then((r) => r.data);
export const getDietSummary = (params) => api.get('/diet/summary', { params }).then((r) => r.data);
export const createDietPlan = (data) => api.post('/diet/plans', data).then((r) => r.data);
export const updateDietPlan = (id, data) => api.put(`/diet/plans/${id}`, data).then((r) => r.data);
export const toggleDietPlan = (id) => api.patch(`/diet/plans/${id}/toggle`).then((r) => r.data);
export const deleteDietPlan = (id) => api.delete(`/diet/plans/${id}`).then((r) => r.data);
export const copyWeeklyDietToDaily = (payload) => api.post('/diet/copy-weekly', payload).then((r) => r.data);
export const getDietGoals = () => api.get('/diet/goals').then((r) => r.data);
export const updateDietGoals = (data) => api.put('/diet/goals', data).then((r) => r.data);
export const updateDietWater = (data) => api.patch('/diet/water', data).then((r) => r.data);
