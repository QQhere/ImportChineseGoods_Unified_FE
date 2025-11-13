import axios from '@/shared/api/axiosCustomize';
import { APP_RESOURCE } from '@/shared/constants/AppResource';

export const consignmentApi = {
  // Customer: Create consignment
  createConsignment: (data) => {
    const apiUrl = '/consignment/new';
    const { note, warehouse_id, bol_code } = data;
    if (!bol_code || !warehouse_id) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, data);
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
};
