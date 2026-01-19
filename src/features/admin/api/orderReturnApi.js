import axios from '@/shared/api/axiosCustomize';

export const orderReturnApi = {
  queryOrderReturns: (query, page = 1, pageSize = 20) => {
    const apiUrl = `/order-returns?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl, { params: query });
  },

  getOrderReturnStats: () => {
    const apiUrl = '/order-returns/stats';
    return axios.get(apiUrl);
  },

  getOrderReturnById: (id) => {
    const apiUrl = `/order-returns/${id}`;
    return axios.get(apiUrl);
  },

  getOrderReturnByCode: (returnCode) => {
    const apiUrl = `/order-returns/code/${returnCode}`;
    return axios.get(apiUrl);
  },

  createOrderReturn: (data) => {
    const apiUrl = '/order-returns';
    return axios.post(apiUrl, data);
  },

  updateReturnStatus: (id, data) => {
    const apiUrl = `/order-returns/${id}/return-status`;
    return axios.put(apiUrl, data);
  },

  inspectReturn: (id, data) => {
    const apiUrl = `/order-returns/${id}/inspect`;
    return axios.put(apiUrl, data);
  },

  processRefund: (id, data) => {
    const apiUrl = `/order-returns/${id}/refund`;
    return axios.put(apiUrl, data);
  },

  cancelOrderReturn: (id, data) => {
    const apiUrl = `/order-returns/${id}/cancel`;
    return axios.put(apiUrl, data);
  },

  updateOrderReturnInfo: (id, data) => {
    const apiUrl = `/order-returns/${id}/info`;
    return axios.put(apiUrl, data);
  },

  getRefundableAmount: (entityType, entityId) => {
    const apiUrl = `/order-returns/refundable-amount?entity_type=${entityType}&entity_id=${entityId}`;
    return axios.get(apiUrl);
  },
};
