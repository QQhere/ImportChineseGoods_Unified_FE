import axios from '@/shared/api/axiosCustomize';

export const complaintApi = {
  create: (data) => {
    const apiUrl = '/complaint/new';
    return axios.post(apiUrl, data);
  },

  getCustomerComplaints: (page, pageSize) => {
    const apiUrl = `/complaint/customer?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },

  cancelComplaint: (data) => {
    const apiUrl = `/complaint/cancel/${data.id}`;
    return axios.patch(apiUrl);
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
