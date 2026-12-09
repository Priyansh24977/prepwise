import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '').replace(/\/$/, ''),
  withCredentials: true,
  timeout: 30000,
});

export const sendOtp = async ({ username, email }) => {
  const response = await api.post('/api/auth/send-otp', { username, email });
  return response.data;
};

export const registerWithOtp = async ({ username, email, password, otp }) => {
  const response = await api.post('/api/auth/register-with-otp', { username, email, password, otp });
  return response.data;
};

export const register = async ({ username, email, password }) => {
  const response = await api.post('/api/auth/register', { username, email, password });
  return response.data;
};

export const login = async ({ email, password }) => {
  const response = await api.post('/api/auth/login', { email, password });
  return response.data;
};

export const logout = async () => {
  const response = await api.get('/api/auth/logout');
  return response.data;
};

export const getMe = async () => {
  const response = await api.get('/api/auth/getme');
  return response.data;
};
