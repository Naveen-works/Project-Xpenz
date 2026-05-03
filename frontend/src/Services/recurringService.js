import api from './api';

const recurringService = {
  getAll: async () => {
    const res = await api.get('/recurring');
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/recurring', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/recurring/${id}`, data);
    return res.data;
  },
  toggle: async (id) => {
    const res = await api.patch(`/recurring/${id}/toggle`);
    return res.data;
  },
  delete: async (id) => {
    await api.delete(`/recurring/${id}`);
  },
};

export default recurringService;
