import { orderReturnApi } from '@admin/api/orderReturnApi';
import { orderApi } from '@admin/api/orderApi';
import { consignmentApi } from '@admin/api/consignmentApi';
import {
  APP_RESOURCE,
  RETURN_TYPE_OPTIONS,
  RETURN_REASON_OPTIONS,
} from '@shared/constants/AppResource';
import {
  Breadcrumb,
  Button,
  Card,
  Form,
  Input,
  Select,
  InputNumber,
  Typography,
  Space,
  Divider,
  Descriptions,
  Alert,
  Spin,
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined, SearchOutlined } from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { handleApiError, handleApiSuccess, isSuccessResponse } from '@shared/utils/errorHandler';
import { getData } from '@shared/utils/responseHelper';
import { formatUnit } from '@shared/utils/formatUnit';

const { Title, Text } = Typography;
const { TextArea } = Input;

function CreateReturn() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [entityType, setEntityType] = useState('order');
  const [entityData, setEntityData] = useState(null);
  const [searchId, setSearchId] = useState('');
  const [fromUrlParam, setFromUrlParam] = useState(false);
  const [refundableInfo, setRefundableInfo] = useState(null);

  // Auto-load entity from URL params
  useEffect(() => {
    const orderId = searchParams.get('order_id');
    const consignmentId = searchParams.get('consignment_id');

    if (orderId) {
      setEntityType('order');
      setSearchId(orderId);
      setFromUrlParam(true);
      loadEntityById('order', orderId);
    } else if (consignmentId) {
      setEntityType('consignment');
      setSearchId(consignmentId);
      setFromUrlParam(true);
      loadEntityById('consignment', consignmentId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadEntityById = async (type, id) => {
    setSearching(true);
    setEntityData(null);
    setRefundableInfo(null);

    try {
      let response;
      if (type === 'order') {
        response = await orderApi.getOrderById(id);
      } else {
        response = await consignmentApi.getConsignmentById(id);
      }

      if (isSuccessResponse(response)) {
        const data = getData(response);
        const entity = type === 'order' ? data.order : data.consignment;

        if (entity) {
          setEntityData(entity);

          // Lấy thông tin số tiền có thể hoàn
          const refundableResponse = await orderReturnApi.getRefundableAmount(type, id);
          if (isSuccessResponse(refundableResponse)) {
            const refundableData = getData(refundableResponse);
            setRefundableInfo(refundableData);

            // Auto-fill form với số tiền còn có thể hoàn
            form.setFieldsValue({
              [type === 'order' ? 'order_id' : 'consignment_id']: entity.id,
              refund_amount: refundableData.available_refund || 0,
            });
          } else {
            // Fallback nếu không lấy được thông tin
            form.setFieldsValue({
              [type === 'order' ? 'order_id' : 'consignment_id']: entity.id,
              refund_amount: entity.amount_paid || 0,
            });
          }

          // For consignment, always refund_only
          if (type === 'consignment') {
            form.setFieldsValue({ type: 'refund_only' });
          }
        } else {
          handleApiError(null, 'Không tìm thấy đơn hàng');
        }
      } else {
        handleApiError(response, 'Không tìm thấy đơn hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = async () => {
    if (!searchId.trim()) return;

    setSearching(true);
    setEntityData(null);
    setRefundableInfo(null);

    try {
      let response;
      if (entityType === 'order') {
        response = await orderApi.getOrderById(searchId);
      } else {
        response = await consignmentApi.getConsignmentById(searchId);
      }

      if (isSuccessResponse(response)) {
        const data = getData(response);
        const entity = entityType === 'order' ? data.order : data.consignment;

        if (entity) {
          setEntityData(entity);

          // Lấy thông tin số tiền có thể hoàn
          const refundableResponse = await orderReturnApi.getRefundableAmount(
            entityType,
            entity.id
          );
          if (isSuccessResponse(refundableResponse)) {
            const refundableData = getData(refundableResponse);
            setRefundableInfo(refundableData);

            // Auto-fill form với số tiền còn có thể hoàn
            form.setFieldsValue({
              [entityType === 'order' ? 'order_id' : 'consignment_id']: entity.id,
              refund_amount: refundableData.available_refund || 0,
            });
          } else {
            // Fallback nếu không lấy được thông tin
            form.setFieldsValue({
              [entityType === 'order' ? 'order_id' : 'consignment_id']: entity.id,
              refund_amount: entity.amount_paid || 0,
            });
          }

          // For consignment, always refund_only
          if (entityType === 'consignment') {
            form.setFieldsValue({ type: 'refund_only' });
          }
        } else {
          handleApiError(null, 'Không tìm thấy đơn hàng');
        }
      } else {
        handleApiError(response, 'Không tìm thấy đơn hàng');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (values) => {
    if (!entityData) {
      handleApiError(null, 'Vui lòng tìm kiếm đơn hàng/ký gửi trước');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...values,
        [entityType === 'order' ? 'order_id' : 'consignment_id']: entityData.id,
      };

      // Remove the other entity type field
      if (entityType === 'order') {
        delete payload.consignment_id;
      } else {
        delete payload.order_id;
      }

      const response = await orderReturnApi.createOrderReturn(payload);

      if (isSuccessResponse(response)) {
        handleApiSuccess('Tạo đơn hoàn tiền/trả hàng thành công');
        const data = getData(response);
        navigate(`/admin/returns/${data.orderReturn?.id || ''}`);
      } else {
        handleApiError(response, 'Tạo đơn thất bại');
      }
    } catch (error) {
      handleApiError(error, 'Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  };

  const renderEntityInfo = () => {
    if (!entityData) return null;

    const customer = entityData.customer;
    const isOrder = entityType === 'order';

    return (
      <Card
        title={isOrder ? 'Thông tin đơn hàng' : 'Thông tin đơn ký gửi'}
        style={{ marginBottom: 'var(--spacing-lg)' }}
      >
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="Mã đơn">{entityData.id}</Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            {APP_RESOURCE.orderStatus[entityData.status] || entityData.status}
          </Descriptions.Item>
          <Descriptions.Item label="Khách hàng">{customer?.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="Mã KH">{customer?.id || '-'}</Descriptions.Item>
          <Descriptions.Item label="Tổng tiền">
            {formatUnit.moneyVN(entityData.total_amount)}
          </Descriptions.Item>
          <Descriptions.Item label="Đã thanh toán">
            {formatUnit.moneyVN(entityData.amount_paid)}
          </Descriptions.Item>
          {isOrder && (
            <>
              <Descriptions.Item label="Tiền hàng">
                {formatUnit.moneyVN(entityData.commodity_money * entityData.applicable_rate)}
              </Descriptions.Item>
              <Descriptions.Item label="Phí ship nội địa">
                {formatUnit.moneyVN(entityData.china_shipping_fee * entityData.applicable_rate)}
              </Descriptions.Item>
            </>
          )}
        </Descriptions>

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
            style={{ marginTop: 'var(--spacing-md)' }}
          />
        )}
        {!refundableInfo && entityData.amount_paid > 0 && (
          <Alert
            type="info"
            message={`Khách hàng đã thanh toán ${formatUnit.moneyVN(entityData.amount_paid)}. Số tiền này có thể được hoàn lại.`}
            style={{ marginTop: 'var(--spacing-md)' }}
          />
        )}
      </Card>
    );
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { title: <Link to="/admin/overview">Trang chủ</Link> },
          { title: <Link to="/admin/returns">Đơn hoàn trả</Link> },
          { title: 'Tạo mới' },
        ]}
        style={{ marginBottom: 'var(--spacing-base)' }}
      />

      <Title level={3} style={{ marginBottom: 'var(--spacing-lg)' }}>
        Tạo đơn Hoàn trả
      </Title>

      {/* Search Section - only show when not from URL param */}
      {!fromUrlParam && (
        <Card title="Tìm kiếm đơn hàng / Ký gửi" style={{ marginBottom: 'var(--spacing-lg)' }}>
          <Space size="middle" wrap>
            <Select
              value={entityType}
              onChange={(val) => {
                setEntityType(val);
                setEntityData(null);
                setRefundableInfo(null);
                setSearchId('');
                form.resetFields();
              }}
              style={{ width: 150 }}
              options={[
                { label: 'Đơn đặt hàng', value: 'order' },
                { label: 'Đơn ký gửi', value: 'consignment' },
              ]}
            />
            <Input
              placeholder={
                entityType === 'order'
                  ? 'Nhập mã đơn hàng (VD: DH00001)'
                  : 'Nhập mã ký gửi (VD: KG00001)'
              }
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              style={{ width: 300 }}
              onPressEnter={handleSearch}
            />
            <Button
              type="primary"
              icon={<SearchOutlined />}
              onClick={handleSearch}
              loading={searching}
            >
              Tìm kiếm
            </Button>
          </Space>
        </Card>
      )}

      {/* Entity Info */}
      {searching ? (
        <Card style={{ marginBottom: 'var(--spacing-lg)', textAlign: 'center' }}>
          <Spin />
        </Card>
      ) : (
        renderEntityInfo()
      )}

      {/* Form */}
      {entityData && (
        <Card title="Thông tin đơn hoàn trả">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              type: entityType === 'consignment' ? 'refund_only' : 'refund_only',
            }}
          >
            <Form.Item
              label="Loại xử lý"
              name="type"
              rules={[{ required: true, message: 'Vui lòng chọn loại xử lý' }]}
            >
              <Select
                options={
                  entityType === 'consignment'
                    ? [{ label: 'Chỉ hoàn tiền', value: 'refund_only' }]
                    : RETURN_TYPE_OPTIONS
                }
                disabled={entityType === 'consignment'}
              />
            </Form.Item>

            <Form.Item
              label={
                <span>
                  Số tiền hoàn
                  {refundableInfo && (
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      (Tối đa: {formatUnit.moneyVN(refundableInfo.available_refund)})
                    </Text>
                  )}
                </span>
              }
              name="refund_amount"
              rules={[
                { required: true, message: 'Vui lòng nhập số tiền hoàn' },
                {
                  validator: (_, value) => {
                    const maxRefund = refundableInfo?.available_refund ?? entityData.amount_paid;
                    if (value > maxRefund) {
                      return Promise.reject(
                        `Số tiền hoàn không thể lớn hơn số tiền có thể hoàn (${formatUnit.moneyVN(maxRefund)})`
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                min={0}
                max={refundableInfo?.available_refund ?? entityData.amount_paid}
                addonAfter="VNĐ"
              />
            </Form.Item>

            <Form.Item
              label="Lý do"
              name="reason"
              rules={[{ required: true, message: 'Vui lòng chọn lý do' }]}
            >
              <Select options={RETURN_REASON_OPTIONS} placeholder="Chọn lý do hoàn tiền/trả hàng" />
            </Form.Item>

            <Form.Item label="Ghi chú khách hàng" name="customer_note">
              <TextArea rows={3} placeholder="Ghi chú từ khách hàng (nếu có)" />
            </Form.Item>

            <Form.Item label="Ghi chú nhân viên" name="staff_note">
              <TextArea rows={3} placeholder="Ghi chú nội bộ" />
            </Form.Item>

            <Divider />

            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SaveOutlined />}
                  loading={loading}
                  size="large"
                >
                  Tạo đơn hoàn trả
                </Button>
                <Button onClick={() => navigate('/admin/returns')} size="large">
                  Hủy
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      )}
    </div>
  );
}

export default CreateReturn;
