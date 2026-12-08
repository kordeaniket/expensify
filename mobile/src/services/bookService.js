import api from './api';

export const getBooks = (params) => api.get('/books', { params }).then((r) => r.data);
export const getBookSummary = () => api.get('/books/summary').then((r) => r.data);
export const createBook = (data) => api.post('/books', data).then((r) => r.data);
export const updateBook = (id, data) => api.put(`/books/${id}`, data).then((r) => r.data);
export const updateBookProgress = (id, currentPage) => api.patch(`/books/${id}/progress`, { currentPage }).then((r) => r.data);
export const toggleFavoriteBook = (id) => api.patch(`/books/${id}/favorite`).then((r) => r.data);
export const deleteBook = (id) => api.delete(`/books/${id}`).then((r) => r.data);
