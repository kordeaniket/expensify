import api from './api';

export const getTransactions = (params) => api.get('/transactions', { params }).then((r) => r.data);
export const getIncomeSummary = () => api.get('/transactions/income-summary').then((r) => r.data);
export const getExpenseSummary = () => api.get('/transactions/expense-summary').then((r) => r.data);
export const addTransaction = (data) => api.post('/transactions', data).then((r) => r.data);
export const updateTransaction = (id, data) => api.put(`/transactions/${id}`, data).then((r) => r.data);
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`).then((r) => r.data);
