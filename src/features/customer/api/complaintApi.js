import axios from '@/shared/api/axiosCustomize';

export const complaintApi = {
  // Customer: Create complaint
  create: (data) => {
    const apiUrl = '/complaint/new';
    return axios.post(apiUrl, data);
  },

  // Customer: Get all complaints
  getCustomerComplaints: (page, pageSize) => {
    const apiUrl = `/complaint/customer?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },

  // Customer: Cancel complaint
  cancelComplaint: (data) => {
    const apiUrl = `/complaint/cancel/${data.id}`;
    return axios.patch(apiUrl);
  },
};
