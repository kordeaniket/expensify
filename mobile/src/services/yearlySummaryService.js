import api from './api';

export const getYearlyHistory = () => api.get('/yearly-history').then((r) => r.data);
export const saveYearlySummary = (data) => api.post('/yearly-history', data).then((r) => r.data);
export const updateYearlySummary = (id, data) => api.put(`/yearly-history/${id}`, data).then((r) => r.data);
export const deleteYearlySummary = (id) => api.delete(`/yearly-history/${id}`).then((r) => r.data);
