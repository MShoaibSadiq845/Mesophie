import axios from 'axios';

export function getApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host !== 'localhost' && host !== '127.0.0.1') {
      return 'https://mesophie-production.up.railway.app/api';
    }
  }
  return 'http://localhost:5000/api';
}

export const api = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('mesophia_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('mesophia_token');
      document.cookie = 'mesophia_role=; path=/; max-age=0; SameSite=Lax';
      document.cookie = 'mesophia_session=; path=/; max-age=0; SameSite=Lax';
      const path = window.location.pathname;
      const isPublic =
        path === '/' ||
        path.startsWith('/login') ||
        path.startsWith('/student-join') ||
        path.startsWith('/signup') ||
        path.startsWith('/student-access');
      if (!isPublic) {
        window.location.replace('/login');
      }
    }
    return Promise.reject(err);
  },
);
