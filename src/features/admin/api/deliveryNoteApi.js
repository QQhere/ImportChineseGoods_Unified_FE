import axios from '@shared/api/axiosCustomize';

export const deliveryApi = {
  create: (data) => {
    const apiUrl = '/delivery/new';
    return axios.post(apiUrl, data);
  },

  queryDelivery: (query, page, pageSize) => {
    const apiUrl = '/delivery/query';
    return axios.get(apiUrl, {
      params: {
        ...query,
        page,
        pageSize,
      },
    });
  },

  cancelDelivery: (id) => {
    const apiUrl = `/delivery/cancel/${id}`;
    return axios.patch(apiUrl);
  },

  getDeliveryById: (id) => {
    const apiUrl = `/delivery/${id}`;
    return axios.get(apiUrl);
  },

  exportDelivery: (id) => {
    const apiUrl = `/delivery/export/${id}`;
    return axios.patch(apiUrl);
  },

  payDelivery: (id, data) => {
    const apiUrl = `/delivery/pay/${id}`;
    return axios.patch(apiUrl, data);
  },
};
