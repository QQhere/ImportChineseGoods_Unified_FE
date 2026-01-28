import axios from '@/shared/api/axiosCustomize';

export const orderApi = {
  getOrderById: (id) => {
    const apiUrl = `/order/${id}`;
    return axios.get(apiUrl);
  },

  queryOrder: (query, page, pageSize) => {
    const apiUrl = `/order/query`;
    return axios.get(apiUrl, {
      params: {
        ...query,
        page,
        pageSize,
      },
    });
  },

  updateOrder: (id, data) => {
    const apiUrl = `/order/${id}`;
    return axios.patch(apiUrl, data);
  },

  assignContractCode: (id, contractCode) => {
    const apiUrl = `/order/assign-contract-code/${id}`;
    return axios.patch(apiUrl, { contract_code: contractCode });
  },

  assignBOL: (id, bolCode) => {
    const apiUrl = `/order/assign-bol/${id}`;
    return axios.patch(apiUrl, { bol_code: bolCode });
  },

  cancelOrder: (id) => {
    const apiUrl = `/order/cancel/${id}`;
    return axios.patch(apiUrl);
  },

  approveOrder: (id) => {
    const apiUrl = `/order/approve/${id}`;
    return axios.patch(apiUrl);
  },

  // Only allowed when status is not 'ordered' yet
  updateSourceWarehouse: (orderId, warehouseId) => {
    const apiUrl = `/order/${orderId}/source-warehouse`;
    return axios.patch(apiUrl, { warehouse_id: warehouseId });
  },

  confirmPayment: (orderId, data) => {
    const apiUrl = `/order/${orderId}/confirm-payment`;
    return axios.post(apiUrl, data);
  },

  updateProductOrder: (productId, data) => {
    const apiUrl = `/product/update-order/${productId}`;
    return axios.patch(apiUrl, data);
  },
};
