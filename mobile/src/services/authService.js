import api from './api';

export const login = (data) => api.post('/auth/login', data).then((r) => r.data);
export const register = (data) => api.post('/auth/register', data).then((r) => r.data);
export const getMe = () => api.get('/auth/me').then((r) => r.data);
export const addFamilyMember = (data) => api.post('/auth/family-members', data).then((r) => r.data);
export const removeFamilyMember = (id) => api.delete(`/auth/family-members/${id}`).then((r) => r.data);
