import { orderApi } from '@admin/api/orderApi';
import {
  Button,
  Flex,
  Form,
  Input,
  InputNumber,
  Select,
  Card,
  Typography,
  Tag,
  Divider,
  Space,
  Spin,
  Alert,
  Tooltip,
} from 'antd';
import {
  HomeOutlined,
  CheckOutlined,
  EditOutlined,
  CloseOutlined,
  LockOutlined,
} from '@ant-design/icons';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWarehouse } from '@admin/contexts/WarehouseContext';
import { useNotification } from '@shared/hooks/useNotification';

const { Text } = Typography;

export default function OrderManagement({ data, locked, canEdit = true }) {
  // Combined lock: either status-based lock or permission-based lock
  const isLocked = locked || !canEdit;
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [warehouseLoading, setWarehouseLoading] = useState(false);
  const [isEditingWarehouse, setIsEditingWarehouse] = useState(false);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(null);
  const { chinaWarehouses, loading: warehouseContextLoading } = useWarehouse();
  const contractCode = Form.useWatch('contract_code', form);
  const actualPayment = Form.useWatch('actual_payment_amount', form);
  const chinaFee = Form.useWatch('china_shipping_fee', form);

  const [showAdditionalFields, setShowAdditionalFields] = useState(false);

  // Các trạng thái để xác định khả năng chỉnh sửa
  const statusList = ['waiting_deposit', 'deposited', 'ordering'];
  const isOrdered = !statusList.includes(data.status);
  const isDeposited = data.status !== 'waiting_deposit';
  const canUpdateWarehouse = statusList.includes(data.status);

  // Đơn đã xuất kho hoặc đã hủy - không thể chỉnh sửa gì
  const isFinalStatus = ['cancelled', 'exported'].includes(data.status);
  // Đơn đang vận chuyển hoặc đã về kho VN - chỉ có thể sửa một số trường
  const isInTransit = ['shop_shipping', 'source_warehouse_received', 'in_transit', 'destination_warehouse_received', 'waiting_export'].includes(data.status);
  // Có thể sửa chiết khấu và phí khi chưa xuất kho
  const canEditFees = !isFinalStatus;
  // Có thể sửa mã hợp đồng khi đã đặt cọc và chưa có mã hoặc chưa đặt hàng
  const canEditContractCode = isDeposited && !isOrdered;
  // Có thể sửa mã vận đơn khi đã đặt hàng và chưa xuất kho
  const canEditBOL = isOrdered && !isFinalStatus;

  useEffect(() => {
    setShowAdditionalFields(!!contractCode);
  }, [contractCode]);

  const setFormValues = () => {
    if (data) {
      form.setFieldsValue({
        purchase_discount: parseFloat(data.purchase_discount) || 0,
        shipping_discount: parseFloat(data.shipping_discount) || 0,
        packing_fee: parseInt(data.packing_fee) || 0,
        counting_fee: parseInt(data.counting_fee) || 0,
        weight: parseFloat(data.weight) || 0,
        incurred_fee: parseInt(data.incurred_fee) || 0,
        contract_code: data.contract_code || '',
        commodity_money: parseFloat(data.commodity_money) || 0,
        china_shipping_fee: parseFloat(data.china_shipping_fee) || 0,
        actual_payment_amount:
          parseFloat(data.actual_payment_amount) ||
          parseFloat(data.commodity_money) + parseFloat(data.china_shipping_fee),
        negotiable_money: parseFloat(data.negotiable_money) || 0,
        bol_code: data.bol?.bol_code || '',
        note: data.note || '',
      });
    }
  };

  useEffect(() => {
    form.setFieldsValue({
      negotiable_money: chinaFee + data.commodity_money - actualPayment,
    });
  }, [chinaFee, actualPayment]);

  useEffect(() => {
    form.setFieldsValue({
      actual_payment_amount: data.commodity_money + chinaFee,
    });
  }, [chinaFee]);

  useEffect(() => {
    setFormValues();
  }, [data, form]);

  const handleReset = () => {
    setFormValues();
  };

  const handleStartEditWarehouse = () => {
    setSelectedWarehouseId(data.source_warehouse_id);
    setIsEditingWarehouse(true);
  };

  const handleCancelEditWarehouse = () => {
    setSelectedWarehouseId(null);
    setIsEditingWarehouse(false);
  };

  const handleUpdateSourceWarehouse = async () => {
    if (!selectedWarehouseId || selectedWarehouseId === data.source_warehouse_id) {
      setIsEditingWarehouse(false);
      return;
    }

    setWarehouseLoading(true);
    try {
      const res = await orderApi.updateSourceWarehouse(data.id, selectedWarehouseId);
      if (res.status === 200) {
        notification.success({
          message: 'Cập nhật kho nguồn thành công',
        });
        setTimeout(() => {
          navigate(0);
        }, 1000);
      } else {
        notification.error({
          message: 'Lỗi khi cập nhật kho nguồn',
          description: res?.EM || 'Vui lòng thử lại.',
        });
      }
    } catch (error) {
      notification.error({
        message: 'Lỗi kết nối',
        description: 'Không thể kết nối đến server.',
      });
    } finally {
      setWarehouseLoading(false);
      setIsEditingWarehouse(false);
    }
  };

  const getCurrentWarehouseInfo = () => {
    if (!data.source_warehouse_id) return null;
    return chinaWarehouses.find((w) => w.id === data.source_warehouse_id);
  };

  const handleUpdate = async (values) => {
    setLoading(true);
    if (values.contract_code && values?.contract_code !== data.contract_code) {
      const res = await orderApi.assignContractCode(data.id, values.contract_code);
      if (res.status !== 200) {
        notification.error({
          message: 'Lỗi khi gán mã hợp đồng',
          description: res?.message || 'Vui lòng thử lại.',
        });
        setLoading(false);
        return;
      }
    }

    if (values.bol_code && values.bol_code !== data.bol?.bol_code) {
      const res = await orderApi.assignBOL(data.id, values.bol_code);
      if (res.status !== 200) {
        notification.error({
          message: 'Lỗi khi gán mã vận đơn',
          description: res?.message || 'Vui lòng thử lại.',
        });
        setLoading(false);
        return;
      }
    }

    const res = await orderApi.updateOrder(data.id, {
      purchase_discount: values.purchase_discount,
      shipping_discount: values.shipping_discount,
      packing_fee: values.packing_fee,
      counting_fee: values.counting_fee,
      weight: values.weight,
      incurred_fee: values.incurred_fee,
      china_shipping_fee: values.china_shipping_fee,
      actual_payment_amount: values.actual_payment_amount,
      negotiable_money: values.negotiable_money,
      note: values.note,
    });
    if (res.status !== 200) {
      notification.error({
        message: 'Lỗi khi cập nhật đơn hàng',
        description: res?.message || 'Vui lòng thử lại.',
      });
      setLoading(false);
      return;
    }

    notification.success({
      message: 'Cập nhật thành công',
      description: 'Dữ liệu đơn hàng đã được cập nhật.',
    });
    setTimeout(() => {
      navigate(0); // Reload trang
    }, 1000);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      style={{ width: '100%' }}
      onFinish={handleUpdate}
      disabled={isLocked}
    >
      {isFinalStatus && (
        <Alert
          message={data.status === 'cancelled' ? 'Đơn hàng đã bị hủy' : 'Đơn hàng đã xuất kho'}
          description="Không thể chỉnh sửa thông tin đơn hàng ở trạng thái này"
          type={data.status === 'cancelled' ? 'error' : 'success'}
          showIcon
          icon={<LockOutlined />}
          style={{ marginBottom: 'var(--spacing-md)' }}
        />
      )}
      {!canEdit && !locked && !isFinalStatus && (
        <Alert
          message="Bạn không có quyền chỉnh sửa đơn hàng"
          type="warning"
          showIcon
          icon={<LockOutlined />}
          style={{ marginBottom: 'var(--spacing-md)' }}
        />
      )}
      {canUpdateWarehouse && (
        <>
          <Card
            size="small"
            style={{
              marginBottom: 'var(--spacing-md)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid #fa8c16',
              background: 'linear-gradient(135deg, #fff7e6 0%, #fff 100%)',
            }}
          >
            <Flex
              justify="space-between"
              align="center"
              style={{ marginBottom: 'var(--spacing-sm)' }}
            >
              <Space>
                <HomeOutlined style={{ color: '#fa8c16', fontSize: 16 }} />
                <Text strong style={{ color: '#d46b08' }}>
                  Kho nguồn (Trung Quốc)
                </Text>
              </Space>
              {!isEditingWarehouse && !isLocked && (
                <Button
                  type="link"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={handleStartEditWarehouse}
                  style={{ color: '#fa8c16', padding: 0 }}
                >
                  Đổi kho
                </Button>
              )}
            </Flex>

            <Spin spinning={warehouseLoading || warehouseContextLoading}>
              {isEditingWarehouse ? (
                <Flex vertical gap="var(--spacing-sm)">
                  <Select
                    placeholder="Chọn kho nguồn mới"
                    value={selectedWarehouseId}
                    onChange={setSelectedWarehouseId}
                    options={chinaWarehouses.map((w) => ({
                      value: w.id,
                      label: `${w.code} - ${w.name}`,
                    }))}
                    style={{ width: '100%' }}
                  />
                  <Flex gap="var(--spacing-xs)" justify="flex-end">
                    <Button
                      size="small"
                      icon={<CloseOutlined />}
                      onClick={handleCancelEditWarehouse}
                    >
                      Hủy
                    </Button>
                    <Button
                      type="primary"
                      size="small"
                      icon={<CheckOutlined />}
                      onClick={handleUpdateSourceWarehouse}
                      style={{ background: '#fa8c16', borderColor: '#fa8c16' }}
                    >
                      Lưu
                    </Button>
                  </Flex>
                </Flex>
              ) : (
                <Flex align="center" gap="var(--spacing-sm)">
                  {getCurrentWarehouseInfo() ? (
                    <Tag
                      color="orange"
                      style={{
                        padding: '4px 12px',
                        fontSize: 14,
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <HomeOutlined style={{ marginRight: 6 }} />
                      {getCurrentWarehouseInfo().code} - {getCurrentWarehouseInfo().name}
                    </Tag>
                  ) : (
                    <Text type="secondary" italic>
                      Chưa chọn kho nguồn
                    </Text>
                  )}
                </Flex>
              )}
            </Spin>
          </Card>
          <Divider style={{ margin: 'var(--spacing-md) 0' }} />
        </>
      )}

      <Form.Item
        label="Cân nặng (kg)"
        name="weight"
        rules={[
          {
            required: true,
            message: 'Hãy nhập cân nặng!',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <InputNumber style={{ width: '100%' }} min={0} />
      </Form.Item>
      <Form.Item
        label="CK phí mua hàng (%)"
        name="purchase_discount"
        rules={[
          {
            required: true,
            message: 'Hãy nhập CK phí mua hàng!',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <InputNumber style={{ width: '100%' }} min={0} max={100} />
      </Form.Item>

      <Form.Item
        label="CK phí vận chuyển (%)"
        name="shipping_discount"
        rules={[
          {
            required: true,
            message: 'Hãy nhập CK phí vận chuyển!',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <InputNumber style={{ width: '100%' }} min={0} max={100} />
      </Form.Item>

      <Form.Item
        label="Phí đóng gói (đ)"
        name="packing_fee"
        rules={[
          {
            required: true,
            message: 'Hãy nhập phí đóng gói!',
          },
          {
            type: 'integer',
            message: 'Phí đóng gói phải là số nguyên!',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <InputNumber style={{ width: '100%' }} min={0} />
      </Form.Item>

      <Form.Item
        label="Phí kiểm đếm"
        name="counting_fee"
        rules={[
          {
            required: true,
            message: 'Hãy nhập phí kiểm đếm!',
          },
          {
            type: 'integer',
            message: 'Phí đóng gói phải là số nguyên!',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <InputNumber style={{ width: '100%' }} min={0} suffix="đ" />
      </Form.Item>

      <Form.Item
        label="Phí phát sinh"
        name="incurred_fee"
        rules={[
          {
            required: true,
            message: 'Hãy nhập phí phát sinh!',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <InputNumber style={{ width: '100%' }} min={0} suffix={'đ'} />
      </Form.Item>

      {isDeposited && (
        <Form.Item
          label={
            <Space>
              <span>Mã hợp đồng</span>
              {isOrdered && data.contract_code && (
                <Tooltip title="Đã đặt hàng, không thể thay đổi mã hợp đồng">
                  <LockOutlined style={{ color: '#faad14' }} />
                </Tooltip>
              )}
            </Space>
          }
          name="contract_code"
          rules={[
            {
              pattern: /^[a-zA-Z0-9]+$/,
              message:
                'Mã hợp đồng chỉ được chứa chữ cái và số, không được có dấu cách hoặc ký tự đặc biệt',
            },
          ]}
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input
            style={{ width: '100%' }}
            placeholder="Nhập mã hợp đồng"
            disabled={isOrdered && data.contract_code}
          />
        </Form.Item>
      )}

      {showAdditionalFields && (
        <>
          <Form.Item
            label="Tiền hàng (¥)"
            name="commodity_money"
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <InputNumber style={{ width: '100%' }} disabled />
          </Form.Item>
          <Form.Item
            label={
              <Space>
                <span>Phí ship nội địa (¥)</span>
                {isOrdered && (
                  <Tooltip title="Đã đặt hàng, không thể thay đổi phí ship nội địa">
                    <LockOutlined style={{ color: '#faad14' }} />
                  </Tooltip>
                )}
              </Space>
            }
            name="china_shipping_fee"
            rules={[{ required: true, message: 'Hãy nhập phí ship nội địa!' }]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <InputNumber style={{ width: '100%' }} min={0} disabled={isOrdered} />
          </Form.Item>

          <Form.Item
            label={
              <Space>
                <span>Thanh toán thực (¥)</span>
                {isOrdered && (
                  <Tooltip title="Đã đặt hàng, không thể thay đổi">
                    <LockOutlined style={{ color: '#faad14' }} />
                  </Tooltip>
                )}
              </Space>
            }
            name="actual_payment_amount"
            rules={[{ required: true, message: 'Hãy nhập số tiền thanh toán thực!' }]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <InputNumber style={{ width: '100%' }} min={0} disabled={isOrdered} />
          </Form.Item>

          <Form.Item
            label="Tiền thương lượng (¥)"
            name="negotiable_money"
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <InputNumber style={{ width: '100%' }} disabled />
          </Form.Item>
        </>
      )}

      {isOrdered && (
        <Form.Item
          label={
            <Space>
              <span>Mã vận đơn</span>
              {isFinalStatus && (
                <Tooltip title="Đơn đã hoàn tất, không thể thay đổi mã vận đơn">
                  <LockOutlined style={{ color: '#faad14' }} />
                </Tooltip>
              )}
            </Space>
          }
          name="bol_code"
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input
            style={{ width: '100%' }}
            placeholder="Nhập mã vận đơn"
            disabled={isFinalStatus}
          />
        </Form.Item>
      )}

      <Form.Item label="Ghi chú" name="note" style={{ marginBottom: 'var(--spacing-md)' }}>
        <Input.TextArea style={{ width: '100%' }} placeholder="Nhập ghi chú" />
      </Form.Item>

      {!isFinalStatus && (
        <Flex justify="flex-end" gap="var(--spacing-sm)" style={{ marginTop: 'var(--spacing-sm)' }}>
          <Button type="primary" htmlType="submit" loading={loading}>
            Cập nhật
          </Button>
          <Button onClick={handleReset}>Hủy thay đổi</Button>
        </Flex>
      )}
    </Form>
  );
}
