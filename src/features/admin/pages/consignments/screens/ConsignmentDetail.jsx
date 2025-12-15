import { consignmentApi } from '@admin/api/consignmentApi';
import { complaintApi } from '@admin/api/complaintApi';
import statusTagMapping from '@shared/components/ui/Tag';
import formatDate from '@shared/utils/formatDate';
import { formatUnit } from '@shared/utils/formatUnit';
import {
  Breadcrumb,
  Flex,
  Tag,
  Card,
  Typography,
  Popover,
  Space,
  Alert,
  Button,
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
import { Link, useParams, useNavigate } from 'react-router-dom';
import ConsignmentManagement from '../components/ConsignmentManagement';
import Histories from '@admin/components/Histories';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { useNotification } from '@shared/hooks/useNotification';
import { usePermission } from '@shared/hooks/usePermission';
import { PERMISSIONS } from '@shared/constants/permissions';
import dayjs from 'dayjs';
const { Text, Paragraph, Title } = Typography;

function ConsignmentDetail() {
  const { consignment_id } = useParams();
  const navigate = useNavigate();
  const { notification } = useNotification();
  const { hasPermission } = usePermission();
  const [consignment, setConsignment] = useState({});
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [recordDate, setRecordDate] = useState(dayjs());
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);

  // Permission checks
  const canEditConsignment = hasPermission(PERMISSIONS.CONSIGNMENTS.EDIT);
  const canCreateReturn = hasPermission(PERMISSIONS.RETURNS.CREATE);
  const canCreateTransaction = hasPermission(PERMISSIONS.TRANSACTIONS.CREATE);

  const StatusTag = statusTagMapping[consignment?.status];
  const statusList = ['exported', 'cancelled'];

  const fetchComplaints = useCallback(async () => {
    setComplaintsLoading(true);
    try {
      const response = await complaintApi.getComplaintsByConsignmentId(consignment_id);
      if (isSuccess(response)) {
        setComplaints(getData(response)?.complaints || []);
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setComplaintsLoading(false);
    }
  }, [consignment_id]);

  useEffect(() => {
    const fetchConsignment = async () => {
      const response = await consignmentApi.getConsignmentById(consignment_id);
      if (isSuccess(response)) {
        const data = getData(response);
        setConsignment(data?.consignment || {});
        setLocked(statusList.includes(data?.consignment?.status));
      } else {
        notification.error({
          message: 'Lỗi khi lấy dữ liệu',
          description: response?.message || 'Vui lòng thử lại.',
        });
      }
      setLoading(false);
    };
    setLoading(true);
    fetchConsignment();
    fetchComplaints();
  }, [fetchComplaints]);

  const openPaymentModal = () => {
    setPaymentAmount(Number(consignment.outstanding_amount) || 0);
    setRecordDate(dayjs());
    setPaymentModalOpen(true);
  };

  const handlePayment = async () => {
    if (paymentAmount <= 0) {
      notification.error({ message: 'Số tiền thanh toán phải lớn hơn 0' });
      return;
    }
    if (paymentAmount > Number(consignment.outstanding_amount)) {
      notification.error({ message: 'Số tiền thanh toán vượt quá số tiền còn nợ' });
      return;
    }

    setPaymentLoading(true);
    const response = await consignmentApi.confirmPayment(consignment_id, {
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
            title: <Link to="/consignments">Đơn ký gửi</Link>,
          },
          {
            title: consignment_id,
          },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Title level={3} style={{ margin: 0 }}>
          Thông tin đơn ký gửi - {consignment_id}
        </Title>
        <Space>
          {Number(consignment.outstanding_amount) > 0 && (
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
          {!['cancelled'].includes(consignment.status) && (
            <Tooltip title={!canCreateReturn ? 'Bạn không có quyền tạo đơn hoàn trả' : ''}>
              <Button
                icon={canCreateReturn ? <RollbackOutlined /> : <LockOutlined />}
                onClick={() => navigate(`/admin/returns/create?consignment_id=${consignment_id}`)}
                disabled={!canCreateReturn}
              >
                Hoàn tiền
              </Button>
            </Tooltip>
          )}
        </Space>
      </Flex>

      <Modal
        title="Thanh toán đơn ký gửi"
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
              {formatUnit.moneyVN(consignment.outstanding_amount)}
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
              max={Number(consignment.outstanding_amount) || 0}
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

      {consignment.is_storage_warning && (
        <Alert
          message="Cảnh báo lưu kho quá hạn"
          description={`Đơn ký gửi đã lưu kho ${consignment.storage_days} ngày tại ${consignment.currentWarehouse?.name || 'kho'}. Vui lòng xử lý sớm!`}
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: 'var(--spacing-lg)' }}
        />
      )}

      <Flex gap="var(--spacing-lg)" wrap="wrap">
        <Card
          loading={loading}
          style={{
            flex: '1 1 calc(60% - var(--spacing-lg))',
            minWidth: '500px',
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
          <Flex gap="40px" justify="space-between">
            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Mã đơn hàng: </Text>
                {consignment.id}
              </div>
              <div className="two-column">
                <Text strong>Khách hàng: </Text>
                {consignment.customer?.name} - {consignment.customer_id}
              </div>
              <div className="two-column">
                <Text strong>Ngày tạo: </Text>
                {formatDate(consignment.create_at)}
              </div>
              <div className="two-column">
                <Text strong>Ngày cập nhật: </Text>
                {formatDate(consignment.update_at)}
              </div>
              <div className="two-column">
                <Text strong>Kho đích: </Text>
                {consignment.destinationWarehouse ? (
                  <span>
                    <EnvironmentOutlined style={{ marginRight: 4, color: '#52c41a' }} />
                    {consignment.destinationWarehouse.name} ({consignment.destinationWarehouse.code}
                    )
                  </span>
                ) : (
                  consignment.warehouse?.name || '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Kho nguồn: </Text>
                {consignment.sourceWarehouse ? (
                  <span>
                    <HomeOutlined style={{ marginRight: 4, color: '#1890ff' }} />
                    {consignment.sourceWarehouse.name} ({consignment.sourceWarehouse.code})
                  </span>
                ) : (
                  '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Vị trí hiện tại: </Text>
                {consignment.currentWarehouse ? (
                  <Tag color="orange">
                    <EnvironmentOutlined style={{ marginRight: 4 }} />
                    {consignment.currentWarehouse.name}
                  </Tag>
                ) : (
                  <Tag color="blue">Đang vận chuyển</Tag>
                )}
              </div>
              <div className="two-column">
                <Text strong>Số ngày lưu kho: </Text>
                {consignment.storage_days > 0 ? (
                  <Tag
                    color={consignment.is_storage_warning ? 'red' : 'default'}
                    icon={<ClockCircleOutlined />}
                  >
                    {consignment.storage_days} ngày
                    {consignment.is_storage_warning && (
                      <WarningOutlined style={{ marginLeft: 4 }} />
                    )}
                  </Tag>
                ) : (
                  <span>-</span>
                )}
              </div>
              <div className="two-column">
                <Text strong>Trạng thái: </Text>
                {StatusTag ? (
                  <Popover
                    content={<Histories data={consignment.histories} />}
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
                <Text strong>Mã vận đơn:</Text>
                <Paragraph copyable>{consignment.bol?.bol_code}</Paragraph>
              </div>
              <div className="two-column">
                <Text strong>Ghi chú: </Text>
                {consignment.note}
              </div>
            </div>

            <div style={{ width: '300px' }}>
              <div className="two-column">
                <Text strong>Cân nặng: </Text>
                {formatUnit.weight(consignment.weight)}
              </div>
              <div className="two-column">
                <Text strong>Phí cân nặng: </Text>
                {formatUnit.weightFee(consignment.weight_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí cân nặng gốc: </Text>
                {formatUnit.weightFee(consignment.original_weight_fee)}
              </div>
              <div className="two-column">
                <Text strong>Phí vận chuyển: </Text>
                {formatUnit.moneyVN(consignment.shipping_fee)}
              </div>
              <div className="two-column">
                <Text strong>
                  CK phí vận chuyển: ({formatUnit.percent(consignment.shipping_discount)})
                </Text>
                <Text type="danger">
                  -
                  {formatUnit.moneyVN(
                    (consignment.shipping_discount * consignment.shipping_fee) / 100
                  )}
                </Text>
              </div>
              <div className="two-column">
                <Text strong>Phí phát sinh: </Text>
                {formatUnit.moneyVN(consignment.incurred_fee)}
              </div>
              <div className="two-column">
                <Text strong>Tổng đơn: </Text>
                {formatUnit.moneyVN(consignment.total_amount)}
              </div>
              <div className="two-column">
                <Text strong>Đã thanh toán: </Text>
                <Text type="success">{formatUnit.moneyVN(consignment.amount_paid || 0)}</Text>
              </div>
              <div className="two-column">
                <Text strong>Còn nợ: </Text>
                <Text type="danger">{formatUnit.moneyVN(consignment.outstanding_amount)}</Text>
              </div>
            </div>
          </Flex>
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
          <ConsignmentManagement data={consignment} locked={locked} canEdit={canEditConsignment} />
        </Card>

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
              flex: '1 1 100%',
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
}

export default ConsignmentDetail;
