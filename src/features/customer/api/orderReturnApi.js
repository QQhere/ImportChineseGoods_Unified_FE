import axios from '@/shared/api/axiosCustomize';

export const orderReturnApi = {
  getMyReturns: (page = 1, pageSize = 20) => {
    const apiUrl = `/order-returns/customer?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },

  getOrderReturnById: (id) => {
    const apiUrl = `/order-returns/customer/${id}`;
    return axios.get(apiUrl);
  },

  getOrderReturnByCode: (returnCode) => {
    const apiUrl = `/order-returns/code/${returnCode}`;
    return axios.get(apiUrl);
  },

  updateShippingInfo: (id, data) => {
    const apiUrl = `/order-returns/${id}/shipping-info`;
    return axios.put(apiUrl, data);
  },

  confirmShipped: (id) => {
    const apiUrl = `/order-returns/${id}/confirm-shipped`;
    return axios.put(apiUrl);
  },
};
