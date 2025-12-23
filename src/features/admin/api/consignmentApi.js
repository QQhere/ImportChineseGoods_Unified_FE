import axios from '@/shared/api/axiosCustomize';

export const consignmentApi = {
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

  getConsignmentById: (consignment_id) => {
    const apiUrl = `/consignment/${consignment_id}`;
    return axios.get(apiUrl);
  },

  updateConsignment: (consignment_id, data) => {
    const apiUrl = `/consignment/${consignment_id}`;
    return axios.patch(apiUrl, data);
  },

  cancelConsignment: (consignment) => {
    const apiUrl = `/consignment/cancel/${consignment.id}`;
    return axios.patch(apiUrl);
  },

  confirmPayment: (consignmentId, data) => {
    const apiUrl = `/consignment/${consignmentId}/confirm-payment`;
    return axios.post(apiUrl, data);
  },
};
