import api from './api';

export const getAssets = (params) => api.get('/assets', { params }).then((r) => r.data);
export const getAssetSummary = () => api.get('/assets/summary').then((r) => r.data);
export const createAsset = (data) => api.post('/assets', data).then((r) => r.data);
export const updateAsset = (id, data) => api.put(`/assets/${id}`, data).then((r) => r.data);
export const deleteAsset = (id) => api.delete(`/assets/${id}`).then((r) => r.data);
