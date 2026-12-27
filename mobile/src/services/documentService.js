import api from './api';

export const getDocuments = (params) => api.get('/documents', { params }).then((r) => r.data);
export const getDocumentSummary = () => api.get('/documents/summary').then((r) => r.data);
export const getDocumentFile = (id) => api.get(`/documents/${id}/file`).then((r) => r.data);
export const createDocument = (data) => api.post('/documents', data).then((r) => r.data);
export const updateDocument = (id, data) => api.put(`/documents/${id}`, data).then((r) => r.data);
export const togglePinDocument = (id) => api.patch(`/documents/${id}/pin`).then((r) => r.data);
export const deleteDocument = (id) => api.delete(`/documents/${id}`).then((r) => r.data);
