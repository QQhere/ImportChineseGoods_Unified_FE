import axios from '@shared/api/axiosCustomize';

export const getData = {
  overviewData: () => {
    const apiUrl = '/get/overview';
    return axios.get(apiUrl);
  },

  orderDepositData: () => {
    const apiUrl = '/get/deposit';
    return axios.get(apiUrl);
  },

  depositData: () => {
    const apiUrl = '/get/deposit-info';
    return axios.get(apiUrl);
  },

  complaintOrderData: () => {
    const apiUrl = '/get/complaint-order';
    return axios.get(apiUrl);
  },
};
