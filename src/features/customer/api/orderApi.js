import axios from '@/shared/api/axiosCustomize';
import { APP_RESOURCE } from '@/shared/constants/AppResource';

export const orderApi = {
  // If destination_warehouse_id is not provided, it will use customer's default_warehouse_id
  createOrder: (data) => {
    const apiUrl = '/order/new';
    const { products } = data;
    if (!products || products.length === 0) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, data);
  },

  getAllOrder: (page, pageSize) => {
    const apiUrl = `/order/customer?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },

  getOrderById: (id) => {
    const apiUrl = `/order/${id}`;
    return axios.get(apiUrl);
  },

  cancelOrder: (id) => {
    const apiUrl = `/order/customer-cancel/${id}`;
    return axios.patch(apiUrl);
  },

  // Only allowed when status is not 'ordered' yet
  updateDestinationWarehouse: (orderId, warehouseId) => {
    const apiUrl = `/order/${orderId}/destination-warehouse`;
    return axios.patch(apiUrl, { warehouse_id: warehouseId });
  },

  getPaymentHistory: (orderId) => {
    const apiUrl = `/order/${orderId}/payment-history`;
    return axios.get(apiUrl);
  },

  getRefundHistory: (orderId) => {
    const apiUrl = `/order/${orderId}/refund-history`;
    return axios.get(apiUrl);
  },

  getOrderReturns: (orderId) => {
    const apiUrl = `/order-returns?search=${orderId}`;
    return axios.get(apiUrl);
  },

  payFromBalance: (orderId, amount) => {
    const apiUrl = `/order/${orderId}/pay-from-balance`;
    return axios.post(apiUrl, { amount });
  },

  getDepositInfo: (orderId) => {
    const apiUrl = `/order/${orderId}/deposit-info`;
    return axios.get(apiUrl);
  },

  depositFromBalance: (orderId, amount) => {
    const apiUrl = `/order/${orderId}/deposit`;
    return axios.post(apiUrl, { amount });
  },
};
