import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// User API
export const userApi = {
  getUsers: (filters = {}) =>
    api.get('/users', { params: filters }),
  
  getUserById: (id, includeOrders = false) =>
    api.get(`/users/${id}`, { params: { includeOrders } }),
  
  createUser: (userData) =>
    api.post('/users', userData),
  
  updateUser: (id, userData) =>
    api.put(`/users/${id}`, userData),
  
  deleteUser: (id) =>
    api.delete(`/users/${id}`),
  
  getUserStats: () =>
    api.get('/users/stats'),
};

// Product API
export const productApi = {
  getProducts: (filters = {}) =>
    api.get('/products', { params: filters }),
  
  getProductById: (id) =>
    api.get(`/products/${id}`),
  
  createProduct: (productData) =>
    api.post('/products', productData),
  
  updateProduct: (id, productData) =>
    api.put(`/products/${id}`, productData),
  
  deleteProduct: (id) =>
    api.delete(`/products/${id}`),
  
  getProductStats: () =>
    api.get('/products/stats'),
  
  searchProducts: (query, limit = 20) =>
    api.get('/products/search', {
      params: { q: query, limit }
    }),
};

// System API
export const systemApi = {
  getHealth: () =>
    api.get('/health'),
  
  getMetrics: () =>
    api.get('/metrics'),
};

export default api;
