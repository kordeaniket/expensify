import api from './api';

export const getAssetClasses = () => api.get('/asset-classes').then((r) => r.data);
export const createAssetClass = (data) => api.post('/asset-classes', data).then((r) => r.data);
export const updateAssetClass = (id, data) => api.put(`/asset-classes/${id}`, data).then((r) => r.data);
export const deleteAssetClass = (id) => api.delete(`/asset-classes/${id}`).then((r) => r.data);
