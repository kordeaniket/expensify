import api from './api';

export const getLoanClients = (params) => api.get('/loans', { params }).then((r) => r.data);
export const getLoanSummary = () => api.get('/loans/summary').then((r) => r.data);
export const createLoanClient = (data) => api.post('/loans', data).then((r) => r.data);
export const updateLoanClient = (id, data) => api.put(`/loans/${id}`, data).then((r) => r.data);
export const addLoanLedgerEntry = (id, data) => api.post(`/loans/${id}/ledger`, data).then((r) => r.data);
export const removeLoanLedgerEntry = (id, entryId) => api.delete(`/loans/${id}/ledger/${entryId}`).then((r) => r.data);
export const deleteLoanClient = (id) => api.delete(`/loans/${id}`).then((r) => r.data);
