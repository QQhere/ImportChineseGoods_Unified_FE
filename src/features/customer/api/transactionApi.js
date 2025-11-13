import { APP_RESOURCE } from '@shared/constants/AppResource';
import axios from '@/shared/api/axiosCustomize';

export const transactionApi = {
  depositOrder: (value, order_id) => {
    const apiUrl = `/transaction/deposit/${order_id}`;
    if (value < 0) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, { value, order_id });
  },

  withdraw: (data) => {
    const apiUrl = '/transaction/withdraw';
    if (data.value < 0) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, data);
  },

  queryTransaction: (query, page, pageSize) => {
    const apiUrl = '/transaction/query';
    return axios.get(apiUrl, {
      params: { ...query, page, pageSize },
    });
  },

  cancelTransaction: (id) => {
    const apiUrl = `/transaction/cancel/${id}`;
    return axios.post(apiUrl);
  },

  createTransaction: (values) => {
    const apiUrl = '/transaction/new';
    return axios.post(apiUrl, values);
  },

  approveTransaction: (id) => {
    const apiUrl = `/transaction/approve/${id}`;
    return axios.post(apiUrl);
  },
};
