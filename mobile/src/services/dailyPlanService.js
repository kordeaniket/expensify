import api from './api';

export const getDailyPlans = (params) => api.get('/daily-plans', { params }).then((r) => r.data);
export const getDailyPlanSummary = (params) => api.get('/daily-plans/summary', { params }).then((r) => r.data);
export const createDailyPlan = (data) => api.post('/daily-plans', data).then((r) => r.data);
export const updateDailyPlan = (id, data) => api.put(`/daily-plans/${id}`, data).then((r) => r.data);
export const toggleDailyPlan = (id) => api.patch(`/daily-plans/${id}/toggle`).then((r) => r.data);
export const togglePlanSubtask = (id, subId) => api.patch(`/daily-plans/${id}/subtasks/${subId}`).then((r) => r.data);
export const deleteDailyPlan = (id) => api.delete(`/daily-plans/${id}`).then((r) => r.data);
