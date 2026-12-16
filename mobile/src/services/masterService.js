import api from './api';

export const getMasters = (params) => api.get('/masters', { params }).then((r) => r.data);
export const createMaster = (data) => api.post('/masters', data).then((r) => r.data);
export const updateMaster = (id, data) => api.put(`/masters/${id}`, data).then((r) => r.data);
export const deleteMaster = (id) => api.delete(`/masters/${id}`).then((r) => r.data);
export const seedDefaultMasters = () => api.post('/masters/seed').then((r) => r.data);
