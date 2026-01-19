import axios from '@shared/api/axiosCustomize';

export const adminData = {
  overviewData: () => {
    const apiUrl = '/admin/overview';
    return axios.get(apiUrl);
  },

  getAllCustomer: () => {
    const apiUrl = '/admin/customers';
    return axios.get(apiUrl);
  },

  getAllEmployee: () => {
    const apiUrl = '/admin/employees';
    return axios.get(apiUrl);
  },

  getCustomer: (search) => {
    const apiUrl = '/admin/getCustomer';
    return axios.get(apiUrl, {
      params: {
        ...search,
      },
    });
  },

  getOrderByCustomer: (data) => {
    const apiUrl = '/admin/getOrderByCustomer';
    return axios.get(apiUrl, {
      params: data,
    });
  },

  getChartData: (days = 30) => {
    const apiUrl = '/admin/chart-data';
    return axios.get(apiUrl, {
      params: { days },
    });
  },
};
