import { Button, Flex, Form, Input, Select } from 'antd';
import React, { useEffect, useState } from 'react';

const FormEmployee = ({ data, handleSubmit, loading, isEditMode = false }) => {
  const [form] = Form.useForm();
  const [isLocked, setIsLocked] = useState(true);

  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      form.setFieldsValue(data);
      setIsLocked(false);
    }
  }, [data, form]);

  useEffect(() => {
    if (!isEditMode) {
      setIsLocked(loading);
    }
  }, [loading, isEditMode]);

  const options = [
    { label: 'Quản lý', value: 'admin' },
    { label: 'Kế toán', value: 'accountant' },
    { label: 'Cộng tác viên', value: 'sales' },
    { label: 'Nhân viên đặt hàng', value: 'order' },
    { label: 'Nhân viên kho', value: 'warehouse' },
  ];

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={data}
      disabled={isLocked}
      style={{ maxWidth: '600px' }}
    >
      <Form.Item
        label="Họ và tên"
        name="name"
        rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <Input placeholder="Nhập họ và tên" />
      </Form.Item>

      <Form.Item
        label="Email"
        name="email"
        rules={[
          {
            type: 'email',
            message: 'Nhập đúng định dạng email!',
          },
          {
            required: true,
            message: 'Vui lòng nhập email!',
          },
        ]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <Input type="email" placeholder="Nhập email" />
      </Form.Item>

      <Form.Item
        label="Số điện thoại"
        name="phone"
        rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <Input type="tel" placeholder="Nhập số điện thoại" />
      </Form.Item>

      {isEditMode ? (
        <Form.Item
          label="Tên đăng nhập"
          name="username"
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input disabled />
        </Form.Item>
      ) : (
        <>
          <Form.Item
            label="Tên đăng nhập"
            name="username"
            rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <Input placeholder="Nhập tên đăng nhập" />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <Input.Password placeholder="Nhập mật khẩu" />
          </Form.Item>

          <Form.Item
            label="Xác nhận mật khẩu"
            name="repassword"
            dependencies={['password']}
            rules={[
              {
                required: true,
                message: 'Vui lòng nhập lại mật khẩu',
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu không khớp!'));
                },
              }),
            ]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <Input.Password placeholder="Nhập lại mật khẩu" />
          </Form.Item>
        </>
      )}

      <Form.Item
        label="Chức vụ"
        name="role"
        rules={[{ required: true, message: 'Vui lòng nhập chức vụ' }]}
        style={{ marginBottom: 'var(--spacing-md)' }}
      >
        <Select options={options} placeholder="Chọn chức vụ" />
      </Form.Item>

      <Flex gap="var(--spacing-sm)" justify="flex-end" style={{ marginTop: 'var(--spacing-sm)' }}>
        <Button type="primary" htmlType="submit">
          {data ? 'Cập nhật' : 'Thêm nhân viên'}
        </Button>
      </Flex>
    </Form>
  );
};

export default FormEmployee;
