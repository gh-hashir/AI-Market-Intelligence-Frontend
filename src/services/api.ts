import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const dashboardService = {
  getSummary: async (days: number = 7) => {
    const response = await api.get(`/analytics/summary?days=${days}`);
    return response.data;
  },
  getTrends: async (days: number = 7) => {
    const response = await api.get(`/trends?days=${days}`);
    return response.data;
  },
  getInsights: async (days: number = 7) => {
    const response = await api.get(`/insights?days=${days}`);
    return response.data;
  },
  search: async (query: string, page: number = 1, pageSize: number = 10) => {
    const response = await api.get('/search', {
      params: { q: query, page, page_size: pageSize },
    });
    return response.data;
  },
};

export default api;
