import api from './api';

export const getTrades = (params) => api.get('/trades', { params }).then((r) => r.data);
export const getTradeAnalytics = (params) => api.get('/trades/analytics', { params }).then((r) => r.data);
export const createTrade = (data) => api.post('/trades', data).then((r) => r.data);
export const updateTrade = (id, data) => api.put(`/trades/${id}`, data).then((r) => r.data);
export const closeTrade = (id, data) => api.patch(`/trades/${id}/close`, data).then((r) => r.data);
export const deleteTrade = (id) => api.delete(`/trades/${id}`).then((r) => r.data);
