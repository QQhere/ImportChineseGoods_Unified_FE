import axios from '@/shared/api/axiosCustomize';

export const complaintApi = {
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

  getComplaintById: (id) => {
    const apiUrl = `/complaint/${id}`;
    return axios.get(apiUrl);
  },

  updateComplaint: (id, data) => {
    const apiUrl = `/complaint/${id}`;
    return axios.patch(apiUrl, data);
  },

  confirmProcess: (id) => {
    const apiUrl = `/complaint/confirm/${id}`;
    return axios.patch(apiUrl);
  },

  completeComplaint: (id, data) => {
    const apiUrl = `/complaint/complete/${id}`;
    return axios.patch(apiUrl, data);
  },

  getComplaintsByOrderId: (orderId) => {
    const apiUrl = `/complaint/order/${orderId}`;
    return axios.get(apiUrl);
  },

  getComplaintsByConsignmentId: (consignmentId) => {
    const apiUrl = `/complaint/consignment/${consignmentId}`;
    return axios.get(apiUrl);
  },
};
