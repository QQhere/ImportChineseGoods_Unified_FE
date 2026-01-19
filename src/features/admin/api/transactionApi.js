import axios from '@/shared/api/axiosCustomize';

export const transactionApi = {
  queryTransaction: (query, page, pageSize) => {
    const apiUrl = '/transaction/query';
    return axios.get(apiUrl, {
      params: { ...query, page, pageSize },
    });
  },

  getAllTransactions: (page, pageSize) => {
    const apiUrl = '/transaction';
    return axios.get(apiUrl, {
      params: { page, pageSize },
    });
  },

  getTransactionByCustomerId: (customerId, page, pageSize) => {
    const apiUrl = `/transaction/customer/${customerId}`;
    return axios.get(apiUrl, {
      params: { page, pageSize },
    });
  },

  getTransactionsByStatus: (status, page, pageSize) => {
    const apiUrl = `/transaction/status/${status}`;
    return axios.get(apiUrl, {
      params: { page, pageSize },
    });
  },

  createTransaction: (values) => {
    const apiUrl = '/transaction/new';
    return axios.post(apiUrl, values);
  },

  approveTransaction: (id) => {
    const apiUrl = `/transaction/approve/${id}`;
    return axios.post(apiUrl);
  },

  cancelTransaction: (id) => {
    const apiUrl = `/transaction/cancel/${id}`;
    return axios.post(apiUrl);
  },

  updateRecordDate: (id, recordDate) => {
    const apiUrl = `/transaction/${id}/record-date`;
    return axios.put(apiUrl, { recordDate });
  },
};
