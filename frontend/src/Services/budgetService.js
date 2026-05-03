import api from './api';

const budgetService = {
  getBudgets: async (month, year) => {
    const res = await api.get('/budgets', { params: { month, year } });
    return res.data;
  },
  create: async (budgetData) => {
    const res = await api.post('/budgets', budgetData);
    return res.data;
  },
  update: async (id, budgetData) => {
    const res = await api.put(`/budgets/${id}`, budgetData);
    return res.data;
  },
  delete: async (id) => {
    await api.delete(`/budgets/${id}`);
  },
};

export default budgetService;
