import axios from '@shared/api/axiosCustomize';

export const paymentApi = {
  createMomoPayment: (amount, orderType = 'deposit', orderId = null, orderInfo = null) => {
    const apiUrl = '/payment/momo/create';
    const data = {
      amount,
      orderType,
      orderId,
      orderInfo,
    };
    return axios.post(apiUrl, data);
  },

  checkMomoStatus: (orderId) => {
    const apiUrl = `/payment/momo/status/${orderId}`;
    return axios.get(apiUrl);
  },

  confirmMomoPayment: (orderId, data) => {
    const apiUrl = '/payment/momo/confirm';
    return axios.post(apiUrl, { orderId, ...data });
  },

  getMyMomoTransactions: (page = 1, pageSize = 10) => {
    const apiUrl = `/payment/momo/my-transactions?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },
};
