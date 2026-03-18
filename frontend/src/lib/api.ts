import axios from 'axios';
import type {
  Client,
  LoanApplication,
  Loan,
  Payment,
  DashboardStats,
  PaginatedResponse,
  ScheduleItem,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach token
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('mfo_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor — handle 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('mfo_token');
      localStorage.removeItem('mfo_user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: async (email: string, password: string) => {
    const res = await apiClient.post<{
      success: boolean;
      data: { token: string; user: { id: string; email: string; firstName: string; lastName: string; role: string; orgId: string; organization: { id: string; name: string; slug: string } } };
    }>('/auth/login', { email, password });
    return res.data;
  },
  getMe: async () => {
    const res = await apiClient.get('/auth/me');
    return res.data;
  },
  refresh: async () => {
    const res = await apiClient.post('/auth/refresh');
    return res.data;
  },
};

// Clients
export const clientsApi = {
  list: async (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const res = await apiClient.get<PaginatedResponse<Client>>('/clients', { params });
    return res.data;
  },
  get: async (id: string) => {
    const res = await apiClient.get<{ success: boolean; data: Client }>(`/clients/${id}`);
    return res.data;
  },
  create: async (data: Partial<Client> & { monthlyIncome: number }) => {
    const res = await apiClient.post<{ success: boolean; data: Client }>('/clients', data);
    return res.data;
  },
  update: async (id: string, data: Partial<Client>) => {
    const res = await apiClient.patch<{ success: boolean; data: Client }>(`/clients/${id}`, data);
    return res.data;
  },
  archive: async (id: string) => {
    const res = await apiClient.delete(`/clients/${id}`);
    return res.data;
  },
};

// Applications
export const applicationsApi = {
  list: async (params?: { page?: number; limit?: number; status?: string; clientId?: string }) => {
    const res = await apiClient.get<PaginatedResponse<LoanApplication>>('/applications', { params });
    return res.data;
  },
  get: async (id: string) => {
    const res = await apiClient.get<{ success: boolean; data: LoanApplication }>(`/applications/${id}`);
    return res.data;
  },
  create: async (data: { clientId: string; amount: number; term: number; purpose: string }) => {
    const res = await apiClient.post<{ success: boolean; data: LoanApplication }>('/applications', data);
    return res.data;
  },
  score: async (id: string) => {
    const res = await apiClient.post(`/applications/${id}/score`);
    return res.data;
  },
  approve: async (id: string, notes?: string) => {
    const res = await apiClient.post(`/applications/${id}/approve`, { notes });
    return res.data;
  },
  decline: async (id: string, notes?: string) => {
    const res = await apiClient.post(`/applications/${id}/decline`, { notes });
    return res.data;
  },
  assign: async (id: string, userId: string) => {
    const res = await apiClient.post(`/applications/${id}/assign`, { userId });
    return res.data;
  },
};

// Loans
export const loansApi = {
  list: async (params?: { page?: number; limit?: number; status?: string; clientId?: string }) => {
    const res = await apiClient.get<PaginatedResponse<Loan>>('/loans', { params });
    return res.data;
  },
  get: async (id: string) => {
    const res = await apiClient.get<{ success: boolean; data: Loan }>(`/loans/${id}`);
    return res.data;
  },
  getSchedule: async (id: string) => {
    const res = await apiClient.get<{ success: boolean; data: ScheduleItem[] }>(`/loans/${id}/schedule`);
    return res.data;
  },
  close: async (id: string) => {
    const res = await apiClient.post(`/loans/${id}/close`);
    return res.data;
  },
};

// Payments
export const paymentsApi = {
  list: async (params?: { page?: number; limit?: number; loanId?: string }) => {
    const res = await apiClient.get<PaginatedResponse<Payment>>('/payments', { params });
    return res.data;
  },
  get: async (id: string) => {
    const res = await apiClient.get<{ success: boolean; data: Payment }>(`/payments/${id}`);
    return res.data;
  },
  create: async (data: { loanId: string; amount: number; method?: string; paidAt?: string; notes?: string }) => {
    const res = await apiClient.post<{ success: boolean; data: Payment }>('/payments', data);
    return res.data;
  },
};

// Dashboard
export const dashboardApi = {
  getStats: async () => {
    const res = await apiClient.get<{ success: boolean; data: DashboardStats }>('/dashboard/stats');
    return res.data;
  },
};
