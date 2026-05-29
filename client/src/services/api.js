import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

export const apiClient = axios.create({ baseURL: API_BASE });

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('pharmaflow_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const api = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }).then(r => r.data),
  me: () => apiClient.get('/auth/me').then(r => r.data),
  dashboard: () => apiClient.get('/stats/dashboard').then(r => r.data),
  analytics: () => apiClient.get('/stats/analytics').then(r => r.data),
  medicines: (params = {}) => apiClient.get('/medicines', { params }).then(r => r.data.medicines),
  medicine: (id) => apiClient.get(`/medicines/${id}`).then(r => r.data.medicine),
  createMedicine: (payload) => apiClient.post('/medicines', payload).then(r => r.data.medicine),
  updateMedicine: (id, payload) => apiClient.put(`/medicines/${id}`, payload).then(r => r.data.medicine),
  deleteMedicine: (id) => apiClient.delete(`/medicines/${id}`).then(r => r.data),
  expiryAlerts: () => apiClient.get('/alerts/expiry').then(r => r.data),
  lowStockAlerts: () => apiClient.get('/alerts/low-stock').then(r => r.data),
  damagedStock: () => apiClient.get('/damaged-stock').then(r => r.data.records),
  createDamagedStock: (payload) => apiClient.post('/damaged-stock', payload).then(r => r.data.record),
};
