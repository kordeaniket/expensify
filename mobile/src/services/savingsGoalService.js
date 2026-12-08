import api from './api';

export const getSavingsGoals = (params) => api.get('/savings-goals', { params }).then((r) => r.data);
export const getSavingsGoalSummary = () => api.get('/savings-goals/summary').then((r) => r.data);
export const createSavingsGoal = (data) => api.post('/savings-goals', data).then((r) => r.data);
export const updateSavingsGoal = (id, data) => api.put(`/savings-goals/${id}`, data).then((r) => r.data);
export const contributeToGoal = (id, data) => api.post(`/savings-goals/${id}/contribute`, data).then((r) => r.data);
export const deleteSavingsGoal = (id) => api.delete(`/savings-goals/${id}`).then((r) => r.data);
