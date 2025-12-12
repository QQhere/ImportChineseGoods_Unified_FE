import axios from '@shared/api/axiosCustomize';

export const statisticsApi = {
  revenue: (query, page, pageSize) => {
    const apiUrl = '/statistics/revenue';
    return axios.get(apiUrl, {
      params: { ...query, page, pageSize },
    });
  },
  profit: (query, page, pageSize) => {
    const apiUrl = '/statistics/profit';
    return axios.get(apiUrl, {
      params: { ...query, page, pageSize },
    });
  },
  debt: (query, page, pageSize) => {
    const apiUrl = '/statistics/debt';
    return axios.get(apiUrl, {
      params: { ...query, page, pageSize },
    });
  },
  cashbook: (query, page, pageSize) => {
    const apiUrl = '/statistics/cashbook';
    return axios.get(apiUrl, {
      params: { ...query, page, pageSize },
    });
  },
  order: (query, page, pageSize) => {
    const apiUrl = '/statistics/order';
    return axios.get(apiUrl, {
      params: { ...query, page, pageSize },
    });
  },
};
