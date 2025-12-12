import axios from '@/shared/api/axiosCustomize';

export const orderReturnApi = {
  // Query danh sach don hoan/tra hang
  queryOrderReturns: (query, page = 1, pageSize = 20) => {
    const apiUrl = `/order-returns?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl, { params: query });
  },

  // Lay thong ke
  getOrderReturnStats: () => {
    const apiUrl = '/order-returns/stats';
    return axios.get(apiUrl);
  },

  // Lay chi tiet theo ID
  getOrderReturnById: (id) => {
    const apiUrl = `/order-returns/${id}`;
    return axios.get(apiUrl);
  },

  // Lay chi tiet theo return_code
  getOrderReturnByCode: (returnCode) => {
    const apiUrl = `/order-returns/code/${returnCode}`;
    return axios.get(apiUrl);
  },

  // Tao don hoan/tra hang moi
  createOrderReturn: (data) => {
    const apiUrl = '/order-returns';
    return axios.post(apiUrl, data);
  },

  // Cap nhat trang thai tra hang (cho return_refund)
  updateReturnStatus: (id, data) => {
    const apiUrl = `/order-returns/${id}/return-status`;
    return axios.put(apiUrl, data);
  },

  // Kiem tra hang tra
  inspectReturn: (id, data) => {
    const apiUrl = `/order-returns/${id}/inspect`;
    return axios.put(apiUrl, data);
  },

  // Xu ly hoan tien
  processRefund: (id, data) => {
    const apiUrl = `/order-returns/${id}/refund`;
    return axios.put(apiUrl, data);
  },

  // Huy don hoan/tra hang
  cancelOrderReturn: (id, data) => {
    const apiUrl = `/order-returns/${id}/cancel`;
    return axios.put(apiUrl, data);
  },

  // Lay so tien co the hoan cho order/consignment
  getRefundableAmount: (entityType, entityId) => {
    const apiUrl = `/order-returns/refundable-amount?entity_type=${entityType}&entity_id=${entityId}`;
    return axios.get(apiUrl);
  },
};
