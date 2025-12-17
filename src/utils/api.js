import axios from 'axios';
import { loadingManager } from './loadingManager';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Generate unique request ID
const generateRequestId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Add token to requests and start loading
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Generate and store request ID
    const requestId = generateRequestId();
    config.metadata = { requestId };

    // Start loading (skip for certain endpoints if needed)
    const skipLoading = config.headers['X-Skip-Loading'] === 'true';
    if (!skipLoading) {
      loadingManager.start(requestId);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors and stop loading
api.interceptors.response.use(
  (response) => {
    // Stop loading on success
    const requestId = response.config?.metadata?.requestId;
    if (requestId) {
      loadingManager.stop(requestId);
    }
    return response;
  },
  (error) => {
    // Stop loading on error
    const requestId = error.config?.metadata?.requestId;
    if (requestId) {
      loadingManager.stop(requestId);
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Accounts API
export const accountsAPI = {
  getAll: () => api.get('/accounts'),
  getById: (id) => api.get(`/accounts/${id}`),
  create: (data) => api.post('/accounts', data),
  initialize: () => api.post('/accounts/initialize'),
  cashIn: (id, data) => api.post(`/accounts/${id}/cash-in`, data),
  cashOut: (id, data) => api.post(`/accounts/${id}/cash-out`, data),
  transfer: (data) => api.post('/accounts/transfer', data),
  getLedger: (id, params) => api.get(`/accounts/${id}/ledger`, { params }),
  updateBalance: (id, balance) => api.put(`/accounts/${id}/balance`, { balance }),
  updateBalances: (balances) => api.post('/accounts/update-balances', { balances }),
};

// Bikes API
export const bikesAPI = {
  getAll: (params) => api.get('/bikes', { params }),
  getById: (id) => api.get(`/bikes/${id}`),
  create: (data) => api.post('/bikes', data),
  update: (id, data) => api.put(`/bikes/${id}`, data),
  delete: (id) => api.delete(`/bikes/${id}`),
  sell: (id, data) => api.post(`/bikes/${id}/sell`, data),
  getStats: () => api.get('/bikes/stats/summary'),
};

// Credits API
export const creditsAPI = {
  getAll: (params) => api.get('/credits', { params }),
  getById: (id) => api.get(`/credits/${id}`),
  create: (data) => api.post('/credits', data),
  update: (id, data) => api.put(`/credits/${id}`, data),
  delete: (id) => api.delete(`/credits/${id}`),
  addPayment: (id, data) => api.post(`/credits/${id}/payment`, data),
  getStats: () => api.get('/credits/stats/summary'),
};

// Transactions API
export const transactionsAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  delete: (id) => api.delete(`/transactions/${id}`),
};

// Bank API
export const bankAPI = {
  getAll: (params) => api.get('/bank', { params }),
  getById: (id) => api.get(`/bank/${id}`),
  create: (data) => api.post('/bank', data),
  update: (id, data) => api.put(`/bank/${id}`, data),
  delete: (id) => api.delete(`/bank/${id}`),
};

// Upload API
export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadImages: (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (data) => api.delete('/upload/image', { data }),
};

export default api;

