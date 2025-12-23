import axios from '@/shared/api/axiosCustomize';
import { APP_RESOURCE } from '@/shared/constants/AppResource';

export const orderApi = {
  // Customer: Create new order
  // destination_warehouse_id là optional, nếu không có sẽ lấy từ default_warehouse_id của customer
  createOrder: (data) => {
    const apiUrl = '/order/new';
    const { products } = data;
    if (!products || products.length === 0) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, data);
  },

  // Customer: Get all customer orders
  getAllOrder: (page, pageSize) => {
    const apiUrl = `/order/customer?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },

  // Customer: Get order by ID
  getOrderById: (id) => {
    const apiUrl = `/order/${id}`;
    return axios.get(apiUrl);
  },

  // Customer: Cancel order
  cancelOrder: (id) => {
    const apiUrl = `/order/customer-cancel/${id}`;
    return axios.patch(apiUrl);
  },

  // Customer: Update destination warehouse (chỉ khi status chưa ordered)
  updateDestinationWarehouse: (orderId, warehouseId) => {
    const apiUrl = `/order/${orderId}/destination-warehouse`;
    return axios.patch(apiUrl, { warehouse_id: warehouseId });
  },

  // Customer: Get payment history
  getPaymentHistory: (orderId) => {
    const apiUrl = `/order/${orderId}/payment-history`;
    return axios.get(apiUrl);
  },

  // Customer: Get refund history
  getRefundHistory: (orderId) => {
    const apiUrl = `/order/${orderId}/refund-history`;
    return axios.get(apiUrl);
  },

  // Customer: Get order returns by order_id
  getOrderReturns: (orderId) => {
    const apiUrl = `/order-returns?search=${orderId}`;
    return axios.get(apiUrl);
  },

  // Customer: Pay order from balance
  payFromBalance: (orderId, amount) => {
    const apiUrl = `/order/${orderId}/pay-from-balance`;
    return axios.post(apiUrl, { amount });
  },

  // Customer: Get deposit info for order
  getDepositInfo: (orderId) => {
    const apiUrl = `/order/${orderId}/deposit-info`;
    return axios.get(apiUrl);
  },

  // Customer: Deposit order from balance
  depositFromBalance: (orderId, amount) => {
    const apiUrl = `/order/${orderId}/deposit`;
    return axios.post(apiUrl, { amount });
  },
};
