import { consignmentApi } from '@admin/api/consignmentApi';
import { Button, Flex, Form, Input, InputNumber, Alert } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '@shared/hooks/useNotification';

export default function ConsignmentManagement({ data, locked, canEdit = true }) {
  // Combined lock: either status-based lock or permission-based lock
  const isLocked = locked || !canEdit;
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { notification } = useNotification();

  const setFormValues = () => {
    if (data) {
      form.setFieldsValue({
        shipping_discount: parseFloat(data.shipping_discount) || 0,
        weight: parseFloat(data.weight) || 0,
        incurred_fee: parseInt(data.incurred_fee) || 0,
        note: data.note,
      });
    }
  };

  useEffect(() => {
    setFormValues();
  }, [data, form]);

  const handleReset = () => {
    setFormValues();
  };

  const handleUpdate = async (values) => {
    const res = await consignmentApi.updateConsignment(data.id, values);
    if (res.status !== 200) {
      notification.error({
        message: 'Lỗi khi cập nhật đơn hàng',
        description: res?.RM || 'Vui lòng thử lại.',
      });
      return;
    }
    notification.success({
      message: 'Cập nhật thành công',
      description: 'Dữ liệu đơn hàng đã được cập nhật.',
    });

    setTimeout(() => {
      navigate(0);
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
      {!canEdit && !locked && (
        <Alert
          message="Bạn không có quyền chỉnh sửa đơn ký gửi"
          type="warning"
          showIcon
          icon={<LockOutlined />}
          style={{ marginBottom: 'var(--spacing-md)' }}
        />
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

      <Form.Item label="Ghi chú" name="note" style={{ marginBottom: 'var(--spacing-md)' }}>
        <Input.TextArea style={{ width: '100%' }} />
      </Form.Item>

      <Flex justify="flex-end" gap="var(--spacing-sm)" style={{ marginTop: 'var(--spacing-sm)' }}>
        <Button type="primary" htmlType="submit">
          Cập nhật
        </Button>
        <Button onClick={handleReset}>Hủy thay đổi</Button>
      </Flex>
    </Form>
  );
}
