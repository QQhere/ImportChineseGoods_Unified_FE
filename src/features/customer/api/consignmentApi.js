import axios from '@/shared/api/axiosCustomize';
import { APP_RESOURCE } from '@/shared/constants/AppResource';

export const consignmentApi = {
  // Customer: Create consignment
  createConsignment: (data) => {
    const apiUrl = '/consignment/new';
    const { bol_code, destination_warehouse_id } = data;
    if (!bol_code) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, { bol_code, destination_warehouse_id });
  },

  // Customer: Get all consignments
  getAllConsignment: (page, pageSize) => {
    const apiUrl = `/consignment/customer?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },

  // Customer: Get consignment by ID
  getConsignmentById: (consignment_id) => {
    const apiUrl = `/consignment/${consignment_id}`;
    return axios.get(apiUrl);
  },

  // Customer: Delete consignment
  deleteConsignment: (consignment) => {
    const apiUrl = `/consignment/${consignment.id}`;
    return axios.delete(apiUrl);
  },

  // Customer: Get payment history
  getPaymentHistory: (consignmentId) => {
    const apiUrl = `/consignment/${consignmentId}/payment-history`;
    return axios.get(apiUrl);
  },

  // Customer: Get order returns by consignment_id
  getOrderReturns: (consignmentId) => {
    const apiUrl = `/order-returns?search=${consignmentId}`;
    return axios.get(apiUrl);
  },
};
