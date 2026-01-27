import { employeeApi } from '@admin/api/employeeApi';
import { Button, Form, Input, Card, Flex } from 'antd';
import React from 'react';
import { useNotification } from '@shared/hooks/useNotification';

function ChangePassword() {
  const [form] = Form.useForm();
  const { notification } = useNotification();

  const handleSubmit = async (values) => {
    const res = await employeeApi.changePassword(values);
    if (res.status === 200) {
      notification.success({
        message: 'Đổi mật khẩu thành công!',
        description: res?.RM ?? 'Mật khẩu của bạn đã được cập nhật.',
      });
      form.resetFields();
    } else {
      notification.error({
        message: 'Đổi mật khẩu thất bại!',
        description: res?.RM ?? 'Đã xảy ra lỗi khi đổi mật khẩu.',
      });
    }
  };
  return (
    <Card
      style={{
        maxWidth: '800px',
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
      <Form form={form} layout="vertical" onFinish={handleSubmit} autoComplete="off">
        <Form.Item
          label="Mật khẩu hiện tại"
          name="oldPassword"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại!' }]}
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input.Password placeholder="Nhập mật khẩu hiện tại" />
        </Form.Item>

        <Form.Item
          label="Mật khẩu mới"
          name="newPassword"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu mới!' },
            { min: 8, message: 'Mật khẩu phải có ít nhất 8 ký tự!' },
            {
              pattern: /^(?=.*[a-zA-Z])(?=.*[0-9])/,
              message: 'Mật khẩu phải chứa cả chữ và số!',
            },
          ]}
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input.Password placeholder="Nhập mật khẩu mới" />
        </Form.Item>

        <Form.Item
          label="Xác nhận mật khẩu mới"
          name="acceptNewPassword"
          dependencies={['newPassword']}
          rules={[
            {
              required: true,
              message: 'Vui lòng nhập lại mật khẩu mới!',
            },
            {
              validator: async (_, value) => {
                if (!value || value === form.getFieldValue('newPassword')) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Mật khẩu không khớp!'));
              },
            },
          ]}
          style={{ marginBottom: 'var(--spacing-md)' }}
        >
          <Input.Password placeholder="Nhập lại mật khẩu mới" />
        </Form.Item>

        <Flex justify="flex-end" gap="var(--spacing-sm)" style={{ marginTop: 'var(--spacing-sm)' }}>
          <Button type="primary" htmlType="submit">
            Đổi mật khẩu
          </Button>
        </Flex>
      </Form>
    </Card>
  );
}

export default ChangePassword;
