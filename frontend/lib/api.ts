import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9125/api/v1';
export const BASE_MEDIA_URL = 'http://localhost:9125/media';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for API calls
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for API calls
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// API Functions
export const uploadRoomImage = async (file: File, roomType: string, userId: string) => {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('room_type', roomType);
  formData.append('user_id', userId);

  const { data } = await api.post('/uploads', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const generateDesign = async (payload: any) => {
  const { data } = await api.post('/generate', payload);
  return data;
};

export const generateCompareDesign = async (payload: any) => {
  const { data } = await api.post('/generate/compare', payload);
  return data;
};

export const getJobStatus = async (jobId: string) => {
  const { data } = await api.get(`/jobs/${jobId}`);
  return data;
};

export const getResults = async (jobId: string) => {
  const { data } = await api.get(`/results/${jobId}`);
  return data;
};

export const getHistory = async () => {
  const { data } = await api.get('/history');
  return data;
};

export const getProductsByJob = async (jobId: string) => {
  const { data } = await api.get(`/results/${jobId}/products`);
  return data;
};
