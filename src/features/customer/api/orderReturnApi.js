import axios from '@/shared/api/axiosCustomize';

export const orderReturnApi = {
  // Customer: Lấy danh sách đơn hoàn/trả hàng của mình
  getMyReturns: (page = 1, pageSize = 20) => {
    const apiUrl = `/order-returns/customer?page=${page}&pageSize=${pageSize}`;
    return axios.get(apiUrl);
  },

  // Lấy chi tiết theo ID
  getOrderReturnById: (id) => {
    const apiUrl = `/order-returns/${id}`;
    return axios.get(apiUrl);
  },

  // Lấy chi tiết theo return_code
  getOrderReturnByCode: (returnCode) => {
    const apiUrl = `/order-returns/code/${returnCode}`;
    return axios.get(apiUrl);
  },

  // Customer: Cập nhật thông tin vận chuyển trả hàng
  updateShippingInfo: (id, data) => {
    const apiUrl = `/order-returns/${id}/shipping-info`;
    return axios.put(apiUrl, data);
  },

  // Customer: Xác nhận đã gửi hàng
  confirmShipped: (id) => {
    const apiUrl = `/order-returns/${id}/confirm-shipped`;
    return axios.put(apiUrl);
  },
};
