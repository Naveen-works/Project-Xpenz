import api from './api';

const groupService = {
  getGroups: async () => {
    const res = await api.get('/groups');
    return res.data;
  },
  createGroup: async (data) => {
    const res = await api.post('/groups', data);
    return res.data;
  },
  addMember: async (groupId, email) => {
    const res = await api.post(`/groups/${groupId}/members`, { email });
    return res.data;
  },
  getExpenses: async (groupId) => {
    const res = await api.get(`/groups/${groupId}/expenses`);
    return res.data;
  },
  addExpense: async (groupId, data) => {
    const res = await api.post(`/groups/${groupId}/expenses`, data);
    return res.data;
  },
  getDebts: async (groupId) => {
    const res = await api.get(`/groups/${groupId}/debts`);
    return res.data;
  },
};

export default groupService;
