import api from './api';
export const getCards = () => api.get('/cards').then((r) => r.data);
export const addCard = (data) => api.post('/cards', data).then((r) => r.data);
