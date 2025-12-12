import axios from '@/shared/api/axiosCustomize';

export const consignmentApi = {
  // Admin: Query consignments with filters
  queryConsignment: (query, page, pageSize) => {
    const apiUrl = `/consignment/query`;
    return axios.get(apiUrl, {
      params: {
        ...query,
        page: page,
        pageSize: pageSize,
      },
    });
  },

  // Admin: Get consignment by ID
  getConsignmentById: (consignment_id) => {
    const apiUrl = `/consignment/${consignment_id}`;
    return axios.get(apiUrl);
  },

  // Admin: Update consignment
  updateConsignment: (consignment_id, data) => {
    const apiUrl = `/consignment/${consignment_id}`;
    return axios.patch(apiUrl, data);
  },

  // Admin: Cancel consignment
  cancelConsignment: (consignment) => {
    const apiUrl = `/consignment/cancel/${consignment.id}`;
    return axios.patch(apiUrl);
  },

  // Admin: Confirm payment
  confirmPayment: (consignmentId, data) => {
    const apiUrl = `/consignment/${consignmentId}/confirm-payment`;
    return axios.post(apiUrl, data);
  },
};
