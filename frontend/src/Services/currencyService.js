import api from './api';

const currencyService = {
  getRates: async (base = 'USD') => {
    const res = await api.get('/currency/rates', { params: { base } });
    return res.data; // { baseCurrency, rates: { EUR: 0.92, ... } }
  },
};

export default currencyService;
