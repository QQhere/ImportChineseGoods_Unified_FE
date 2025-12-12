import axios from '@/shared/api/axiosCustomize';

export const orderApi = {
  // Get order by ID (shared)
  getOrderById: (id) => {
    const apiUrl = `/order/${id}`;
    return axios.get(apiUrl);
  },

  // Admin: Query orders with filters
  queryOrder: (query, page, pageSize) => {
    const apiUrl = `/order/query?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl, {
      params: {
        ...query,
        page: page,
        pageSize: pageSize,
      },
    });
  },

  // Admin: Update order
  updateOrder: (id, data) => {
    const apiUrl = `/order/${id}`;
    return axios.patch(apiUrl, data);
  },

  // Admin: Assign contract code
  assignContractCode: (id, contractCode) => {
    const apiUrl = `/order/assign-contract-code/${id}`;
    return axios.patch(apiUrl, { contract_code: contractCode });
  },

  // Admin: Assign BOL
  assignBOL: (id, bolCode) => {
    const apiUrl = `/order/assign-bol/${id}`;
    return axios.patch(apiUrl, { bol_code: bolCode });
  },

  // Admin: Cancel order
  cancelOrder: (id) => {
    const apiUrl = `/order/cancel/${id}`;
    return axios.patch(apiUrl);
  },

  // Admin: Approve order
  approveOrder: (id) => {
    const apiUrl = `/order/approve/${id}`;
    return axios.patch(apiUrl);
  },

  // Admin: Update source warehouse (chỉ khi status chưa ordered)
  updateSourceWarehouse: (orderId, warehouseId) => {
    const apiUrl = `/order/${orderId}/source-warehouse`;
    return axios.patch(apiUrl, { warehouse_id: warehouseId });
  },

  // Admin: Confirm payment
  confirmPayment: (orderId, data) => {
    const apiUrl = `/order/${orderId}/confirm-payment`;
    return axios.post(apiUrl, data);
  },
};
