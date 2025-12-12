import React from 'react';
import { Tag } from 'antd';

// ═══════════════════════════════════════════════════════════════
// ORDER STATUS
// ═══════════════════════════════════════════════════════════════
const WaitingDeposit = () => <Tag color="processing">Chờ đặt cọc</Tag>;
const Deposited = () => <Tag color="success">Đã đặt cọc</Tag>;
const Ordering = () => <Tag color="warning">Đang đặt hàng</Tag>;
const Ordered = () => <Tag color="geekblue">Đã đặt hàng</Tag>;
const ShopShipping = () => <Tag color="magenta">Shop xưởng giao</Tag>;
const SourceWarehouseReceived = () => <Tag color="orange">Kho TQ nhận</Tag>;
const InTransit = () => <Tag color="lime">Đang trung chuyển</Tag>;
const DestinationWarehouseReceived = () => <Tag color="blue">Kho VN nhận</Tag>;
const WaitingExport = () => <Tag color="purple">Chờ xuất kho</Tag>;
const Exported = () => <Tag color="cyan">Đã xuất kho</Tag>;

// ═══════════════════════════════════════════════════════════════
// GENERAL STATUS
// ═══════════════════════════════════════════════════════════════
const Pending = () => <Tag color="warning">Chờ xử lý</Tag>;
const Processing = () => <Tag color="processing">Đang xử lý</Tag>;
const Completed = () => <Tag color="success">Thành công</Tag>;
const Cancelled = () => <Tag color="error">Đã hủy</Tag>;

// ═══════════════════════════════════════════════════════════════
// ORDER RETURN STATUS
// ═══════════════════════════════════════════════════════════════
const ReturnPending = () => <Tag color="warning">Chờ trả hàng</Tag>;
const ReturnShipping = () => <Tag color="processing">Đang gửi trả</Tag>;
const ReturnReceived = () => <Tag color="blue">Đã nhận hàng trả</Tag>;
const ReturnInspecting = () => <Tag color="orange">Đang kiểm tra</Tag>;
const ReturnInspectionDone = () => <Tag color="geekblue">Đã kiểm tra</Tag>;
const ReturnNotRequired = () => <Tag color="default">Không cần trả</Tag>;

// ═══════════════════════════════════════════════════════════════
// REFUND STATUS
// ═══════════════════════════════════════════════════════════════
const RefundPending = () => <Tag color="warning">Chờ hoàn tiền</Tag>;
const RefundPartial = () => <Tag color="orange">Hoàn một phần</Tag>;
const Refunded = () => <Tag color="success">Đã hoàn tiền</Tag>;

// ═══════════════════════════════════════════════════════════════
// INSPECTION STATUS
// ═══════════════════════════════════════════════════════════════
const InspectionPending = () => <Tag color="warning">Chưa kiểm tra</Tag>;
const InspectionAccepted = () => <Tag color="success">Chấp nhận</Tag>;
const InspectionPartialAccepted = () => <Tag color="orange">Chấp nhận một phần</Tag>;
const InspectionRejected = () => <Tag color="error">Từ chối</Tag>;
const InspectionNotRequired = () => <Tag color="default">Không cần kiểm tra</Tag>;

// ═══════════════════════════════════════════════════════════════
// ORDER RETURN TYPE
// ═══════════════════════════════════════════════════════════════
const RefundOnly = () => <Tag color="gold">Chỉ hoàn tiền</Tag>;
const ReturnRefund = () => <Tag color="volcano">Trả hàng + Hoàn tiền</Tag>;

// ═══════════════════════════════════════════════════════════════
// PAYMENT STATUS
// ═══════════════════════════════════════════════════════════════
const Unpaid = () => <Tag color="error">Chưa thanh toán</Tag>;
const PartialPaid = () => <Tag color="warning">Thanh toán một phần</Tag>;
const Paid = () => <Tag color="success">Đã thanh toán</Tag>;

// ═══════════════════════════════════════════════════════════════
// TRANSACTION TYPE
// ═══════════════════════════════════════════════════════════════
const Receipt = () => <Tag color="green">Phiếu thu</Tag>;
const Payment = () => <Tag color="red">Phiếu chi</Tag>;

// ═══════════════════════════════════════════════════════════════
// TRANSACTION CATEGORY
// ═══════════════════════════════════════════════════════════════
const Deposit = () => <Tag color="green">Nạp tiền</Tag>;
const OrderPayment = () => <Tag color="blue">Thanh toán đơn</Tag>;
const ConsignmentPayment = () => <Tag color="cyan">Thanh toán ký gửi</Tag>;
const AnonymousPayment = () => <Tag color="purple">TT hàng vô danh</Tag>;
const ServiceFee = () => <Tag color="geekblue">Phí dịch vụ</Tag>;
const Withdraw = () => <Tag color="orange">Rút tiền</Tag>;
const Refund = () => <Tag color="lime">Hoàn tiền</Tag>;
const Compensation = () => <Tag color="magenta">Đền bù</Tag>;
const OtherCategory = () => <Tag color="default">Khác</Tag>;

const statusTagMapping = {
  // Order status
  waiting_deposit: WaitingDeposit,
  deposited: Deposited,
  ordering: Ordering,
  ordered: Ordered,
  shop_shipping: ShopShipping,
  source_warehouse_received: SourceWarehouseReceived,
  in_transit: InTransit,
  destination_warehouse_received: DestinationWarehouseReceived,
  waiting_export: WaitingExport,
  exported: Exported,

  // General status
  pending: Pending,
  processing: Processing,
  completed: Completed,
  cancelled: Cancelled,

  // Return status
  return_pending: ReturnPending,
  shipping: ReturnShipping,
  received: ReturnReceived,
  inspecting: ReturnInspecting,
  inspection_done: ReturnInspectionDone,
  not_required: ReturnNotRequired,

  // Refund status
  refund_pending: RefundPending,
  partial_refunded: RefundPartial,
  refunded: Refunded,

  // Inspection status
  inspection_pending: InspectionPending,
  accepted: InspectionAccepted,
  partial_accepted: InspectionPartialAccepted,
  rejected: InspectionRejected,
  inspection_not_required: InspectionNotRequired,

  // Order return type
  refund_only: RefundOnly,
  return_refund: ReturnRefund,

  // Payment status
  unpaid: Unpaid,
  partial_paid: PartialPaid,
  paid: Paid,

  // Transaction type
  receipt: Receipt,
  payment: Payment,

  // Transaction category
  deposit: Deposit,
  order_payment: OrderPayment,
  consignment_payment: ConsignmentPayment,
  anonymous_payment: AnonymousPayment,
  service_fee: ServiceFee,
  withdraw: Withdraw,
  refund: Refund,
  compensation: Compensation,
  other: OtherCategory,
};

export default statusTagMapping;
