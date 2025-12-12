import axios from '@/shared/api/axiosCustomize';

export const complaintApi = {
  // Admin: Query complaints with filters
  getAllComplaints: (query, page, pageSize) => {
    const apiUrl = `/complaint/query?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl, {
      params: {
        ...query,
        page,
        pageSize,
      },
    });
  },

  // Admin: Get complaint by ID
  getComplaintById: (id) => {
    const apiUrl = `/complaint/${id}`;
    return axios.get(apiUrl);
  },

  // Admin: Update complaint
  updateComplaint: (id, data) => {
    const apiUrl = `/complaint/${id}`;
    return axios.patch(apiUrl, data);
  },

  // Admin: Confirm process
  confirmProcess: (id) => {
    const apiUrl = `/complaint/confirm/${id}`;
    return axios.patch(apiUrl);
  },

  // Admin: Complete complaint
  completeComplaint: (id, data) => {
    const apiUrl = `/complaint/complete/${id}`;
    return axios.patch(apiUrl, data);
  },

  // Get complaints by order ID
  getComplaintsByOrderId: (orderId) => {
    const apiUrl = `/complaint/order/${orderId}`;
    return axios.get(apiUrl);
  },

  // Get complaints by consignment ID
  getComplaintsByConsignmentId: (consignmentId) => {
    const apiUrl = `/complaint/consignment/${consignmentId}`;
    return axios.get(apiUrl);
  },
};
