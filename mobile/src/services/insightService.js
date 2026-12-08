import api from './api';
export const getSummary = () => api.get('/insights/summary').then((r) => r.data);
export const getCategories = () => api.get('/insights/categories').then((r) => r.data);
export const getTrend = (params) => api.get('/insights/trend', { params }).then((r) => r.data);
export const getDashboard = (params) => api.get('/insights/dashboard', { params }).then((r) => r.data);
