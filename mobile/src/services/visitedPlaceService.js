import api from './api';

export const getVisitedPlaces = (params) => api.get('/visited-places', { params }).then((r) => r.data);
export const getVisitedPlaceSummary = () => api.get('/visited-places/summary').then((r) => r.data);
export const createVisitedPlace = (data) => api.post('/visited-places', data).then((r) => r.data);
export const updateVisitedPlace = (id, data) => api.put(`/visited-places/${id}`, data).then((r) => r.data);
export const toggleFavoritePlace = (id) => api.patch(`/visited-places/${id}/favorite`).then((r) => r.data);
export const deleteVisitedPlace = (id) => api.delete(`/visited-places/${id}`).then((r) => r.data);
