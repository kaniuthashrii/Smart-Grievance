// ============================================
// API Service Layer - Axios + JWT Auth
// ============================================

import axios from 'axios';
import type {
  ApiResponse,
  Complaint,
  User,
  DashboardStats,
  Notification,
  LoginCredentials,
  RegisterData,
  SubmitComplaintData,
} from '../types';

// ---- Axios Instance ----

const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Automatically attach JWT token to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 responses (auto-logout on expired token)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      // Don't redirect if already on login/register page
      if (currentPath !== '/login' && currentPath !== '/register' && currentPath !== '/') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ---- Helper to extract error message ----

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.data?.error) {
      return error.response.data.error;
    }
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      return 'Server is not running. Please start the backend server.';
    }
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Please try again.';
    }
    return error.message || 'Something went wrong';
  }
  return 'An unexpected error occurred';
}

// ---- Auth API ----

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string }>> => {
    try {
      const { data } = await API.post('/auth/login', credentials);
      return data; // Backend returns { success, data: { user, token }, message }
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  register: async (regData: RegisterData): Promise<ApiResponse<{ user: User; token: string }>> => {
    try {
      // Backend only needs name, email, password (not confirmPassword)
      const { data } = await API.post('/auth/register', {
        name: regData.name,
        email: regData.email,
        password: regData.password,
      });
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    try {
      const { data } = await API.get('/auth/profile');
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  updateProfile: async (profileData: { name?: string; department?: string; password?: string }): Promise<ApiResponse<User>> => {
    try {
      const { data } = await API.put('/auth/profile', profileData);
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

// ---- Complaints API ----

export interface PaginatedResult {
  data: Complaint[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const complaintsApi = {
  // Admin: get all complaints
  getAll: async (params?: { status?: string; page?: number; limit?: number; search?: string }): Promise<ApiResponse<PaginatedResult>> => {
    try {
      const { data } = await API.get('/complaints', { params });
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  // User: get own complaints
  getMy: async (params?: { status?: string; page?: number; limit?: number; search?: string }): Promise<ApiResponse<PaginatedResult>> => {
    try {
      const { data } = await API.get('/complaints/my', { params });
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  getById: async (id: string): Promise<ApiResponse<Complaint>> => {
    try {
      const { data } = await API.get(`/complaints/${id}`);
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  submit: async (complaintData: SubmitComplaintData): Promise<ApiResponse<Complaint>> => {
    try {
      if (complaintData.attachments && complaintData.attachments.length > 0) {
        const formData = new FormData();
        formData.append('title', complaintData.title);
        formData.append('description', complaintData.description);
        if (complaintData.category) {
          formData.append('category', complaintData.category);
        }
        complaintData.attachments.forEach((file) => {
          formData.append('attachments', file);
        });
        const { data } = await API.post('/complaints', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return data;
      }

      const payload: Record<string, string> = {
        title: complaintData.title,
        description: complaintData.description,
      };
      if (complaintData.category) {
        payload.category = complaintData.category;
      }
      const { data } = await API.post('/complaints', payload);
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  updateStatus: async (id: string, status: string): Promise<ApiResponse<Complaint>> => {
    try {
      const { data } = await API.put(`/complaints/${id}/status`, { status });
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  assignDepartment: async (id: string, department: string): Promise<ApiResponse<Complaint>> => {
    try {
      const { data } = await API.put(`/complaints/${id}/assign`, { department });
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  addResponse: async (id: string, response: string): Promise<ApiResponse<Complaint>> => {
    try {
      const { data } = await API.put(`/complaints/${id}/respond`, { response });
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    try {
      const { data } = await API.delete(`/complaints/${id}`);
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },
};

// ---- Dashboard API ----

export const dashboardApi = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    try {
      const { data } = await API.get('/dashboard/stats');
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  getAdminStats: async (): Promise<ApiResponse<DashboardStats>> => {
    try {
      const { data } = await API.get('/dashboard/stats');
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },
};

// ---- Notifications API ----

export const notificationsApi = {
  getAll: async (): Promise<ApiResponse<Notification[]>> => {
    try {
      const { data } = await API.get('/notifications');
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  markAsRead: async (id: string): Promise<ApiResponse<null>> => {
    try {
      const { data } = await API.put(`/notifications/${id}/read`);
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },

  markAllAsRead: async (): Promise<ApiResponse<null>> => {
    try {
      const { data } = await API.put('/notifications/read-all');
      return data;
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  },
};

export default API;
