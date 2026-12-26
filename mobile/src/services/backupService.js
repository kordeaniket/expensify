import api from './api';

export const exportBackup = () => api.get('/backup/export').then((r) => r.data);
export const restoreBackup = (payload) => api.post('/backup/restore', payload).then((r) => r.data);
export const resetAppData = () => api.post('/backup/reset').then((r) => r.data);
