import { APP_RESOURCE } from '@shared/constants/AppResource';
import axios from '@/shared/api/axiosCustomize';

export const transactionApi = {
  // Dat coc don hang
  depositOrder: (value, order_id) => {
    const apiUrl = `/transaction/deposit/${order_id}`;
    if (value < 0) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, { value, order_id });
  },

  // Khach hang yeu cau rut tien
  withdraw: (data) => {
    const apiUrl = '/transaction/withdraw';
    if (data.value < 0) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, data);
  },

  // Query giao dich voi filter
  queryTransaction: (query, page, pageSize) => {
    const apiUrl = '/transaction/query';
    return axios.get(apiUrl, {
      params: { ...query, page, pageSize },
    });
  },

  // Huy giao dich (dang xu ly)
  cancelTransaction: (id) => {
    const apiUrl = `/transaction/cancel/${id}`;
    return axios.post(apiUrl);
  },

  // Nhan vien tao giao dich (nap/rut tien cho khach)
  createTransaction: (values) => {
    const apiUrl = '/transaction/new';
    return axios.post(apiUrl, values);
  },

  // Duyet giao dich
  approveTransaction: (id) => {
    const apiUrl = `/transaction/approve/${id}`;
    return axios.post(apiUrl);
  },

  // Lay bao cao doanh thu
  getRevenueReport: (query) => {
    const apiUrl = '/transaction/revenue-report';
    return axios.get(apiUrl, { params: query });
  },

  // Cap nhat ngay ghi nhan doanh thu
  updateRecordDate: (id, recordDate) => {
    const apiUrl = `/transaction/${id}/record-date`;
    return axios.put(apiUrl, { recordDate });
  },
};
