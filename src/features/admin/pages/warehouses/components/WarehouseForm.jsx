import React from 'react';
import { Form, Input, Select, Button, Space, Divider } from 'antd';
import { SaveOutlined, CloseOutlined } from '@ant-design/icons';

const { TextArea } = Input;

function WarehouseForm({ initialValues, onSubmit, onCancel, loading }) {
  const [form] = Form.useForm();

  const handleFinish = (values) => {
    onSubmit(values);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      initialValues={initialValues || { is_active: true }}
    >
      <Form.Item
        label="Mã kho"
        name="code"
        rules={[
          { required: true, message: 'Vui lòng nhập mã kho' },
          { max: 20, message: 'Mã kho tối đa 20 ký tự' },
          {
            pattern: /^[A-Z0-9_-]+$/i,
            message: 'Mã kho chỉ chứa chữ cái, số, dấu gạch ngang và gạch dưới',
          },
        ]}
      >
        <Input placeholder="VD: KHO-HN-01" disabled={!!initialValues} />
      </Form.Item>

      <Form.Item
        label="Tên kho"
        name="name"
        rules={[
          { required: true, message: 'Vui lòng nhập tên kho' },
          { max: 100, message: 'Tên kho tối đa 100 ký tự' },
        ]}
      >
        <Input placeholder="VD: Kho Hà Nội 01" />
      </Form.Item>

      <Form.Item
        label="Khu vực"
        name="region"
        rules={[{ required: true, message: 'Vui lòng chọn khu vực' }]}
      >
        <Select
          placeholder="Chọn khu vực"
          options={[
            { value: 'china', label: 'Trung Quốc' },
            { value: 'vietnam', label: 'Việt Nam' },
          ]}
        />
      </Form.Item>

      <Form.Item
        label="Loại kho"
        name="type"
        rules={[{ required: true, message: 'Vui lòng chọn loại kho' }]}
        tooltip="Kho nguồn: nơi nhận hàng từ shop (TQ). Kho đích: nơi khách hàng nhận hàng (VN)"
      >
        <Select
          placeholder="Chọn loại kho"
          options={[
            { value: 'source', label: 'Kho nguồn (nhận hàng từ shop)' },
            { value: 'destination', label: 'Kho đích (giao cho khách)' },
          ]}
        />
      </Form.Item>

      <Form.Item
        label="Địa chỉ"
        name="address"
        rules={[{ max: 500, message: 'Địa chỉ tối đa 500 ký tự' }]}
      >
        <TextArea rows={3} placeholder="Nhập địa chỉ đầy đủ của kho..." />
      </Form.Item>

      <Form.Item
        label="Số điện thoại"
        name="phone"
        rules={[
          { pattern: /^[0-9+\-\s()]+$/, message: 'Số điện thoại không hợp lệ' },
          { max: 20, message: 'Số điện thoại tối đa 20 ký tự' },
        ]}
      >
        <Input placeholder="VD: 0912345678" />
      </Form.Item>

      <Form.Item label="Người liên hệ" name="contact_person">
        <Input placeholder="Tên người phụ trách kho" />
      </Form.Item>

      <Form.Item label="Ghi chú" name="note">
        <TextArea rows={2} placeholder="Ghi chú thêm về kho..." />
      </Form.Item>

      <Divider />

      <Form.Item style={{ marginBottom: 0 }}>
        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button onClick={onCancel} icon={<CloseOutlined />}>
            Hủy
          </Button>
          <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
            {initialValues ? 'Cập nhật' : 'Tạo kho'}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
}

export default WarehouseForm;
