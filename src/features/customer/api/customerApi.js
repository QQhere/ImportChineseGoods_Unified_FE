import axios from '@shared/api/axiosCustomize';

export const customerApi = {
  createCustomer: (name, phone, email, password) => {
    const apiUrl = '/customer/register';
    const data = {
      name,
      phone,
      email,
      password,
    };
    return axios.post(apiUrl, data);
  },

  loginCustomer: (email, password) => {
    const apiUrl = '/customer/login';
    const data = {
      email,
      password,
    };
    return axios.post(apiUrl, data);
  },

  logoutCustomer: () => {
    const apiUrl = '/customer/logout';
    return axios.post(apiUrl);
  },

  getCustomerInfo: () => {
    const apiUrl = '/customer/customer';
    return axios.get(apiUrl);
  },

  editInfo: (data) => {
    const apiUrl = '/customer/edit-info';
    return axios.patch(apiUrl, data);
  },

  changePassword: (data) => {
    const apiUrl = '/customer/change-password';
    return axios.patch(apiUrl, data);
  },

  // Password reset
  forgotPassword: (email) => {
    const apiUrl = '/customer/forgot-password';
    return axios.post(apiUrl, { email });
  },

  resetPassword: (token, password) => {
    const apiUrl = '/customer/reset-password';
    return axios.post(apiUrl, { token, password });
  },

  // Admin methods
  getCustomerById: (id) => {
    const apiUrl = `/customer/${id}`;
    return axios.get(apiUrl);
  },

  search: (query, page, pageSize) => {
    const apiUrl = `/customer/search?page=${page}&pageSize=${pageSize}`;

    // Gọi API với params
    return axios.get(apiUrl, {
      params: {
        ...query,
        page: page,
        pageSize: pageSize,
      },
    });
  },

  updateCustomer: (id, data) => {
    const apiUrl = `/customer/${id}`;
    return axios.patch(apiUrl, data);
  },
};
