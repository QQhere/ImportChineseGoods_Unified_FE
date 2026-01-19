import { orderReturnApi } from '@admin/api/orderReturnApi';
import statusTagMapping from '@shared/components/ui/Tag';
import { APP_RESOURCE, SHIPPING_CARRIER_OPTIONS, RETURN_REASON_OPTIONS } from '@shared/constants/AppResource';
import formatDate from '@shared/utils/formatDate';
import {
  Breadcrumb,
  Button,
  Card,
  Typography,
  Space,
  Timeline,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Spin,
  Flex,
  Alert,
  Steps,
  Upload,
  Image,
} from 'antd';
import {
  CloseCircleOutlined,
  DollarOutlined,
  EditOutlined,
  InboxOutlined,
  SearchOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { handleApiError, handleApiSuccess, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { formatUnit } from '@shared/utils/formatUnit';
import dayjs from 'dayjs';
import uploadImageToCloudinary from '@shared/utils/uploadImage';

const { Title, Text } = Typography;
const { TextArea } = Input;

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

function ReturnDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [returnData, setReturnData] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal states
  const [returnStatusModal, setReturnStatusModal] = useState(false);
  const [inspectModal, setInspectModal] = useState(false);
  const [refundModal, setRefundModal] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const [editInfoModal, setEditInfoModal] = useState(false);

  const [returnStatusForm] = Form.useForm();
  const [inspectForm] = Form.useForm();
  const [refundForm] = Form.useForm();
  const [cancelForm] = Form.useForm();
  const [editInfoForm] = Form.useForm();
  const [inspectFileList, setInspectFileList] = useState([]);
  const [uploadLoading, setUploadLoading] = useState(false);

  const fetchReturnDetail = useCallback(async () => {
    setLoading(true);
    try {
      const response = await orderReturnApi.getOrderReturnById(id);
      if (isSuccessResponse(response)) {
        setReturnData(getData(response)?.orderReturn);
      } else {
        handleApiError(response, 'Không tìm thấy đơn hoàn tiền');
        navigate('/admin/returns');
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

  const handleUpdateReturnStatus = async (values) => {
    setActionLoading(true);
    try {
      const response = await orderReturnApi.updateReturnStatus(id, values);
      if (isSuccessResponse(response)) {
        handleApiSuccess('Cập nhật trạng thái trả hàng thành công');
        setReturnStatusModal(false);
        returnStatusForm.resetFields();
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

  const handleInspect = async (values) => {
    setActionLoading(true);
    try {
      // Upload images if any
      let inspection_images = [];
      if (inspectFileList.length > 0) {
        setUploadLoading(true);
        try {
          const uploadPromises = inspectFileList.map((file) =>
            uploadImageToCloudinary(file.originFileObj || file)
          );
          const uploadResults = await Promise.all(uploadPromises);
          inspection_images = uploadResults.map((result) => result.url);
        } catch (uploadError) {
          handleApiError(uploadError, 'Lỗi khi upload ảnh');
          setActionLoading(false);
          setUploadLoading(false);
          return;
        }
        setUploadLoading(false);
      }

      const response = await orderReturnApi.inspectReturn(id, {
        ...values,
        inspection_images,
      });
      if (isSuccessResponse(response)) {
        handleApiSuccess('Kiểm tra hàng thành công');
        setInspectModal(false);
        inspectForm.resetFields();
        setInspectFileList([]);
        fetchReturnDetail();
      } else {
        handleApiError(response, 'Kiểm tra thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefund = async (values) => {
    setActionLoading(true);
    try {
      const response = await orderReturnApi.processRefund(id, values);
      if (isSuccessResponse(response)) {
        handleApiSuccess('Hoàn tiền thành công');
        setRefundModal(false);
        refundForm.resetFields();
        fetchReturnDetail();
      } else {
        handleApiError(response, 'Hoàn tiền thất bại');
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
      const response = await orderReturnApi.cancelOrderReturn(id, values);
      if (isSuccessResponse(response)) {
        handleApiSuccess('Hủy đơn thành công');
        setCancelModal(false);
        cancelForm.resetFields();
        fetchReturnDetail();
      } else {
        handleApiError(response, 'Hủy đơn thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditInfo = async (values) => {
    setActionLoading(true);
    try {
      const response = await orderReturnApi.updateOrderReturnInfo(id, values);
      if (isSuccessResponse(response)) {
        handleApiSuccess('Cập nhật thông tin thành công');
        setEditInfoModal(false);
        editInfoForm.resetFields();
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

  const openEditInfoModal = () => {
    editInfoForm.setFieldsValue({
      pickup_address: returnData.pickup_address,
      pickup_contact_name: returnData.pickup_contact_name,
      pickup_contact_phone: returnData.pickup_contact_phone,
      reason: returnData.reason,
      staff_note: returnData.staff_note,
      customer_note: returnData.customer_note,
    });
    setEditInfoModal(true);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!returnData) {
    return <Alert type="error" message="Không tìm thấy đơn hoàn tiền/trả hàng" showIcon />;
  }

  const customer = returnData.order?.customer || returnData.consignment?.customer;
  const isRefundOnly = returnData.type === 'refund_only';
  const canUpdateReturnStatus =
    !isRefundOnly && returnData.status !== 'completed' && returnData.status !== 'cancelled';
  const canInspect =
    !isRefundOnly &&
    returnData.return_status === 'received' &&
    returnData.inspection_status === 'pending';
  const canRefund =
    returnData.status !== 'completed' &&
    returnData.status !== 'cancelled' &&
    returnData.refund_status !== 'refunded';
  const canCancel = returnData.status === 'pending' || returnData.status === 'processing';
  const canEditInfo = returnData.status !== 'completed' && returnData.status !== 'cancelled';
  const StatusTag = statusTagMapping[returnData.status];

  // Workflow steps
  const getWorkflowSteps = () => {
    if (isRefundOnly) {
      return [
        { title: 'Tạo đơn', status: 'finish' },
        {
          title: 'Duyệt hoàn tiền',
          status: returnData.refund_status === 'refunded' ? 'finish' : 'process',
        },
        { title: 'Hoàn tất', status: returnData.status === 'completed' ? 'finish' : 'wait' },
      ];
    }
    return [
      { title: 'Tạo đơn', status: 'finish' },
      {
        title: 'Gửi hàng trả',
        status:
          returnData.return_status === 'not_required' || returnData.return_status === 'pending'
            ? 'process'
            : 'finish',
      },
      {
        title: 'Nhận hàng',
        status: ['received', 'inspecting', 'inspection_done'].includes(returnData.return_status)
          ? 'finish'
          : 'wait',
      },
      {
        title: 'Kiểm tra',
        status:
          returnData.inspection_status !== 'pending' &&
          returnData.inspection_status !== 'not_required'
            ? 'finish'
            : 'wait',
      },
      { title: 'Hoàn tiền', status: returnData.refund_status === 'refunded' ? 'finish' : 'wait' },
      { title: 'Hoàn tất', status: returnData.status === 'completed' ? 'finish' : 'wait' },
    ];
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/admin/overview">Trang chủ</Link> },
          { title: <Link to="/admin/returns">Đơn hoàn trả</Link> },
          { title: id },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Flex justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Title level={3} style={{ margin: 0 }}>
          Chi tiết đơn hoàn trả - {id}
        </Title>
        {canRefund && (
          <Button
            type="primary"
            icon={<DollarOutlined />}
            style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
            onClick={() => {
              refundForm.setFieldsValue({
                refund_amount: returnData.refund_amount - returnData.refunded_amount,
              });
              setRefundModal(true);
            }}
          >
            Hoàn tiền
          </Button>
        )}
      </Flex>

      <Flex vertical gap="var(--spacing-lg)">
        {/* Workflow Steps */}
        <Card loading={loading} style={cardStyle} styles={cardStyles}>
          <Steps size="small" items={getWorkflowSteps()} />
        </Card>

        {/* Card thông tin chính */}
        <Card loading={loading} style={cardStyle} styles={cardStyles}>
          <Flex justify="space-between">
            <div style={{ width: '320px' }}>
              <div className="two-column">
                <Text strong>Mã đơn: </Text>
                {id}
              </div>
              <div className="two-column">
                <Text strong>Loại: </Text>
                {APP_RESOURCE.returnType[returnData.type]}
              </div>
              <div className="two-column">
                <Text strong>Đối tượng: </Text>
                {returnData.entity_type === 'order' ? 'Đơn đặt hàng' : 'Đơn ký gửi'}
              </div>
              <div className="two-column">
                <Text strong>Mã liên kết: </Text>
                <Link
                  to={
                    returnData.entity_type === 'order'
                      ? `/admin/orders/${returnData.order_id}`
                      : `/admin/consignments/${returnData.consignment_id}`
                  }
                >
                  <Text strong style={{ color: 'var(--admin-primary)' }}>
                    {returnData.order_id || returnData.consignment_id}
                  </Text>
                </Link>
              </div>
              <div className="two-column">
                <Text strong>Khiếu nại: </Text>
                {returnData.complaint_id ? (
                  <Link to={`/admin/complaints/${returnData.complaint_id}`}>
                    <Text style={{ color: 'var(--admin-primary)' }}>
                      #{returnData.complaint_id}
                      {returnData.complaint?.type && (
                        <Text type="secondary" style={{ marginLeft: 4 }}>
                          ({APP_RESOURCE.complaintType[returnData.complaint.type]})
                        </Text>
                      )}
                    </Text>
                  </Link>
                ) : (
                  '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Trạng thái: </Text>
                {StatusTag ? <StatusTag /> : returnData.status}
              </div>
            </div>

            <div style={{ width: '320px' }}>
              <div className="two-column">
                <Text strong>Khách hàng: </Text>
                {customer?.name} - {customer?.id}
              </div>
              <div className="two-column">
                <Text strong>SĐT: </Text>
                {customer?.phone || '-'}
              </div>
              <div className="two-column">
                <Text strong>Email: </Text>
                {customer?.email || '-'}
              </div>
              <div className="two-column">
                <Text strong>Ngày tạo: </Text>
                {formatDate(returnData.create_at)}
              </div>
              <div className="two-column">
                <Text strong>Cập nhật: </Text>
                {formatDate(returnData.update_at)}
              </div>
              <div className="two-column">
                <Text strong>Người tạo: </Text>
                {returnData.creator?.name || '-'}
              </div>
            </div>

            <div style={{ width: '320px' }}>
              <div className="two-column">
                <Text strong>Số tiền hoàn: </Text>
                <Text strong style={{ color: 'var(--admin-primary)', fontSize: 16 }}>
                  {formatUnit.moneyVN(returnData.refund_amount)}
                </Text>
              </div>
              <div className="two-column">
                <Text strong>Đã hoàn: </Text>
                <Text type="success">{formatUnit.moneyVN(returnData.refunded_amount)}</Text>
              </div>
              <div className="two-column">
                <Text strong>Còn lại: </Text>
                <Text type="warning">
                  {formatUnit.moneyVN(returnData.refund_amount - returnData.refunded_amount)}
                </Text>
              </div>
              <div className="two-column">
                <Text strong>Lý do: </Text>
                {APP_RESOURCE.returnReason?.[returnData.reason] || returnData.reason || '-'}
              </div>
              <div className="two-column">
                <Text strong>Ghi chú KH: </Text>
                {returnData.customer_note || '-'}
              </div>
              <div className="two-column">
                <Text strong>Ghi chú NV: </Text>
                {returnData.staff_note || '-'}
              </div>
            </div>
          </Flex>

          {/* Nội dung khiếu nại */}
          {returnData.complaint?.description && (
            <div
              style={{ marginTop: 16, padding: 12, backgroundColor: '#fafafa', borderRadius: 8 }}
            >
              <Text strong>Nội dung khiếu nại: </Text>
              <Text>{returnData.complaint.description}</Text>
            </div>
          )}
        </Card>

        {/* Return Status (for return_refund type) */}
        {!isRefundOnly && (
          <Flex gap="var(--spacing-lg)" wrap="wrap">
            <Card
              title="Trạng thái trả hàng"
              style={{
                ...cardStyle,
                flex: '1 1 calc(50% - var(--spacing-lg))',
                minWidth: '400px',
              }}
              styles={{
                header: {
                  borderBottom: '2px solid rgba(24, 144, 255, 0.2)',
                  fontWeight: 'var(--font-weight-semibold)',
                },
                body: { padding: 'var(--spacing-lg)' },
              }}
            >
              <div className="two-column">
                <Text strong>Trạng thái trả hàng: </Text>
                {(() => {
                  const Tag = statusTagMapping[returnData.return_status];
                  return Tag ? <Tag /> : returnData.return_status;
                })()}
              </div>
              <div className="two-column">
                <Text strong>Đơn vị vận chuyển: </Text>
                {APP_RESOURCE.shippingCarrier?.[returnData.shipping_carrier] || '-'}
              </div>
              <div className="two-column">
                <Text strong>Mã vận đơn: </Text>
                {returnData.bols && returnData.bols.length > 0 ? (
                  <Space wrap>
                    {returnData.bols.map((bol) => (
                      <Text key={bol.bol_code} copyable strong style={{ color: 'var(--admin-primary)' }}>
                        {bol.bol_code}
                      </Text>
                    ))}
                  </Space>
                ) : (
                  '-'
                )}
              </div>
              <div className="two-column">
                <Text strong>Địa chỉ lấy hàng: </Text>
                {returnData.pickup_address || '-'}
              </div>
              <div className="two-column">
                <Text strong>Người liên hệ: </Text>
                {returnData.pickup_contact_name || '-'}
              </div>
              <div className="two-column">
                <Text strong>SĐT: </Text>
                {returnData.pickup_contact_phone || '-'}
              </div>
              <div className="two-column">
                <Text strong>Ngày nhận hàng: </Text>
                {returnData.received_at
                  ? dayjs(returnData.received_at).format('DD/MM/YYYY HH:mm')
                  : '-'}
              </div>
              <div className="two-column">
                <Text strong>Kho nhận: </Text>
                {returnData.warehouse?.name || '-'}
              </div>
            </Card>

            <Card
              title="Kết quả kiểm tra"
              style={{
                ...cardStyle,
                flex: '1 1 calc(50% - var(--spacing-lg))',
                minWidth: '400px',
              }}
              styles={{
                header: {
                  borderBottom: '2px solid rgba(250, 173, 20, 0.2)',
                  fontWeight: 'var(--font-weight-semibold)',
                },
                body: { padding: 'var(--spacing-lg)' },
              }}
            >
              <div className="two-column">
                <Text strong>Trạng thái kiểm tra: </Text>
                {(() => {
                  const Tag = statusTagMapping[returnData.inspection_status];
                  return Tag ? <Tag /> : returnData.inspection_status;
                })()}
              </div>
              <div className="two-column">
                <Text strong>Ngày kiểm tra: </Text>
                {returnData.inspected_at
                  ? dayjs(returnData.inspected_at).format('DD/MM/YYYY HH:mm')
                  : '-'}
              </div>
              <div className="two-column">
                <Text strong>Người kiểm tra: </Text>
                {returnData.inspector?.name || '-'}
              </div>
              <div className="two-column">
                <Text strong>Ghi chú kiểm tra: </Text>
                {returnData.inspection_note || '-'}
              </div>
              {returnData.inspection_images && returnData.inspection_images.length > 0 && (
                <div style={{ marginTop: 'var(--spacing-md)' }}>
                  <Text strong style={{ display: 'block', marginBottom: 'var(--spacing-sm)' }}>
                    Ảnh kiểm tra:
                  </Text>
                  <Image.PreviewGroup>
                    <Space wrap>
                      {returnData.inspection_images.map((url, index) => (
                        <Image
                          key={index}
                          src={url}
                          width={80}
                          height={80}
                          style={{ objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                        />
                      ))}
                    </Space>
                  </Image.PreviewGroup>
                </div>
              )}
            </Card>
          </Flex>
        )}

        {/* Refund Info + Actions + Timeline */}
        <Flex gap="var(--spacing-lg)" wrap="wrap">
          {/* Thông tin hoàn tiền */}
          <Card
            title="Thông tin hoàn tiền"
            style={{
              ...cardStyle,
              flex: '1 1 calc(40% - var(--spacing-lg))',
              minWidth: '350px',
            }}
            styles={{
              header: {
                borderBottom: '2px solid rgba(82, 196, 26, 0.2)',
                fontWeight: 'var(--font-weight-semibold)',
              },
              body: { padding: 'var(--spacing-lg)' },
            }}
          >
            <div className="two-column">
              <Text strong>Trạng thái hoàn tiền: </Text>
              {(() => {
                const Tag = statusTagMapping[returnData.refund_status];
                return Tag ? <Tag /> : returnData.refund_status;
              })()}
            </div>
            <div className="two-column">
              <Text strong>Ngày hoàn tiền: </Text>
              {returnData.refunded_at
                ? dayjs(returnData.refunded_at).format('DD/MM/YYYY HH:mm')
                : '-'}
            </div>
            <div className="two-column">
              <Text strong>Người hoàn tiền: </Text>
              {returnData.refunder?.name || '-'}
            </div>
            <div
              className="two-column"
              style={{ marginTop: 16, paddingTop: 16, borderTop: '1px dashed #d9d9d9' }}
            >
              <Text strong>Tổng cần hoàn: </Text>
              <Text strong style={{ fontSize: 16 }}>
                {formatUnit.moneyVN(returnData.refund_amount)}
              </Text>
            </div>
            <div className="two-column">
              <Text strong>Đã hoàn: </Text>
              <Text type="success" style={{ fontSize: 16 }}>
                {formatUnit.moneyVN(returnData.refunded_amount)}
              </Text>
            </div>
            <div className="two-column">
              <Text strong>Còn lại: </Text>
              <Text type="warning" style={{ fontSize: 16 }}>
                {formatUnit.moneyVN(returnData.refund_amount - returnData.refunded_amount)}
              </Text>
            </div>
          </Card>

          {/* Thao tác */}
          <Card title="Thao tác" style={{ ...cardStyle, flex: '0 0 300px' }} styles={cardStyles}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {canEditInfo && (
                <Button icon={<EditOutlined />} block onClick={openEditInfoModal}>
                  Sửa thông tin đơn
                </Button>
              )}

              {canUpdateReturnStatus && (
                <Button
                  type="primary"
                  icon={<InboxOutlined />}
                  block
                  onClick={() => setReturnStatusModal(true)}
                >
                  Cập nhật trạng thái trả hàng
                </Button>
              )}

              {canInspect && (
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  block
                  onClick={() => {
                    inspectForm.resetFields();
                    setInspectFileList([]);
                    setInspectModal(true);
                  }}
                >
                  Kiểm tra hàng trả
                </Button>
              )}

              {canRefund && (
                <Button
                  type="primary"
                  icon={<DollarOutlined />}
                  block
                  style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                  onClick={() => {
                    refundForm.setFieldsValue({
                      refund_amount: returnData.refund_amount - returnData.refunded_amount,
                    });
                    setRefundModal(true);
                  }}
                >
                  Hoàn tiền
                </Button>
              )}

              {canCancel && (
                <Button
                  danger
                  icon={<CloseCircleOutlined />}
                  block
                  onClick={() => setCancelModal(true)}
                >
                  Hủy đơn
                </Button>
              )}

              {!canEditInfo && !canUpdateReturnStatus && !canInspect && !canRefund && !canCancel && (
                <Alert
                  message={returnData.status === 'completed' ? 'Đơn đã hoàn tất' : 'Đơn đã bị hủy'}
                  type={returnData.status === 'completed' ? 'success' : 'warning'}
                  showIcon
                />
              )}
            </Space>
          </Card>

          {/* Timeline */}
          <Card
            title="Lịch sử"
            style={{
              ...cardStyle,
              flex: '1 1 calc(30% - var(--spacing-lg))',
              minWidth: '300px',
            }}
            styles={cardStyles}
          >
            <Timeline
              items={(returnData.histories || []).map((h) => ({
                children: (
                  <>
                    <Text strong>{h.note}</Text>
                    <br />
                    <Text type="secondary">{dayjs(h.action_time).format('DD/MM/YYYY HH:mm')}</Text>
                    {h.employee_name && (
                      <>
                        <br />
                        <Text type="secondary">bởi {h.employee_name}</Text>
                      </>
                    )}
                  </>
                ),
              }))}
            />
          </Card>
        </Flex>
      </Flex>

      {/* Modal: Update Return Status */}
      <Modal
        title="Cập nhật trạng thái trả hàng"
        open={returnStatusModal}
        onCancel={() => setReturnStatusModal(false)}
        footer={null}
      >
        <Form form={returnStatusForm} layout="vertical" onFinish={handleUpdateReturnStatus}>
          <Form.Item
            name="return_status"
            label="Trạng thái mới"
            rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
          >
            <Select
              options={[
                { label: 'Đang gửi trả', value: 'shipping' },
                { label: 'Kho đã nhận', value: 'received' },
                { label: 'Đang kiểm tra', value: 'inspecting' },
              ]}
            />
          </Form.Item>
          <Form.Item name="shipping_carrier" label="Đơn vị vận chuyển">
            <Select options={SHIPPING_CARRIER_OPTIONS} allowClear />
          </Form.Item>
          <Form.Item name="pickup_address" label="Địa chỉ lấy hàng">
            <TextArea rows={2} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={actionLoading}>
                Cập nhật
              </Button>
              <Button onClick={() => setReturnStatusModal(false)}>Hủy</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal: Inspect */}
      <Modal
        title="Kiểm tra hàng trả"
        open={inspectModal}
        onCancel={() => setInspectModal(false)}
        footer={null}
        width={600}
      >
        <Alert
          type="info"
          message="Chỉ xác nhận kết quả kiểm tra. Số tiền hoàn sẽ được điều chỉnh ở bước hoàn tiền."
          style={{ marginBottom: 'var(--spacing-md)' }}
        />
        <Form form={inspectForm} layout="vertical" onFinish={handleInspect}>
          <Form.Item
            name="inspection_status"
            label="Kết quả kiểm tra"
            rules={[{ required: true, message: 'Vui lòng chọn kết quả' }]}
          >
            <Select
              options={[
                { label: 'Chấp nhận toàn bộ - Hàng đúng yêu cầu', value: 'accepted' },
                { label: 'Chấp nhận một phần - Đúng một phần yêu cầu', value: 'partial_accepted' },
                { label: 'Từ chối - Hoàn toàn sai yêu cầu', value: 'rejected' },
              ]}
            />
          </Form.Item>
          <Form.Item name="inspection_note" label="Ghi chú kiểm tra">
            <TextArea rows={3} placeholder="Mô tả chi tiết kết quả kiểm tra..." />
          </Form.Item>
          <Form.Item label="Hình ảnh kiểm tra">
            <Upload
              listType="picture-card"
              fileList={inspectFileList}
              onChange={({ fileList }) => setInspectFileList(fileList)}
              beforeUpload={() => false}
              maxCount={5}
              multiple
            >
              {inspectFileList.length >= 5 ? null : (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>Upload</div>
                </div>
              )}
            </Upload>
            <Text type="secondary" style={{ fontSize: 'var(--font-size-xs)' }}>
              Tối đa 5 ảnh minh họa kết quả kiểm tra
            </Text>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={actionLoading || uploadLoading}>
                {uploadLoading ? 'Đang upload ảnh...' : 'Xác nhận kiểm tra'}
              </Button>
              <Button onClick={() => setInspectModal(false)}>Hủy</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal: Refund */}
      <Modal
        title="Hoàn tiền cho khách hàng"
        open={refundModal}
        onCancel={() => setRefundModal(false)}
        footer={null}
        width={500}
      >
        <Alert
          type="info"
          message={`Số tiền sẽ được cộng vào balance của khách hàng ${customer?.id}`}
          style={{ marginBottom: 'var(--spacing-md)' }}
        />

        {/* Hiển thị thông tin hiện tại */}
        <div style={{ marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm)', backgroundColor: '#fafafa', borderRadius: 'var(--radius-sm)' }}>
          <Flex justify="space-between" style={{ marginBottom: 4 }}>
            <Text>Tổng số tiền hoàn (hiện tại):</Text>
            <Text strong>{formatUnit.moneyVN(returnData.refund_amount)}</Text>
          </Flex>
          <Flex justify="space-between" style={{ marginBottom: 4 }}>
            <Text>Đã hoàn:</Text>
            <Text type="success">{formatUnit.moneyVN(returnData.refunded_amount)}</Text>
          </Flex>
          <Flex justify="space-between">
            <Text>Còn lại cần hoàn:</Text>
            <Text type="warning">{formatUnit.moneyVN(returnData.refund_amount - returnData.refunded_amount)}</Text>
          </Flex>
        </div>

        <Form form={refundForm} layout="vertical" onFinish={handleRefund}>
          <Form.Item
            name="adjusted_refund_amount"
            label="Điều chỉnh tổng số tiền hoàn"
            tooltip="Thay đổi tổng số tiền cần hoàn cho đơn này (nếu cần điều chỉnh)"
          >
            <InputNumber
              style={{ width: '100%' }}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              min={returnData.refunded_amount}
              placeholder={`Hiện tại: ${formatUnit.moneyVN(returnData.refund_amount)}`}
              addonAfter="VNĐ"
            />
          </Form.Item>
          <Form.Item
            name="refund_amount"
            label="Số tiền hoàn lần này"
            rules={[{ required: true, message: 'Vui lòng nhập số tiền' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              min={0}
              addonAfter="VNĐ"
            />
          </Form.Item>
          <Form.Item name="staff_note" label="Ghi chú">
            <TextArea rows={2} placeholder="Ghi chú về việc hoàn tiền..." />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={actionLoading}>
                Xác nhận hoàn tiền
              </Button>
              <Button onClick={() => setRefundModal(false)}>Hủy</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal: Cancel */}
      <Modal
        title="Hủy đơn hoàn tiền/trả hàng"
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
          <Form.Item name="staff_note" label="Lý do hủy">
            <TextArea rows={3} placeholder="Nhập lý do hủy đơn" />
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

      {/* Modal: Edit Info */}
      <Modal
        title="Sửa thông tin đơn hoàn trả"
        open={editInfoModal}
        onCancel={() => setEditInfoModal(false)}
        footer={null}
        width={600}
      >
        <Form form={editInfoForm} layout="vertical" onFinish={handleEditInfo}>
          {!isRefundOnly && (
            <>
              <Form.Item name="pickup_address" label="Địa chỉ lấy hàng">
                <TextArea rows={2} placeholder="Nhập địa chỉ lấy hàng" />
              </Form.Item>
              <Flex gap="var(--spacing-md)">
                <Form.Item
                  name="pickup_contact_name"
                  label="Người liên hệ"
                  style={{ flex: 1 }}
                >
                  <Input placeholder="Tên người liên hệ" />
                </Form.Item>
                <Form.Item
                  name="pickup_contact_phone"
                  label="SĐT liên hệ"
                  style={{ flex: 1 }}
                >
                  <Input placeholder="Số điện thoại" />
                </Form.Item>
              </Flex>
            </>
          )}
          <Form.Item name="reason" label="Lý do hoàn trả">
            <Select options={RETURN_REASON_OPTIONS} allowClear placeholder="Chọn lý do" />
          </Form.Item>
          <Form.Item name="customer_note" label="Ghi chú cho khách hàng">
            <TextArea rows={2} placeholder="Nhập ghi chú cho khách hàng" />
          </Form.Item>
          <Form.Item name="staff_note" label="Ghi chú nhân viên">
            <TextArea rows={2} placeholder="Nhập ghi chú nội bộ" />
          </Form.Item>
          <Form.Item>
            <Flex justify="end" gap="var(--spacing-sm)">
              <Button onClick={() => setEditInfoModal(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit" loading={actionLoading}>
                Cập nhật
              </Button>
            </Flex>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default ReturnDetail;
