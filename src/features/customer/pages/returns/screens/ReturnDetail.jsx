import { orderReturnApi } from '@customer/api/orderReturnApi';
import statusTagMapping from '@shared/components/ui/Tag';
import { APP_RESOURCE, SHIPPING_CARRIER_OPTIONS } from '@shared/constants/AppResource';
import {
  Breadcrumb,
  Button,
  Card,
  Descriptions,
  Typography,
  Space,
  Divider,
  Timeline,
  Spin,
  Row,
  Col,
  Alert,
  Steps,
  Modal,
  Form,
  Input,
  Select,
  Flex,
} from 'antd';
import { ArrowLeftOutlined, EditOutlined, SendOutlined, CheckOutlined } from '@ant-design/icons';
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { handleApiError, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { formatUnit } from '@shared/utils/formatUnit';
import { useNotification } from '@shared/hooks/useNotification';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;

function ReturnDetail() {
  const navigate = useNavigate();
  const { notification } = useNotification();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [returnData, setReturnData] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal states
  const [shippingInfoModal, setShippingInfoModal] = useState(false);
  const [shippingForm] = Form.useForm();

  const fetchReturnDetail = useCallback(async () => {
    setLoading(true);
    try {
      const response = await orderReturnApi.getOrderReturnById(id);
      if (isSuccessResponse(response)) {
        setReturnData(getData(response)?.orderReturn);
      } else {
        handleApiError(response, 'Không tìm thấy đơn hoàn tiền');
        navigate('/customer/returns');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchReturnDetail();
  }, [fetchReturnDetail]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!returnData) {
    return <Alert type="error" message="Không tìm thấy đơn hoàn trả" showIcon />;
  }

  const isRefundOnly = returnData.type === 'refund_only';
  const canUpdateShippingInfo = !isRefundOnly && returnData.return_status === 'pending';
  const canConfirmShipped =
    !isRefundOnly &&
    returnData.return_status === 'pending' &&
    returnData.shipping_carrier === 'other';

  // Handle update shipping info
  const handleUpdateShippingInfo = async (values) => {
    setActionLoading(true);
    try {
      const response = await orderReturnApi.updateShippingInfo(id, values);
      if (isSuccessResponse(response)) {
        notification.success({ message: 'Cập nhật thông tin vận chuyển thành công' });
        setShippingInfoModal(false);
        shippingForm.resetFields();
        fetchReturnDetail();
      } else {
        handleApiError(response, 'Cập nhật thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle confirm shipped (for "other" carrier - self shipping)
  const handleConfirmShipped = async () => {
    setActionLoading(true);
    try {
      const response = await orderReturnApi.confirmShipped(id);
      if (isSuccessResponse(response)) {
        notification.success({ message: 'Xác nhận gửi hàng thành công' });
        fetchReturnDetail();
      } else {
        handleApiError(response, 'Xác nhận thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setActionLoading(false);
    }
  };

  // Workflow steps for customer view
  const getWorkflowSteps = () => {
    if (isRefundOnly) {
      return [
        { title: 'Đã tạo đơn', status: 'finish' },
        {
          title: 'Đang xử lý',
          status:
            returnData.status === 'processing'
              ? 'process'
              : returnData.refund_status === 'refunded'
                ? 'finish'
                : 'wait',
        },
        { title: 'Hoàn tiền', status: returnData.refund_status === 'refunded' ? 'finish' : 'wait' },
      ];
    }
    return [
      { title: 'Đã tạo đơn', status: 'finish' },
      {
        title: 'Gửi hàng trả',
        status: ['shipping', 'received', 'inspecting', 'inspection_done'].includes(
          returnData.return_status
        )
          ? 'finish'
          : 'process',
      },
      {
        title: 'Kho nhận hàng',
        status: ['received', 'inspecting', 'inspection_done'].includes(returnData.return_status)
          ? 'finish'
          : 'wait',
      },
      { title: 'Kiểm tra', status: returnData.inspection_status !== 'pending' ? 'finish' : 'wait' },
      { title: 'Hoàn tiền', status: returnData.refund_status === 'refunded' ? 'finish' : 'wait' },
    ];
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/customer">Trang chủ</Link> },
          { title: <Link to="/customer/returns">Đơn hoàn trả</Link> },
          { title: id },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Row gutter={24}>
        <Col xs={24} lg={16}>
          {/* Header */}
          <Card style={{ marginBottom: 'var(--spacing-lg)' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space wrap>
                <Title level={3} style={{ margin: 0 }}>
                  {returnData.return_code}
                </Title>
                <Text type="secondary">{APP_RESOURCE.returnType[returnData.type]}</Text>
                {(() => {
                  const StatusTag = statusTagMapping[returnData.status];
                  return StatusTag ? <StatusTag /> : null;
                })()}
              </Space>

              {/* Workflow Steps */}
              <Steps
                size="small"
                items={getWorkflowSteps()}
                style={{ marginTop: 'var(--spacing-md)' }}
              />
            </Space>
          </Card>

          {/* Refund Info Summary */}
          <Card
            style={{
              marginBottom: 'var(--spacing-lg)',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
            }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Text style={{ color: 'rgba(255,255,255,0.8)' }}>Số tiền hoàn</Text>
                <Title level={2} style={{ color: 'white', margin: 0 }}>
                  {formatUnit.moneyVN(returnData.refund_amount)}
                </Title>
              </Col>
              <Col span={12}>
                <Text style={{ color: 'rgba(255,255,255,0.8)' }}>Đã hoàn vào tài khoản</Text>
                <Title level={2} style={{ color: '#52c41a', margin: 0 }}>
                  {formatUnit.moneyVN(returnData.refunded_amount)}
                </Title>
              </Col>
            </Row>
          </Card>

          {/* Return Info */}
          <Card title="Thông tin chi tiết" style={{ marginBottom: 'var(--spacing-lg)' }}>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="Mã đơn trả hàng">
                <Text strong style={{ color: 'var(--color-primary)' }}>
                  {returnData.id}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Loại">
                {APP_RESOURCE.returnType[returnData.type]}
              </Descriptions.Item>
              <Descriptions.Item label="Đơn hàng gốc">
                <Link
                  to={
                    returnData.entity_type === 'order'
                      ? `/customer/orders/${returnData.order_id}`
                      : `/customer/consignments/${returnData.consignment_id}`
                  }
                >
                  {returnData.order_id || returnData.consignment_id}
                </Link>
              </Descriptions.Item>
              <Descriptions.Item label="Ngày tạo">
                {dayjs(returnData.create_at).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Mã vận đơn">
                {returnData.bols && returnData.bols.length > 0 ? (
                  <Space wrap>
                    {returnData.bols.map((bol) => (
                      <Text key={bol.bol_code} copyable strong style={{ color: 'var(--color-primary)' }}>
                        {bol.bol_code}
                      </Text>
                    ))}
                  </Space>
                ) : (
                  '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Lý do">
                {APP_RESOURCE.returnReason[returnData.reason] || returnData.reason || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Ghi chú của bạn" span={2}>
                {returnData.customer_note || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Shipping Info (for return_refund type) */}
          {!isRefundOnly && (
            <>
              {/* Người gửi và Người nhận */}
              <Row gutter={[16, 16]} style={{ marginBottom: 'var(--spacing-lg)' }}>
                <Col xs={24} md={12}>
                  <Card
                    title="Người gửi (Bạn)"
                    size="small"
                    styles={{ header: { backgroundColor: '#f0f5ff' } }}
                  >
                    <Space direction="vertical" style={{ width: '100%' }} size="small">
                      <div>
                        <Text type="secondary">Họ tên: </Text>
                        <Text strong>{returnData.pickup_contact_name || '-'}</Text>
                      </div>
                      <div>
                        <Text type="secondary">Số điện thoại: </Text>
                        <Text strong>{returnData.pickup_contact_phone || '-'}</Text>
                      </div>
                      <div>
                        <Text type="secondary">Địa chỉ lấy hàng: </Text>
                        <Text>{returnData.pickup_address || '-'}</Text>
                      </div>
                    </Space>
                  </Card>
                </Col>
                <Col xs={24} md={12}>
                  <Card
                    title="Người nhận (Kho)"
                    size="small"
                    styles={{ header: { backgroundColor: '#f6ffed' } }}
                  >
                    <Space direction="vertical" style={{ width: '100%' }} size="small">
                      <div>
                        <Text type="secondary">Tên kho: </Text>
                        <Text strong>{returnData.warehouse?.name || '-'}</Text>
                      </div>
                      <div>
                        <Text type="secondary">Người phụ trách: </Text>
                        <Text strong>{returnData.warehouse?.manager_name || '-'}</Text>
                      </div>
                      <div>
                        <Text type="secondary">Số điện thoại: </Text>
                        <Text strong>{returnData.warehouse?.phone || '-'}</Text>
                      </div>
                      <div>
                        <Text type="secondary">Địa chỉ kho: </Text>
                        <Text>{returnData.warehouse?.address || '-'}</Text>
                      </div>
                    </Space>
                  </Card>
                </Col>
              </Row>

              {/* Trạng thái trả hàng */}
              <Card title="Trạng thái trả hàng" style={{ marginBottom: 'var(--spacing-lg)' }}>
                <Descriptions column={2} bordered size="small">
                  <Descriptions.Item label="Trạng thái trả hàng">
                    {(() => {
                      const StatusTag = statusTagMapping[returnData.return_status];
                      return StatusTag ? <StatusTag /> : returnData.return_status;
                    })()}
                  </Descriptions.Item>
                  <Descriptions.Item label="Đơn vị vận chuyển">
                    {APP_RESOURCE.shippingCarrier[returnData.shipping_carrier] || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="Mã vận đơn">
                    {returnData.bols && returnData.bols.length > 0 ? (
                      <Space wrap>
                        {returnData.bols.map((bol) => (
                          <Text key={bol.bol_code} copyable strong style={{ color: 'var(--color-primary)' }}>
                            {bol.bol_code}
                          </Text>
                        ))}
                      </Space>
                    ) : (
                      '-'
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Trạng thái vận đơn">
                    {returnData.bols && returnData.bols.length > 0 ? (
                      <Space wrap>
                        {returnData.bols.map((bol) => (
                          <Space key={bol.bol_code}>
                            {(() => {
                              const StatusTag = statusTagMapping[bol.status];
                              return StatusTag ? <StatusTag /> : bol.status;
                            })()}
                          </Space>
                        ))}
                      </Space>
                    ) : (
                      '-'
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Ngày kho nhận hàng">
                    {returnData.received_at
                      ? dayjs(returnData.received_at).format('DD/MM/YYYY HH:mm')
                      : '-'}
                  </Descriptions.Item>
                </Descriptions>

                {returnData.inspection_status !== 'not_required' &&
                  returnData.inspection_status !== 'pending' && (
                    <>
                      <Divider />
                      <Title level={5}>Kết quả kiểm tra</Title>
                      <Descriptions column={1} bordered size="small">
                        <Descriptions.Item label="Kết quả">
                          {(() => {
                            const StatusTag = statusTagMapping[returnData.inspection_status];
                            return StatusTag ? <StatusTag /> : returnData.inspection_status;
                          })()}
                        </Descriptions.Item>
                        {returnData.inspection_note && (
                          <Descriptions.Item label="Ghi chú">
                            {returnData.inspection_note}
                          </Descriptions.Item>
                        )}
                      </Descriptions>
                    </>
                  )}
              </Card>
            </>
          )}

          {/* Refund Status */}
          <Card title="Thông tin hoàn tiền">
            <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small">
              <Descriptions.Item label="Trạng thái">
                {(() => {
                  const StatusTag = statusTagMapping[returnData.refund_status];
                  return StatusTag ? <StatusTag /> : returnData.refund_status;
                })()}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày hoàn tiền">
                {returnData.refunded_at
                  ? dayjs(returnData.refunded_at).format('DD/MM/YYYY HH:mm')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Còn lại">
                <Text type="warning" strong>
                  {formatUnit.moneyVN(returnData.refund_amount - returnData.refunded_amount)}
                </Text>
              </Descriptions.Item>
            </Descriptions>

            {returnData.refund_status === 'refunded' && (
              <Alert
                type="success"
                message="Tiền đã được hoàn vào tài khoản của bạn"
                description={`Số tiền ${formatUnit.moneyVN(returnData.refunded_amount)} đã được cộng vào số dư tài khoản.`}
                showIcon
                style={{ marginTop: 'var(--spacing-md)' }}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          {/* Status Summary */}
          <Card title="Tóm tắt trạng thái" style={{ marginBottom: 'var(--spacing-lg)' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Flex justify="space-between">
                <Text>Trạng thái đơn:</Text>
                {(() => {
                  const StatusTag = statusTagMapping[returnData.status];
                  return StatusTag ? <StatusTag /> : returnData.status;
                })()}
              </Flex>
              <Divider style={{ margin: '8px 0' }} />
              <Flex justify="space-between">
                <Text>Hoàn tiền:</Text>
                {(() => {
                  const StatusTag = statusTagMapping[returnData.refund_status];
                  return StatusTag ? <StatusTag /> : returnData.refund_status;
                })()}
              </Flex>
              {!isRefundOnly && (
                <>
                  <Divider style={{ margin: '8px 0' }} />
                  <Flex justify="space-between">
                    <Text>Trả hàng:</Text>
                    {(() => {
                      const StatusTag = statusTagMapping[returnData.return_status];
                      return StatusTag ? <StatusTag /> : returnData.return_status;
                    })()}
                  </Flex>
                </>
              )}
            </Space>
          </Card>

          {/* Actions for return_refund */}
          {!isRefundOnly && canUpdateShippingInfo && (
            <Card title="Thông tin trả hàng" style={{ marginBottom: 'var(--spacing-lg)' }}>
              <Alert
                type="info"
                message="Bạn cần cập nhật thông tin vận chuyển để trả hàng"
                description="Vui lòng chọn phương thức vận chuyển và cung cấp thông tin liên hệ để chúng tôi có thể nhận hàng trả."
                showIcon
                style={{ marginBottom: 'var(--spacing-md)' }}
              />
              <Space wrap>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => {
                    // Lấy thông tin customer để điền mặc định nếu chưa có
                    const customer =
                      returnData.order?.customer || returnData.consignment?.customer;
                    shippingForm.setFieldsValue({
                      shipping_carrier: returnData.shipping_carrier,
                      pickup_address: returnData.pickup_address || customer?.address,
                      pickup_contact_name: returnData.pickup_contact_name || customer?.name,
                      pickup_contact_phone: returnData.pickup_contact_phone || customer?.phone,
                      customer_note: returnData.customer_note,
                    });
                    setShippingInfoModal(true);
                  }}
                >
                  Cập nhật thông tin vận chuyển
                </Button>
                {canConfirmShipped && (
                  <Button
                    icon={<CheckOutlined />}
                    onClick={() => {
                      Modal.confirm({
                        title: 'Xác nhận đã gửi hàng',
                        content: 'Bạn xác nhận đã tự gửi hàng trả về kho?',
                        onOk: handleConfirmShipped,
                      });
                    }}
                    loading={actionLoading}
                  >
                    Xác nhận đã gửi hàng
                  </Button>
                )}
              </Space>
            </Card>
          )}

          {/* Timeline */}
          <Card title="Lịch sử">
            <Timeline
              items={(returnData.histories || []).map((h, index) => ({
                color: index === 0 ? 'green' : 'gray',
                children: (
                  <>
                    <Text strong>{h.note}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {dayjs(h.action_time).format('DD/MM/YYYY HH:mm')}
                    </Text>
                  </>
                ),
              }))}
            />
          </Card>

          {/* Help */}
          <Card title="Cần hỗ trợ?" style={{ marginTop: 'var(--spacing-lg)' }}>
            <Text type="secondary">
              Nếu bạn có thắc mắc về đơn hoàn tiền này, vui lòng liên hệ bộ phận CSKH hoặc tạo khiếu
              nại mới.
            </Text>
            <br />
            <Button
              type="link"
              style={{ padding: 0, marginTop: 'var(--spacing-sm)' }}
              onClick={() => navigate('/customer/complaints/create')}
            >
              Tạo khiếu nại mới
            </Button>
          </Card>
        </Col>
      </Row>

      {/* Modal: Update Shipping Info */}
      <Modal
        title="Cập nhật thông tin vận chuyển trả hàng"
        open={shippingInfoModal}
        onCancel={() => setShippingInfoModal(false)}
        footer={null}
        width={600}
      >
        <Alert
          type="info"
          message="Chọn phương thức vận chuyển"
          description="Nếu bạn chọn đơn vị vận chuyển trung gian, hệ thống sẽ tự động tạo mã vận đơn. Nếu bạn tự gửi hàng, vui lòng xác nhận sau khi đã gửi."
          showIcon
          style={{ marginBottom: 'var(--spacing-lg)' }}
        />
        <Form form={shippingForm} layout="vertical" onFinish={handleUpdateShippingInfo}>
          <Form.Item
            name="shipping_carrier"
            label="Đơn vị vận chuyển"
            rules={[{ required: true, message: 'Vui lòng chọn đơn vị vận chuyển' }]}
          >
            <Select options={SHIPPING_CARRIER_OPTIONS} placeholder="Chọn đơn vị vận chuyển" />
          </Form.Item>
          <Form.Item
            name="pickup_address"
            label="Địa chỉ lấy hàng"
            rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
          >
            <TextArea rows={2} placeholder="Nhập địa chỉ lấy hàng" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="pickup_contact_name"
                label="Tên người liên hệ"
                rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
              >
                <Input placeholder="Nhập tên người liên hệ" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="pickup_contact_phone"
                label="Số điện thoại"
                rules={[{ required: true, message: 'Vui lòng nhập SĐT' }]}
              >
                <Input placeholder="Nhập số điện thoại" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="customer_note" label="Ghi chú">
            <TextArea rows={2} placeholder="Ghi chú thêm (nếu có)" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Flex justify="flex-end" gap="small">
              <Button onClick={() => setShippingInfoModal(false)}>Hủy</Button>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SendOutlined />}
                loading={actionLoading}
              >
                Xác nhận gửi hàng
              </Button>
            </Flex>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default ReturnDetail;
