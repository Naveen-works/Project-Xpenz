import api from './api';

const scoreService = {
  getCurrentScore: async () => {
    const res = await api.get('/score');
    return res.data;
  },
  getHistory: async () => {
    const res = await api.get('/score/history');
    return res.data;
  },
};

export default scoreService;
