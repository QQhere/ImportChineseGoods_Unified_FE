import logo from '@assets/logo.svg';

export const APP_RESOURCE = {
  logo: logo,
  invalidMessage: {
    RM: 'Dữ liệu không hợp lệ',
  },
  complaintType: {
    incorrect_deduction: 'Trừ tiền sai',
    delayed_order_processing: 'Xử lý đơn hàng chậm',
    poor_staff_attitude: 'Thái độ nhân viên tệ',
    damaged_item: 'Sản phẩm bị hỏng',
    refund_not_received: 'Chưa nhận được hoàn tiền',
    incorrect_order_amount: 'Số lượng đơn hàng không đúng',
    wrong_item: 'Sản phẩm không đúng',
    missing_item: 'Thiếu sản phẩm',
  },
  // ═══════════════════════════════════════════════════════════════
  // ORDER RETURN
  // ═══════════════════════════════════════════════════════════════
  returnType: {
    refund_only: 'Chỉ hoàn tiền',
    return_refund: 'Trả hàng + Hoàn tiền',
  },
  returnStatus: {
    pending: 'Chờ xử lý',
    processing: 'Đang xử lý',
    completed: 'Hoàn tất',
    cancelled: 'Đã hủy',
  },
  returnReturnStatus: {
    not_required: 'Không cần trả hàng',
    pending: 'Chờ khách gửi hàng',
    shipping: 'Đang gửi trả',
    received: 'Kho đã nhận',
    inspecting: 'Đang kiểm tra',
    inspection_done: 'Đã kiểm tra',
  },
  refundStatus: {
    pending: 'Chờ hoàn tiền',
    partial_refunded: 'Hoàn một phần',
    refunded: 'Đã hoàn tiền',
    cancelled: 'Đã hủy',
  },
  inspectionStatus: {
    not_required: 'Không cần kiểm tra',
    pending: 'Chưa kiểm tra',
    accepted: 'Chấp nhận',
    partial_accepted: 'Chấp nhận một phần',
    rejected: 'Từ chối',
  },
  returnReason: {
    damaged_item: 'Hàng bị hỏng/lỗi',
    wrong_item: 'Giao sai hàng',
    missing_item: 'Thiếu hàng',
    quality_issue: 'Chất lượng không đạt',
    not_as_described: 'Không đúng mô tả',
    customer_change_mind: 'Khách đổi ý',
    shipping_damage: 'Hỏng do vận chuyển',
    other: 'Lý do khác',
  },
  shippingCarrier: {
    ghtk: 'GHTK',
    ghn: 'GHN',
    viettel_post: 'Viettel Post',
    jt_express: 'J&T Express',
    best_express: 'Best Express',
    other: 'Khác',
  },
  // ═══════════════════════════════════════════════════════════════
  // TRANSACTION
  // ═══════════════════════════════════════════════════════════════
  transactionType: {
    receipt: 'Phiếu thu',
    payment: 'Phiếu chi',
  },
  transactionCategory: {
    deposit: 'Nạp tiền',
    order_payment: 'Thanh toán đơn hàng',
    consignment_payment: 'Thanh toán ký gửi',
    anonymous_payment: 'Thanh toán hàng vô danh',
    service_fee: 'Phí dịch vụ',
    withdraw: 'Rút tiền',
    refund: 'Hoàn tiền',
    compensation: 'Đền bù',
    other: 'Khác',
  },
  transactionStatus: {
    processing: 'Đang xử lý',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
  },
  // ═══════════════════════════════════════════════════════════════
  // ORDER STATUS (với hệ thống đa kho mới)
  // ═══════════════════════════════════════════════════════════════
  orderStatus: {
    waiting_deposit: 'Chờ đặt cọc',
    deposited: 'Đã đặt cọc',
    ordering: 'Đang đặt hàng',
    ordered: 'Đã đặt hàng',
    shop_shipping: 'Shop giao hàng',
    source_warehouse_received: 'Kho TQ nhận',
    in_transit: 'Đang trung chuyển',
    destination_warehouse_received: 'Kho VN nhận',
    waiting_export: 'Chờ xuất kho',
    exported: 'Đã xuất kho',
    cancelled: 'Đã hủy',
  },
  // ═══════════════════════════════════════════════════════════════
  // ENTITY TYPE
  // ═══════════════════════════════════════════════════════════════
  entityType: {
    order: 'Đơn đặt hàng',
    consignment: 'Đơn ký gửi',
  },
};

export const COMPLAINT_OPTIONS = Object.keys(APP_RESOURCE.complaintType).map((key) => ({
  value: key,
  label: APP_RESOURCE.complaintType[key],
}));

export const RETURN_TYPE_OPTIONS = Object.keys(APP_RESOURCE.returnType).map((key) => ({
  value: key,
  label: APP_RESOURCE.returnType[key],
}));

export const RETURN_REASON_OPTIONS = Object.keys(APP_RESOURCE.returnReason).map((key) => ({
  value: key,
  label: APP_RESOURCE.returnReason[key],
}));

export const SHIPPING_CARRIER_OPTIONS = Object.keys(APP_RESOURCE.shippingCarrier).map((key) => ({
  value: key,
  label: APP_RESOURCE.shippingCarrier[key],
}));

export const TRANSACTION_TYPE_OPTIONS = Object.keys(APP_RESOURCE.transactionType).map((key) => ({
  value: key,
  label: APP_RESOURCE.transactionType[key],
}));

export const TRANSACTION_CATEGORY_OPTIONS = Object.keys(APP_RESOURCE.transactionCategory).map(
  (key) => ({
    value: key,
    label: APP_RESOURCE.transactionCategory[key],
  })
);

export const ORDER_STATUS_OPTIONS = Object.keys(APP_RESOURCE.orderStatus).map((key) => ({
  value: key,
  label: APP_RESOURCE.orderStatus[key],
}));
