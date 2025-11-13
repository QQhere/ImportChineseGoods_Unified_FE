import axios from '@/shared/api/axiosCustomize';
import { APP_RESOURCE } from '@/shared/constants/AppResource';

export const orderApi = {
  // Customer: Create new order
  createOrder: (data) => {
    const apiUrl = '/order/new';
    const { note, warehouse_id, products } = data;
    if (!products || products.length === 0 || !warehouse_id) {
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
};
