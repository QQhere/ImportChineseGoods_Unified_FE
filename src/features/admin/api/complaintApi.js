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
};
