import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data).then(res => res.data),
  register: (data) => api.post('/auth/register', data).then(res => res.data),
  getMe: () => api.get('/auth/me').then(res => res.data),
  updatePassword: (data) => api.put('/auth/update-password', data).then(res => res.data),
  logout: () => api.post('/auth/logout').then(res => res.data),
};

export const userAPI = {
  getAll: (params) => api.get('/admin/users', { params }).then(res => res.data),
  create: (data) => api.post('/admin/users', data).then(res => res.data),
  update: (id, data) => api.put(`/admin/users/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/admin/users/${id}`).then(res => res.data),
  resetPassword: (id, data) => api.put(`/admin/users/${id}/reset-password`, data).then(res => res.data),
};

export const courseAPI = {
  getAll: () => api.get('/admin/courses').then(res => res.data),
  create: (data) => api.post('/admin/courses', data).then(res => res.data),
  update: (id, data) => api.put(`/admin/courses/${id}`, data).then(res => res.data),
  archive: (id) => api.put(`/admin/courses/${id}/archive`).then(res => res.data),
};

export const subjectAPI = {
  getAll: (params) => api.get('/admin/subjects', { params }).then(res => res.data),
  create: (data) => api.post('/admin/subjects', data).then(res => res.data),
  update: (id, data) => api.put(`/admin/subjects/${id}`, data).then(res => res.data),
  archive: (id) => api.put(`/admin/subjects/${id}/archive`).then(res => res.data),
  assignTeacher: (id, data) => api.post(`/admin/subjects/${id}/assign-teacher`, data).then(res => res.data),
};
