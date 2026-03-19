import axios from 'axios';
import { getToken } from '../utils/storage';

const LOCAL_IP = '10.2.10.151';
const API_BASE_URL = `http://${LOCAL_IP}:5000/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleLogin: (idToken) => api.post('/auth/google', { idToken }),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  registerProvider: (data) => api.post('/auth/register-provider', data),
};

export const serviceAPI = {
  getAll: (params) => api.get('/services', { params }),
  getById: (id) => api.get(`/services/${id}`),
  getByCategory: (category) => api.get(`/services/category/${category}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
  getMine: () => api.get('/services/my'),
  checkAvailability: (id, date) => api.get(`/services/${id}/availability`, { params: { date } }),
};

export const eventAPI = {
  getTypes: () => api.get('/events/types'),
  getPackages: (eventType) => api.get(`/events/packages/${eventType}`),
  getPackageDetail: (id) => api.get(`/events/packages/detail/${id}`),
  buildCustom: (data) => api.post('/events/build', data),
};

export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getMine: (params) => api.get('/bookings/my', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  updateStatus: (id, data) => api.put(`/bookings/${id}/status`, data),
  getProviderBookings: (params) => api.get('/bookings/provider', { params }),
};

export const paymentAPI = {
  initiate: (data) => api.post('/payments/initiate', data),
  confirm: (id, data) => api.put(`/payments/${id}/confirm`, data),
  getByBooking: (bookingId) => api.get(`/payments/booking/${bookingId}`),
  getMine: (params) => api.get('/payments/my', { params }),
  requestRefund: (id, data) => api.post(`/payments/${id}/refund`, data),
};

export const reviewAPI = {
  create: (data) => api.post('/reviews', data),
  getByService: (serviceId, params) => api.get(`/reviews/service/${serviceId}`, { params }),
  reply: (id, data) => api.put(`/reviews/${id}/reply`, data),
  markHelpful: (id) => api.put(`/reviews/${id}/helpful`),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getPendingProviders: () => api.get('/admin/providers/pending'),
  approveProvider: (id) => api.put(`/admin/providers/${id}/approve`),
  rejectProvider: (id, data) => api.put(`/admin/providers/${id}/reject`, data),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  getRevenue: (params) => api.get('/admin/analytics/revenue', { params }),
};

export default api;
