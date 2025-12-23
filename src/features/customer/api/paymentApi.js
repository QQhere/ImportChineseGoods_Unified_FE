import axios from '@shared/api/axiosCustomize';

export const paymentApi = {
  // Create Momo payment request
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

  // Check Momo payment status
  checkMomoStatus: (orderId) => {
    const apiUrl = `/payment/momo/status/${orderId}`;
    return axios.get(apiUrl);
  },

  // Get my Momo transactions
  getMyMomoTransactions: (page = 1, pageSize = 10) => {
    const apiUrl = `/payment/momo/my-transactions?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },
};
