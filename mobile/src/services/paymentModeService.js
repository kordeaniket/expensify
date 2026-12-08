import api from './api';

export const getPaymentModes = () => api.get('/payment-modes').then((r) => r.data);
export const createPaymentMode = (data) => api.post('/payment-modes', data).then((r) => r.data);
export const updatePaymentMode = (id, data) => api.put(`/payment-modes/${id}`, data).then((r) => r.data);
export const deletePaymentMode = (id) => api.delete(`/payment-modes/${id}`).then((r) => r.data);
