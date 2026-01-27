import { complaintApi } from '@admin/api/complaintApi';
import { orderReturnApi } from '@admin/api/orderReturnApi';
import { warehouseApi } from '@shared/api/warehouseApi';
import statusTagMapping from '@shared/components/ui/Tag';
import { APP_RESOURCE } from '@shared/constants/AppResource';
import formatDate from '@shared/utils/formatDate';
import {
  Breadcrumb,
  Button,
  Card,
  Typography,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Spin,
  Flex,
  Row,
  Col,
  Alert,
  Image,
  Radio,
  Table,
  Empty,
  Select,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DollarOutlined,
  RollbackOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { handleApiError } from '@shared/utils/errorHandler';
import { getData, isSuccess } from '@shared/utils/responseHelper';
import { formatUnit } from '@shared/utils/formatUnit';
import { useNotification } from '@shared/hooks/useNotification';

const { Title, Text } = Typography;

const cardStyle = {
  borderRadius: 'var(--radius-lg)',
  boxShadow: 'var(--shadow-card)',
  border: 'none',
};

const cardStyles = {
  header: {
    borderBottom: '2px solid rgba(240, 147, 251, 0.2)',
    fontWeight: 'var(--font-weight-semibold)',
  },
  body: {
    padding: 'var(--spacing-lg)',
  },
};

function ComplaintDetail() {
  const navigate = useNavigate();
  const { notification } = useNotification();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [complaint, setComplaint] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [createReturnModal, setCreateReturnModal] = useState(false);
  const [completeModal, setCompleteModal] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);

  const [returnForm] = Form.useForm();
  const [completeForm] = Form.useForm();
  const [cancelForm] = Form.useForm();
  const [refundableInfo, setRefundableInfo] = useState(null);
  const [refundableLoading, setRefundableLoading] = useState(false);
  const [warehouses, setWarehouses] = useState([]);
  const [returnType, setReturnType] = useState('refund_only');

  const fetchComplaintDetail = useCallback(async () => {
    setLoading(true);
    try {
      const response = await complaintApi.getComplaintById(id);
      if (isSuccess(response)) {
        setComplaint(getData(response)?.complaint);
      } else {
        handleApiError(response, 'Không tìm thấy khiếu nại');
        navigate('/admin/complaints');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchComplaintDetail();
  }, [fetchComplaintDetail]);

  // Load warehouses for return_refund type
  useEffect(() => {
    const loadWarehouses = async () => {
      try {
        const response = await warehouseApi.getDestinationWarehouses();
        if (isSuccess(response)) {
          const data = getData(response);
          setWarehouses(data.warehouses || []);
        }
      } catch (error) {
        console.error('Error loading warehouses:', error);
      }
    };
    loadWarehouses();
  }, []);

  const handleConfirmProcess = async () => {
    setActionLoading(true);
    try {
      const response = await complaintApi.confirmProcess(id);
      if (isSuccess(response)) {
        notification.success({ message: 'Tiếp nhận xử lý khiếu nại thành công' });
        fetchComplaintDetail();
      } else {
        handleApiError(response, 'Tiếp nhận thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async (values) => {
    setActionLoading(true);
    try {
      const response = await complaintApi.completeComplaint(id, values);
      if (isSuccess(response)) {
        notification.success({ message: 'Hoàn thành khiếu nại thành công' });
        setCompleteModal(false);
        completeForm.resetFields();
        fetchComplaintDetail();
      } else {
        handleApiError(response, 'Hoàn thành thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (values) => {
    setActionLoading(true);
    try {
      const response = await complaintApi.updateComplaint(id, {
        status: 'cancelled',
        note: values.note,
      });
      if (isSuccess(response)) {
        notification.success({ message: 'Hủy khiếu nại thành công' });
        setCancelModal(false);
        cancelForm.resetFields();
        fetchComplaintDetail();
      } else {
        handleApiError(response, 'Hủy thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateReturn = async (values) => {
    setActionLoading(true);
    try {
      const data = {
        ...values,
        complaint_id: complaint.id,
      };

      // Xác định entity_type và ID
      if (complaint.order_id) {
        data.entity_type = 'order';
        data.order_id = complaint.order_id;
      } else if (complaint.consignment_id) {
        data.entity_type = 'consignment';
        data.consignment_id = complaint.consignment_id;
      }

      const response = await orderReturnApi.createOrderReturn(data);

      if (isSuccess(response)) {
        notification.success({ message: 'Tạo đơn hoàn trả thành công' });
        setCreateReturnModal(false);
        returnForm.resetFields();
        setRefundableInfo(null);
        setReturnType('refund_only');

        if (complaint.status === 'pending') {
          await complaintApi.confirmProcess(complaint.id);
        }

        const returnData = getData(response);
        if (returnData?.orderReturn?.id) {
          navigate(`/admin/returns/${returnData.orderReturn.id}`);
        } else {
          fetchComplaintDetail();
        }
      } else {
        handleApiError(response, 'Tạo đơn hoàn trả thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!complaint) {
    return <Alert type="error" message="Không tìm thấy khiếu nại" showIcon />;
  }

  const isPending = complaint.status === 'pending';
  const isProcessing = complaint.status === 'processing';
  const canProcess = isPending || isProcessing;
  // Chỉ cho phép tạo đơn hoàn tiền/hủy sau khi đã xác nhận xử lý (status = processing)
  const canCreateReturn = isProcessing;
  const canCancel = isProcessing;
  const StatusTag = statusTagMapping[complaint.status];

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/admin/overview">Trang chủ</Link> },
          { title: <Link to="/admin/complaints">Khiếu nại</Link> },
          { title: id },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Title level={3} style={{ margin: 0 }}>
          Chi tiết khiếu nại - {id}
        </Title>
      </Flex>

      <Row gutter={[24, 24]}>
        <Col span={16}>
          <Card
            loading={loading}
            title="Thông tin khiếu nại"
            style={{ ...cardStyle, marginBottom: 'var(--spacing-lg)' }}
            styles={cardStyles}
          >
            <div className="two-column">
              <Text strong>Mã khiếu nại: </Text>
              {complaint.id}
            </div>
            <div className="two-column">
              <Text strong>Loại khiếu nại: </Text>
              <Text style={{ color: '#fa8c16' }}>
                {APP_RESOURCE.complaintType[complaint.type] || complaint.type}
              </Text>
            </div>
            <div className="two-column">
              <Text strong>Đối tượng: </Text>
              {complaint.order_id ? 'Đơn đặt hàng' : 'Đơn ký gửi'}
            </div>
            <div className="two-column">
              <Text strong>Mã đơn liên kết: </Text>
              <Link
                to={
                  complaint.order_id
                    ? `/admin/orders/${complaint.order_id}`
                    : `/admin/consignments/${complaint.consignment_id}`
                }
              >
                <Text strong style={{ color: 'var(--admin-primary)' }}>
                  {complaint.order_id || complaint.consignment_id}
                </Text>
              </Link>
            </div>
            <div className="two-column">
              <Text strong>Ngày tạo: </Text>
              {formatDate(complaint.create_at)}
            </div>
            <div className="two-column">
              <Text strong>Cập nhật: </Text>
              {formatDate(complaint.update_at)}
            </div>
            <div className="two-column">
              <Text strong>Mô tả khiếu nại: </Text>
              {complaint.description || '-'}
            </div>
          </Card>

          <Card
            loading={loading}
            title="Thông tin xử lý"
            style={{ ...cardStyle, marginBottom: 'var(--spacing-lg)' }}
            styles={cardStyles}
          >
            <div className="two-column">
              <Text strong>Trạng thái: </Text>
              {StatusTag ? <StatusTag /> : complaint.status}
            </div>
            <div className="two-column">
              <Text strong>Nhân viên xử lý: </Text>
              {complaint.employee?.name || '-'}
            </div>
            <div className="two-column">
              <Text strong>Ghi chú xử lý: </Text>
              {complaint.note || '-'}
            </div>
          </Card>

          {complaint.image_url && (
            <Card
              title="Ảnh đính kèm"
              style={{ ...cardStyle, marginBottom: 'var(--spacing-lg)' }}
              styles={cardStyles}
            >
              <Image
                src={complaint.image_url}
                alt="Ảnh khiếu nại"
                style={{ maxWidth: 500, maxHeight: 400, objectFit: 'contain' }}
              />
            </Card>
          )}
        </Col>

        <Col span={8}>
          <Card
            title="Thông tin khách hàng"
            style={{ ...cardStyle, marginBottom: 'var(--spacing-lg)' }}
            styles={cardStyles}
          >
            <div className="two-column">
              <Text strong>Mã KH: </Text>
              {complaint.customer?.id || '-'}
            </div>
            <div className="two-column">
              <Text strong>Tên: </Text>
              {complaint.customer?.name || '-'}
            </div>
            <div className="two-column">
              <Text strong>SĐT: </Text>
              {complaint.customer?.phone || '-'}
            </div>
            <div className="two-column">
              <Text strong>Email: </Text>
              {complaint.customer?.email || '-'}
            </div>
          </Card>

          <Card title="Thao tác" style={cardStyle} styles={cardStyles}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {isPending && (
                <Button
                  type="primary"
                  icon={<ExclamationCircleOutlined />}
                  block
                  loading={actionLoading}
                  onClick={() => {
                    Modal.confirm({
                      title: 'Xác nhận tiếp nhận xử lý',
                      content: 'Bạn sẽ tiếp nhận và xử lý khiếu nại này?',
                      okText: 'Tiếp nhận',
                      cancelText: 'Hủy',
                      onOk: handleConfirmProcess,
                    });
                  }}
                >
                  Tiếp nhận xử lý
                </Button>
              )}

              {isProcessing && (
                <Button
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  block
                  style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                  onClick={() => setCompleteModal(true)}
                >
                  Hoàn thành khiếu nại
                </Button>
              )}

              {canCreateReturn && (
                <Button
                  type="default"
                  icon={<RollbackOutlined />}
                  block
                  style={{ color: 'var(--admin-primary)', borderColor: 'var(--admin-primary)' }}
                  onClick={async () => {
                    returnForm.resetFields();
                    returnForm.setFieldsValue({
                      type: 'refund_only',
                      reason: complaint.description,
                    });
                    setCreateReturnModal(true);

                    // Fetch refundable amount
                    setRefundableLoading(true);
                    try {
                      const entityType = complaint.order_id ? 'order' : 'consignment';
                      const entityId = complaint.order_id || complaint.consignment_id;
                      const response = await orderReturnApi.getRefundableAmount(entityType, entityId);
                      if (isSuccess(response)) {
                        const data = getData(response);
                        setRefundableInfo(data);
                        // Auto-fill với số tiền có thể hoàn
                        returnForm.setFieldsValue({
                          refund_amount: data.available_refund || 0,
                        });
                      }
                    } catch (error) {
                      console.error('Error fetching refundable amount:', error);
                    } finally {
                      setRefundableLoading(false);
                    }
                  }}
                >
                  Tạo đơn hoàn trả
                </Button>
              )}

              {canCancel && (
                <Button
                  danger
                  icon={<CloseCircleOutlined />}
                  block
                  onClick={() => setCancelModal(true)}
                >
                  Hủy khiếu nại
                </Button>
              )}

              {!canProcess && (
                <Alert
                  message={
                    complaint.status === 'completed'
                      ? 'Khiếu nại đã hoàn thành'
                      : 'Khiếu nại đã bị hủy'
                  }
                  type={complaint.status === 'completed' ? 'success' : 'warning'}
                  showIcon
                />
              )}
            </Space>
          </Card>
        </Col>
      </Row>

      <Modal
        title="Hoàn thành khiếu nại"
        open={completeModal}
        onCancel={() => setCompleteModal(false)}
        footer={null}
        className="admin-modal-confirm"
      >
        <Form form={completeForm} layout="vertical" onFinish={handleComplete}>
          <Form.Item name="note" label="Ghi chú kết quả xử lý">
            <Input.TextArea rows={3} placeholder="Nhập kết quả xử lý khiếu nại" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={actionLoading}>
                Hoàn thành
              </Button>
              <Button onClick={() => setCompleteModal(false)}>Hủy</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Hủy khiếu nại"
        open={cancelModal}
        onCancel={() => setCancelModal(false)}
        footer={null}
        className="admin-modal-confirm"
      >
        <Alert
          type="warning"
          message="Thao tác này không thể hoàn tác"
          style={{ marginBottom: 'var(--spacing-md)' }}
        />
        <Form form={cancelForm} layout="vertical" onFinish={handleCancel}>
          <Form.Item name="note" label="Lý do hủy">
            <Input.TextArea rows={3} placeholder="Nhập lý do hủy khiếu nại" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" danger htmlType="submit" loading={actionLoading}>
                Xác nhận hủy
              </Button>
              <Button onClick={() => setCancelModal(false)}>Đóng</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={
          <Space>
            <RollbackOutlined style={{ color: 'var(--admin-primary)' }} />
            <span>Tạo đơn hoàn trả</span>
          </Space>
        }
        open={createReturnModal}
        onCancel={() => {
          setCreateReturnModal(false);
          setRefundableInfo(null);
          setReturnType('refund_only');
        }}
        footer={null}
        width={600}
        className="admin-modal-confirm"
      >
        <div style={{ marginBottom: 16 }}>
          <Card size="small" style={{ backgroundColor: '#fafafa' }}>
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Text>
                <Text strong>Khiếu nại từ: </Text>
                {complaint.customer?.name} ({complaint.customer?.id})
              </Text>
              <Text>
                <Text strong>Mã đơn: </Text>
                {complaint.order_id || complaint.consignment_id}
              </Text>
              <Text>
                <Text strong>Loại khiếu nại: </Text>
                {APP_RESOURCE.complaintType[complaint.type]}
              </Text>
              <Text>
                <Text strong>Mô tả: </Text>
                {complaint.description}
              </Text>
            </Space>
          </Card>
        </div>

        <Form
          form={returnForm}
          layout="vertical"
          onFinish={handleCreateReturn}
          initialValues={{ type: 'refund_only' }}
        >
          <Form.Item
            name="type"
            label="Loại xử lý"
            rules={[{ required: true, message: 'Vui lòng chọn loại xử lý' }]}
          >
            <Radio.Group onChange={(e) => setReturnType(e.target.value)}>
              <Space direction="vertical">
                <Radio value="refund_only">
                  <Space>
                    <DollarOutlined style={{ color: '#52c41a' }} />
                    <span>Chỉ hoàn tiền (không cần trả hàng)</span>
                  </Space>
                </Radio>
                <Radio value="return_refund">
                  <Space>
                    <RollbackOutlined style={{ color: 'var(--admin-primary)' }} />
                    <span>Trả hàng + Hoàn tiền</span>
                  </Space>
                </Radio>
              </Space>
            </Radio.Group>
          </Form.Item>

          {returnType === 'return_refund' && (
            <Form.Item
              label="Kho nhận hàng trả về"
              name="warehouse_id"
              rules={[{ required: true, message: 'Vui lòng chọn kho nhận hàng' }]}
              extra="Thông tin liên hệ của kho sẽ được gán làm địa chỉ nhận hàng trả về"
            >
              <Select
                placeholder="Chọn kho nhận hàng trả về"
                options={warehouses.map((w) => ({
                  label: `${w.name} - ${w.address || 'Chưa có địa chỉ'}`,
                  value: w.id,
                }))}
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
          )}

          {refundableInfo && (
            <Alert
              type={refundableInfo.available_refund > 0 ? 'info' : 'warning'}
              message={
                <div>
                  <div>
                    Đã thanh toán:{' '}
                    <Text strong>{formatUnit.moneyVN(refundableInfo.amount_paid)}</Text>
                  </div>
                  <div>
                    Đã yêu cầu hoàn (các đơn trước):{' '}
                    <Text strong>{formatUnit.moneyVN(refundableInfo.total_requested_refund)}</Text>
                  </div>
                  <div>
                    Còn có thể hoàn:{' '}
                    <Text strong type={refundableInfo.available_refund > 0 ? 'success' : 'danger'}>
                      {formatUnit.moneyVN(refundableInfo.available_refund)}
                    </Text>
                  </div>
                </div>
              }
              style={{ marginBottom: 'var(--spacing-md)' }}
            />
          )}

          <Form.Item
            name="refund_amount"
            label={
              <span>
                Số tiền hoàn (VNĐ)
                {refundableInfo && (
                  <Text type="secondary" style={{ marginLeft: 8 }}>
                    (Tối đa: {formatUnit.moneyVN(refundableInfo.available_refund)})
                  </Text>
                )}
              </span>
            }
            rules={[
              { required: true, message: 'Vui lòng nhập số tiền hoàn' },
              { type: 'number', min: 1000, message: 'Số tiền tối thiểu là 1,000đ' },
              {
                validator: (_, value) => {
                  if (refundableInfo && value > refundableInfo.available_refund) {
                    return Promise.reject(
                      `Số tiền hoàn không thể lớn hơn số tiền có thể hoàn (${formatUnit.moneyVN(refundableInfo.available_refund)})`
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              max={refundableInfo?.available_refund}
              step={1000}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              placeholder="Nhập số tiền hoàn"
              addonAfter="VNĐ"
            />
          </Form.Item>

          <Form.Item name="reason" label="Lý do hoàn tiền">
            <Input.TextArea rows={3} placeholder="Nhập lý do hoàn tiền" />
          </Form.Item>

          <Form.Item name="staff_note" label="Ghi chú nội bộ (Admin)">
            <Input.TextArea rows={2} placeholder="Ghi chú dành cho nhân viên" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: 'var(--spacing-md)' }}>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setCreateReturnModal(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit" loading={actionLoading}>
                Tạo đơn
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default ComplaintDetail;
