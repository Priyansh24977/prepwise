import axios from 'axios';

const api = axios.create({
  baseURL: `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api`,
  withCredentials: true,
});

export const defenseApi = {
  create: (repoUrl) => api.post('/defense/sessions', { repoUrl }),
  question: (id) => api.post(`/defense/sessions/${id}/question`),
  answer: (id, questionId, answer) => api.post(`/defense/sessions/${id}/answer`, { questionId, answer }),
  get: (id) => api.get(`/defense/sessions/${id}`),
};

export const plannerApi = {
  analyze: (data) => api.post('/company-plans/analyze', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined),
  list: () => api.get('/company-plans'),
  get: (id) => api.get(`/company-plans/${id}`),
  update: (id, data) => api.put(`/company-plans/${id}`, data),
  schedule: (id, data) => api.post(`/company-plans/${id}/schedule`, data),
  task: (id, dayId, taskId, done) => api.patch(`/company-plans/${id}/schedule/${dayId}/tasks/${taskId}`, { done }),
};
