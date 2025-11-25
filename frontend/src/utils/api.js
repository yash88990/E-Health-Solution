import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const API = axios.create({
  baseURL: API_URL
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Auth APIs
export const login = (credentials) => API.post('/auth/login', credentials);
export const register = (userData) => API.post('/auth/register', userData);
export const getCurrentUser = () => API.get('/auth/me');

// User APIs
export const getDoctors = () => API.get('/users/doctors'); // Only approved doctors
export const getAllUsers = () => API.get('/users');
export const getStats = () => API.get('/users/stats');

// Appointment APIs
export const createAppointment = (data) => API.post('/appointments', data);
export const getAppointments = () => API.get('/appointments');
export const respondToAppointment = (id, data) => API.put(`/appointments/${id}/respond`, data);

// Admin APIs
export const getPendingDoctors = () => API.get('/admin/pending-doctors');
export const approveDoctor = (id) => API.put(`/admin/approve-doctor/${id}`);
export const rejectDoctor = (id) => API.delete(`/admin/reject-doctor/${id}`);
export const addDoctor = (data) => API.post('/admin/add-doctor', data);
export const deleteUser = (id) => API.delete(`/admin/delete-user/${id}`);
export const adminRespondAppointment = (id, data) => API.put(`/admin/appointment/${id}/respond`, data);

// Department APIs
export const getDepartments = () => API.get('/departments');
export const getAllDepartments = () => API.get('/departments/all');
export const createDepartment = (data) => API.post('/departments', data);
export const updateDepartment = (id, data) => API.put(`/departments/${id}`, data);
export const deleteDepartment = (id) => API.delete(`/departments/${id}`);
export const permanentDeleteDepartment = (id) => API.delete(`/departments/${id}/permanent`);

export default API;