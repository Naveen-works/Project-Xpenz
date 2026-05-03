import api from './api';

const insightService = {
  getInsights: async () => {
    const res = await api.get('/insights');
    return res.data;
  },
  generateInsights: async () => {
    const res = await api.post('/insights/generate');
    return res.data;
  },
};

export default insightService;
