import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000',
  headers: { 
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  withCredentials: false
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('sims_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth APIs
export async function register(data) {
  return api.post('/api/auth/register', data).then(r => r.data);
}

export async function login(data) {
  return api.post('/api/auth/login', data).then(r => r.data);
}

export async function logout() {
  return api.post('/api/auth/logout').then(r => r.data);
}

export async function getCurrentUser() {
  return api.get('/api/user').then(r => r.data);
}

// Student APIs
export const studentAPI = {
  getProfile: () => api.get('/api/student/profile').then(r => r.data),
  updateProfile: (data) => api.put('/api/student/profile', data).then(r => r.data),
  getInternships: (params) => api.get('/api/student/internships', { params }).then(r => r.data),
  getInternshipDetails: (id) => api.get(`/api/student/internships/${id}`).then(r => r.data),
  applyInternship: (id, data) => api.post('/api/student/applications', { ...data, internship_id: id }).then(r => r.data),
  getApplications: () => api.get('/api/student/applications').then(r => r.data),
  getMyApplications: () => api.get('/api/student/applications').then(r => r.data),
  submitReport: (data) => api.post('/api/student/reports', data).then(r => r.data),
  getReports: () => api.get('/api/student/reports').then(r => r.data),
  getMyReports: () => api.get('/api/student/reports').then(r => r.data),
  getEvaluations: () => api.get('/api/student/evaluations').then(r => r.data),
  getDashboard: () => api.get('/api/student/dashboard').then(r => r.data),
};

// Supervisor APIs
export const supervisorAPI = {
  getProfile: () => api.get('/api/supervisor/profile').then(r => r.data),
  updateProfile: (data) => api.put('/api/supervisor/profile', data).then(r => r.data),
  getApplications: () => api.get('/api/supervisor/applications').then(r => r.data),
  getApplicationDetails: (id) => api.get(`/api/supervisor/applications/${id}`).then(r => r.data),
  approveApplication: (id, data) => api.put(`/api/supervisor/applications/${id}/approve`, data).then(r => r.data),
  rejectApplication: (id, data) => api.put(`/api/supervisor/applications/${id}/reject`, data).then(r => r.data),
  getSupervisedStudents: () => api.get('/api/supervisor/students').then(r => r.data),
  getStudentReports: (studentId) => api.get(`/api/supervisor/students/${studentId}/reports`).then(r => r.data),
  getAllReports: () => api.get('/api/supervisor/reports').then(r => r.data),
  submitEvaluation: (data) => api.post('/api/supervisor/evaluations', data).then(r => r.data),
  getMyEvaluations: () => api.get('/api/supervisor/evaluations').then(r => r.data),
  getDashboard: () => api.get('/api/supervisor/dashboard').then(r => r.data),
};

// Mentor APIs
export const mentorAPI = {
  getProfile: () => api.get('/api/mentor/profile').then(r => r.data),
  updateProfile: (data) => api.put('/api/mentor/profile', data).then(r => r.data),
  createInternship: (data) => api.post('/api/mentor/internships', data).then(r => r.data),
  getMyInternships: () => api.get('/api/mentor/internships').then(r => r.data),
  getInternshipDetails: (id) => api.get(`/api/mentor/internships/${id}`).then(r => r.data),
  updateInternship: (id, data) => api.put(`/api/mentor/internships/${id}`, data).then(r => r.data),
  deleteInternship: (id) => api.delete(`/api/mentor/internships/${id}`).then(r => r.data),
  getApplications: () => api.get('/api/mentor/applications').then(r => r.data),
  getApplicationDetails: (id) => api.get(`/api/mentor/applications/${id}`).then(r => r.data),
  getInternReports: (applicationId) => api.get(`/api/mentor/applications/${applicationId}/reports`).then(r => r.data),
  getAllReports: () => api.get('/api/mentor/reports').then(r => r.data),
  acceptApplication: (id, data) => api.put(`/api/mentor/applications/${id}/accept`, data).then(r => r.data),
  rejectApplication: (id, data) => api.put(`/api/mentor/applications/${id}/reject`, data).then(r => r.data),
  submitEvaluation: (data) => api.post('/api/mentor/evaluations', data).then(r => r.data),
  getMyEvaluations: () => api.get('/api/mentor/evaluations').then(r => r.data),
  getDashboard: () => api.get('/api/mentor/dashboard').then(r => r.data),
};

// Admin APIs
export const adminAPI = {
  getUsers: (params) => api.get('/api/admin/users', { params }).then(r => r.data),
  createUser: (data) => api.post('/api/admin/users', data).then(r => r.data),
  getUserDetails: (id) => api.get(`/api/admin/users/${id}`).then(r => r.data),
  updateUser: (id, data) => api.put(`/api/admin/users/${id}`, data).then(r => r.data),
  deleteUser: (id) => api.delete(`/api/admin/users/${id}`).then(r => r.data),
  getInternships: (params) => api.get('/api/admin/internships', { params }).then(r => r.data),
  manageInternship: (id, data) => api.put(`/api/admin/internships/${id}`, data).then(r => r.data),
  getApplications: (params) => api.get('/api/admin/applications', { params }).then(r => r.data),
  manageApplication: (id, data) => api.put(`/api/admin/applications/${id}`, data).then(r => r.data),
  generateReports: (params) => api.get('/api/admin/reports', { params }).then(r => r.data),
  getAnalytics: () => api.get('/api/admin/analytics').then(r => r.data),
  getLogs: () => api.get('/api/admin/logs').then(r => r.data),
  getDashboard: () => api.get('/api/admin/dashboard').then(r => r.data),
  
  // Account request management
  getAccountRequests: (params) => api.get('/api/admin/account-requests', { params }).then(r => r.data),
  getAccountRequestStatistics: () => api.get('/api/admin/account-requests/statistics').then(r => r.data),
  getAccountRequestDetails: (id) => api.get(`/api/admin/account-requests/${id}`).then(r => r.data),
  approveAccountRequest: (id, data) => api.put(`/api/admin/account-requests/${id}/approve`, data).then(r => r.data),
  rejectAccountRequest: (id, data) => api.put(`/api/admin/account-requests/${id}/reject`, data).then(r => r.data),
};

// Notification APIs
export const notificationAPI = {
  getNotifications: () => api.get('/api/notifications').then(r => r.data),
  getUnreadCount: () => api.get('/api/notifications/unread-count').then(r => r.data),
  markAsRead: (id) => api.put(`/api/notifications/${id}/read`).then(r => r.data),
  markAllAsRead: () => api.put('/api/notifications/read-all').then(r => r.data),
  deleteNotification: (id) => api.delete(`/api/notifications/${id}`).then(r => r.data),
};

// Legacy APIs
export async function listInternships() {
  return api.get('/api/internships').then(r => r.data);
}

// Account Request API (public)
export async function submitAccountRequest(data) {
  return api.post('/api/account-requests', data).then(r => r.data);
}

// OTP APIs (public)
export const otpAPI = {
  sendOtp: (email) => api.post('/api/otp/send', { email }).then(r => r.data),
  verifyOtp: (email, otp) => api.post('/api/otp/verify', { email, otp }).then(r => r.data),
  checkVerification: (email) => api.post('/api/otp/check', { email }).then(r => r.data),
};

export default api;
