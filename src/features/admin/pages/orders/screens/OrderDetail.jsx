import {
  Breadcrumb,
  Button,
  Card,
  Flex,
  Popover,
  Space,
  Tag,
  Typography,
  Alert,
  Modal,
  DatePicker,
  InputNumber,
  Table,
  Empty,
  Tooltip,
} from 'antd';
import {
  EnvironmentOutlined,
  HomeOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  RollbackOutlined,
  LockOutlined,
} from '@ant-design/icons';
import React, { useEffect, useState, useCallback } from 'react';
const { Text, Paragraph, Title } = Typography;

import { Link, useParams, useNavigate } from 'react-router-dom';
import { orderApi } from '@admin/api/orderApi';
import { complaintApi } from '@admin/api/complaintApi';
import { formatUnit } from '@shared/utils/formatUnit';
import Products from '../components/Products';
import Histories from '@admin/components/Histories';
import formatDate from '@shared/utils/formatDate';
import statusTagMapping from '@shared/components/ui/Tag';
import OrderManagement from '../components/OrderManagement';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';
import { usePermission } from '@shared/hooks/usePermission';
import { PERMISSIONS } from '@shared/constants/permissions';
import dayjs from 'dayjs';

const OrderDetail = () => {
  const { order_id } = useParams();
  const navigate = useNavigate();
  const { notification } = useNotification();
  const { hasPermission } = usePermission();
  const [order, setOrder] = useState({});
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [locked, setLocked] = useState(false);
  const [locked1, setLocked1] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [recordDate, setRecordDate] = useState(dayjs());
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);
  const StatusTag = statusTagMapping[order?.status];
  const statusList = ['cancelled', 'exported'];
  const statusList1 = ['waiting_deposit', 'deposited', 'ordering'];

  // Permission checks
  const canEditOrder = hasPermission(PERMISSIONS.ORDERS.EDIT);
  const canApproveOrder = hasPermission(PERMISSIONS.ORDERS.APPROVE);
  const canCreateReturn = hasPermission(PERMISSIONS.RETURNS.CREATE);
  const canCreateTransaction = hasPermission(PERMISSIONS.TRANSACTIONS.CREATE);

  const fetchComplaints = useCallback(async () => {
    setComplaintsLoading(true);
    try {
      const response = await complaintApi.getComplaintsByOrderId(order_id);
      if (isSuccess(response)) {
        setComplaints(getData(response)?.complaints || []);
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setComplaintsLoading(false);
    }
  }, [order_id]);

  useEffect(() => {
    const fetchOrder = async () => {
      const response = await orderApi.getOrderById(order_id);
      if (isSuccess(response)) {
        const data = getData(response);
        setOrder(data?.order || {});
        setProducts(data?.order?.products || []);
        setLocked(statusList.includes(data?.order?.status));
        setLocked1(!statusList1.includes(data?.order?.status));
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
      setLoading(false);
    };
    setLoading(true);
    fetchOrder();
    fetchComplaints();
  }, [order_id, fetchComplaints]);

  const openPaymentModal = () => {
    setPaymentAmount(Number(order.outstanding_amount) || 0);
    setRecordDate(dayjs());
    setPaymentModalOpen(true);
  };

  const handlePayment = async () => {
    if (paymentAmount <= 0) {
      notification.error({ message: 'Số tiền thanh toán phải lớn hơn 0' });
      return;
    }
    if (paymentAmount > Number(order.outstanding_amount)) {
      notification.error({ message: 'Số tiền thanh toán vượt quá số tiền còn nợ' });
      return;
    }

    setPaymentLoading(true);
    const response = await orderApi.confirmPayment(order_id, {
      amount: paymentAmount,
      record_date: recordDate.format('YYYY-MM-DD HH:mm:ss'),
    });
    setPaymentLoading(false);

    if (isSuccess(response)) {
      notification.success({ message: 'Thanh toán thành công' });
      setPaymentModalOpen(false);
      setTimeout(() => {
        navigate(0);
      }, 1000);
    } else {
      notification.error({
        message: 'Lỗi khi thanh toán',
        description: response?.EM || 'Vui lòng thử lại.',
      });
    }
  };

  return (
    <div>
      <Breadcrumb
        items={[
          {
            title: <Link to="/admin/overview">Trang chủ</Link>,
          },
          {
            title: <Link to="/orders">Đơn đặt hàng</Link>,
          },
          {
            title: order_id,
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Title level={3} style={{ margin: 0 }}>
          Thông tin đơn hàng - {order_id}
        </Title>
        <Space>
          {Number(order.outstanding_amount) > 0 && (
            <Tooltip title={!canCreateTransaction ? 'Bạn không có quyền thanh toán' : ''}>
              <Button
                type="primary"
                icon={canCreateTransaction ? <DollarOutlined /> : <LockOutlined />}
                onClick={openPaymentModal}
                disabled={!canCreateTransaction}
              >
                Thanh toán
              </Button>
            </Tooltip>
          )}
          {!['cancelled', 'waiting_deposit'].includes(order.status) && (
            <Tooltip title={!canCreateReturn ? 'Bạn không có quyền tạo đơn hoàn trả' : ''}>
              <Button
                icon={canCreateReturn ? <RollbackOutlined /> : <LockOutlined />}
                onClick={() => navigate(`/admin/returns/create?order_id=${order_id}`)}
                disabled={!canCreateReturn}
              >
                Hoàn tiền / Trả hàng
              </Button>
            </Tooltip>
          )}
        </Space>
      </Flex>

      <Modal
        title="Thanh toán đơn hàng"
        open={paymentModalOpen}
        onOk={handlePayment}
        onCancel={() => setPaymentModalOpen(false)}
        confirmLoading={paymentLoading}
        okText="Xác nhận thanh toán"
        cancelText="Hủy"
      >
        <Flex vertical gap="16px" style={{ padding: '16px 0' }}>
          <div>
            <Text strong>Số tiền còn nợ: </Text>
            <Text type="danger" style={{ fontSize: '18px' }}>
              {formatUnit.moneyVN(order.outstanding_amount)}
            </Text>
          </div>
          <div>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Số tiền thanh toán:
            </Text>
            <InputNumber
              value={paymentAmount}
              onChange={(value) => setPaymentAmount(value || 0)}
              min={0}
              max={Number(order.outstanding_amount) || 0}
              style={{ width: '100%' }}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              addonAfter="VNĐ"
            />
          </div>
          <div>
            <Text strong style={{ display: 'block', marginBottom: '8px' }}>
              Ngày giờ ghi nhận doanh thu:
            </Text>
            <DatePicker
              value={recordDate}
              onChange={(date) => setRecordDate(date || dayjs())}
              format="DD/MM/YYYY HH:mm:ss"
              showTime={{ defaultValue: dayjs() }}
              style={{ width: '100%' }}
              allowClear={false}
            />
          </div>
        </Flex>
      </Modal>

      {order.is_storage_warning && (
        <Alert
          message="Cảnh báo lưu kho quá hạn"
          description={`Đơn hàng đã lưu kho ${order.storage_days} ngày tại ${order.currentWarehouse?.name || 'kho'}. Vui lòng xử lý sớm!`}
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: 'var(--spacing-lg)' }}
        />
      )}

      <Flex vertical gap="var(--spacing-lg)">
        <Card
          loading={loading}
          style={{
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-card)',
            border: 'none',
          }}
          styles={{
            body: {
              padding: 'var(--spacing-lg)',
            },
          }}
        >
          <Flex justify="space-between">
            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Mã đơn hàng: </Text>
                {order.id}
              </div>
              <div className="two-column">
                <Text strong>Khách hàng: </Text>
                {order.customer?.name} - {order.customer_id}
              </div>
              <div className="two-column">
                <Text strong>Tỷ giá áp dụng: </Text>
                {formatUnit.moneyVN(order.applicable_rate)}
              </div>
              <div className="two-column">
                <Text strong>Tỷ giá gốc: </Text>
                {formatUnit.moneyVN(order.original_rate)}
              </div>
              <div className="two-column">
                <Text strong>Ngày tạo: </Text>
                {formatDate(order.create_at)}
              </div>
              <div className="two-column">
                <Text strong>Ngày cập nhật: </Text>
                {formatDate(order.update_at)}
              </div>
              <div className="two-column">
                <Text strong>Kho đích: </Text>
                {order.destinationWarehouse ? (
                  <span>
                    <EnvironmentOutlined style={{ marginRight: 4, color: '#52c41a' }} />
                    {order.destinationWarehouse.name} ({order.destinationWarehouse.code})
                  </span>
                ) : (
                  order.warehouse?.name || '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Kho nguồn: </Text>
                {order.sourceWarehouse ? (
                  <span>
                    <HomeOutlined style={{ marginRight: 4, color: '#1890ff' }} />
                    {order.sourceWarehouse.name} ({order.sourceWarehouse.code})
                  </span>
                ) : (
                  '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Vị trí hiện tại: </Text>
                {order.currentWarehouse ? (
                  <Tag color="orange">
                    <EnvironmentOutlined style={{ marginRight: 4 }} />
                    {order.currentWarehouse.name}
                  </Tag>
                ) : (
                  <Tag color="blue">Đang vận chuyển</Tag>
                )}
              </div>
              <div className="two-column">
                <Text strong>Số ngày lưu kho: </Text>
                {order.storage_days > 0 ? (
                  <Tag
                    color={order.is_storage_warning ? 'red' : 'default'}
                    icon={<ClockCircleOutlined />}
                  >
                    {order.storage_days} ngày
                    {order.is_storage_warning && <WarningOutlined style={{ marginLeft: 4 }} />}
                  </Tag>
                ) : (
                  <span>-</span>
                )}
              </div>
              <div className="two-column">
                <Text strong>Trạng thái: </Text>
                {StatusTag ? (
                  <Popover
                    content={<Histories data={order.histories} />}
                    trigger="hover"
                    placement="bottom"
                  >
                    <Space>
                      <StatusTag />
                    </Space>
                  </Popover>
                ) : (
                  <Tag color="default">Không xác định</Tag>
                )}
              </div>
              <div className="two-column">
                <Text strong>Ghi chú: </Text>
                {order.note}
              </div>
            </div>

            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Tiền hàng: </Text>({formatUnit.moneyTQ(order.commodity_money)}){' '}
                {formatUnit.moneyVN(order.commodity_money * order.applicable_rate)}
              </div>
              <div className="two-column">
                <Text strong>Phí ship nội địa: </Text>(
                {formatUnit.moneyTQ(order.china_shipping_fee)}){' '}
                {formatUnit.moneyVN(order.china_shipping_fee * order.applicable_rate)}
              </div>
              <div className="two-column">
                <Text strong>Phí mua hàng: </Text>
                {formatUnit.moneyVN(order.purchase_fee)}
              </div>
              <div className="two-column">
                <Text strong>CK phí mua hàng: ({formatUnit.percent(order.purchase_discount)})</Text>
                <Text type="danger">
                  -{formatUnit.moneyVN((order.purchase_discount * order.purchase_fee) / 100)}
                </Text>
              </div>
              <div className="two-column">
                <Text strong>Cân nặng: </Text>
                {formatUnit.weight(order.weight)}
              </div>
              <div className="two-column">
                <Text strong>Phí cân nặng: </Text>
                {formatUnit.weightFee(order.weight_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí cân nặng gốc: </Text>
                {formatUnit.weightFee(order.original_weight_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí vận chuyển: </Text>
                {formatUnit.moneyVN(order.shipping_fee)}
              </div>
              <div className="two-column">
                <Text strong>
                  CK phí vận chuyển: ({formatUnit.percent(order.shipping_discount)})
                </Text>
                <Text type="danger">
                  -{formatUnit.moneyVN((order.shipping_discount * order.shipping_fee) / 100)}
                </Text>
              </div>
            </div>
            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Số sản phẩm: </Text>
                {formatUnit.number(order?.number_of_product)}
              </div>
              <div className="two-column">
                <Text strong>Phí đóng gói: </Text>
                {formatUnit.moneyVN(order.packing_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí kiểm đếm: </Text>
                {formatUnit.moneyVN(order.counting_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí phát sinh: </Text>
                {formatUnit.moneyVN(order.incurred_fee)}
              </div>
              <div className="two-column">
                <Text strong>Tổng đơn: </Text>
                {formatUnit.moneyVN(order.total_amount)}
              </div>
              <div className="two-column">
                <Text strong>Đã thanh toán: </Text>
                <Text type="success">{formatUnit.moneyVN(order.amount_paid || 0)}</Text>
              </div>
              <div className="two-column">
                <Text strong>Còn nợ: </Text>
                <Text type="danger">{formatUnit.moneyVN(order.outstanding_amount)}</Text>
              </div>
              <div className="two-column">
                <Text strong>Mã hợp đồng: </Text>
                <Paragraph copyable>{order?.contract_code}</Paragraph>
              </div>
              <div className="two-column">
                <Text strong>Mã vận đơn:</Text>
                <Paragraph copyable>{order?.bol?.bol_code}</Paragraph>
              </div>
            </div>
          </Flex>
        </Card>
        <Flex gap="var(--spacing-lg)" wrap="wrap">
          <Card
            loading={loading}
            title="Danh sách sản phẩm"
            style={{
              flex: '1 1 calc(60% - var(--spacing-lg))',
              minWidth: '500px',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
            styles={{
              header: {
                borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
                fontWeight: 'var(--font-weight-semibold)',
              },
              body: {
                padding: 'var(--spacing-lg)',
              },
            }}
          >
            <Products
              data={products}
              applicable_rate={order.applicable_rate}
              locked={locked1}
            ></Products>
          </Card>
          <Card
            loading={loading}
            title="Quản lý đơn hàng"
            style={{
              flex: '0 0 450px',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
            styles={{
              header: {
                borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
                fontWeight: 'var(--font-weight-semibold)',
              },
              body: {
                padding: 'var(--spacing-lg)',
              },
            }}
          >
            <OrderManagement data={order} locked={locked} canEdit={canEditOrder} />
          </Card>
        </Flex>

        {/* Card lịch sử khiếu nại */}
        {complaints.length > 0 && (
          <Card
            loading={complaintsLoading}
            title={
              <Space>
                <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                <span>Lịch sử khiếu nại ({complaints.length})</span>
              </Space>
            }
            style={{
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-card)',
              border: 'none',
            }}
            styles={{
              header: {
                borderBottom: '2px solid rgba(250, 173, 20, 0.2)',
                fontWeight: 'var(--font-weight-semibold)',
              },
              body: {
                padding: 'var(--spacing-lg)',
              },
            }}
          >
            <Table
              dataSource={complaints.map((c, i) => ({ ...c, key: i + 1 }))}
              columns={[
                {
                  title: 'STT',
                  dataIndex: 'key',
                  width: 60,
                },
                {
                  title: 'Loại khiếu nại',
                  dataIndex: 'type',
                  width: 140,
                  render: (type) => {
                    const TypeTag = statusTagMapping[type];
                    return TypeTag ? <TypeTag /> : type;
                  },
                },
                {
                  title: 'Mô tả',
                  dataIndex: 'description',
                  ellipsis: true,
                },
                {
                  title: 'Trạng thái',
                  dataIndex: 'status',
                  width: 120,
                  render: (status) => {
                    const StatusTag = statusTagMapping[status];
                    return StatusTag ? <StatusTag /> : status;
                  },
                },
                {
                  title: 'Ngày tạo',
                  dataIndex: 'create_at',
                  width: 120,
                  render: (date) => formatDate(date),
                },
                {
                  title: 'Thao tác',
                  key: 'action',
                  width: 100,
                  render: (_, record) => (
                    <Button
                      type="link"
                      icon={<EyeOutlined />}
                      onClick={() => navigate(`/admin/complaints/${record.id}`)}
                    >
                      Chi tiết
                    </Button>
                  ),
                },
              ]}
              pagination={false}
              size="small"
              bordered
              locale={{
                emptyText: (
                  <Empty description="Không có khiếu nại" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ),
              }}
            />
          </Card>
        )}
      </Flex>
    </div>
  );
};

export default OrderDetail;
