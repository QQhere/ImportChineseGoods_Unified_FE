import { complaintApi } from '@admin/api/complaintApi';
import { orderReturnApi } from '@admin/api/orderReturnApi';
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
import { handleApiError, handleApiSuccess, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';

const { Title, Text } = Typography;

// Card style chung giống OrderDetail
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
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [complaint, setComplaint] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal states
  const [createReturnModal, setCreateReturnModal] = useState(false);
  const [completeModal, setCompleteModal] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);

  const [returnForm] = Form.useForm();
  const [completeForm] = Form.useForm();
  const [cancelForm] = Form.useForm();

  const fetchComplaintDetail = useCallback(async () => {
    setLoading(true);
    try {
      const response = await complaintApi.getComplaintById(id);
      if (isSuccessResponse(response)) {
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

  // Xác nhận tiếp nhận xử lý
  const handleConfirmProcess = async () => {
    setActionLoading(true);
    try {
      const response = await complaintApi.confirmProcess(id);
      if (isSuccessResponse(response)) {
        handleApiSuccess('Tiếp nhận xử lý khiếu nại thành công');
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

  // Hoàn thành khiếu nại
  const handleComplete = async (values) => {
    setActionLoading(true);
    try {
      const response = await complaintApi.completeComplaint(id, values);
      if (isSuccessResponse(response)) {
        handleApiSuccess('Hoàn thành khiếu nại thành công');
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

  // Hủy khiếu nại
  const handleCancel = async (values) => {
    setActionLoading(true);
    try {
      const response = await complaintApi.updateComplaint(id, {
        status: 'cancelled',
        note: values.note,
      });
      if (isSuccessResponse(response)) {
        handleApiSuccess('Hủy khiếu nại thành công');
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

  // Tạo đơn hoàn tiền/trả hàng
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

      if (isSuccessResponse(response)) {
        handleApiSuccess('Tạo đơn hoàn tiền/trả hàng thành công');
        setCreateReturnModal(false);
        returnForm.resetFields();

        // Đánh dấu khiếu nại là đang xử lý nếu chưa
        if (complaint.status === 'pending') {
          await complaintApi.confirmProcess(complaint.id);
        }

        // Chuyển đến trang chi tiết đơn hoàn tiền
        const returnData = getData(response);
        if (returnData?.orderReturn?.id) {
          navigate(`/admin/returns/${returnData.orderReturn.id}`);
        } else {
          fetchComplaintDetail();
        }
      } else {
        handleApiError(response, 'Tạo đơn hoàn tiền/trả hàng thất bại');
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
  const canCreateReturn = isPending || isProcessing;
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
          {/* Thông tin khiếu nại */}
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

          {/* Thông tin xử lý */}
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

          {/* Ảnh khiếu nại */}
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
          {/* Thông tin khách hàng */}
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

          {/* Thao tác */}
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
                  style={{ color: '#1890ff', borderColor: '#1890ff' }}
                  onClick={() => {
                    returnForm.resetFields();
                    returnForm.setFieldsValue({
                      type: 'refund_only',
                      reason: complaint.description,
                    });
                    setCreateReturnModal(true);
                  }}
                >
                  Tạo đơn hoàn tiền/trả hàng
                </Button>
              )}

              {canProcess && (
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

      {/* Modal: Complete */}
      <Modal
        title="Hoàn thành khiếu nại"
        open={completeModal}
        onCancel={() => setCompleteModal(false)}
        footer={null}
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

      {/* Modal: Cancel */}
      <Modal
        title="Hủy khiếu nại"
        open={cancelModal}
        onCancel={() => setCancelModal(false)}
        footer={null}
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

      {/* Modal: Create Return */}
      <Modal
        title={
          <Space>
            <RollbackOutlined style={{ color: '#52c41a' }} />
            <span>Tạo đơn hoàn tiền / Trả hàng</span>
          </Space>
        }
        open={createReturnModal}
        onCancel={() => setCreateReturnModal(false)}
        footer={null}
        width={600}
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
            <Radio.Group>
              <Space direction="vertical">
                <Radio value="refund_only">
                  <Space>
                    <DollarOutlined style={{ color: '#52c41a' }} />
                    <span>Chỉ hoàn tiền (không cần trả hàng)</span>
                  </Space>
                </Radio>
                <Radio value="return_refund">
                  <Space>
                    <RollbackOutlined style={{ color: '#1890ff' }} />
                    <span>Trả hàng + Hoàn tiền</span>
                  </Space>
                </Radio>
              </Space>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            name="refund_amount"
            label="Số tiền hoàn (VNĐ)"
            rules={[
              { required: true, message: 'Vui lòng nhập số tiền hoàn' },
              { type: 'number', min: 1000, message: 'Số tiền tối thiểu là 1,000đ' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={1000}
              step={1000}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              placeholder="Nhập số tiền hoàn"
            />
          </Form.Item>

          <Form.Item name="reason" label="Lý do hoàn tiền">
            <Input.TextArea rows={3} placeholder="Nhập lý do hoàn tiền" />
          </Form.Item>

          <Form.Item name="staff_note" label="Ghi chú nội bộ (Admin)">
            <Input.TextArea rows={2} placeholder="Ghi chú dành cho nhân viên" />
          </Form.Item>

          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => setCreateReturnModal(false)}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={actionLoading}>
              Tạo đơn
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}

export default ComplaintDetail;
