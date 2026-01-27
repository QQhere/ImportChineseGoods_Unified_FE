import { customerApi } from '@customer/api/customerApi';
import { Button, Form, Input, Card, Alert } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import React from 'react';
import { useNotification } from '@shared/hooks/useNotification';

function ChangePassword() {
  const [form] = Form.useForm();
  const { notification } = useNotification();

  const handleSubmit = async (values) => {
    const res = await customerApi.changePassword(values);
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
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-card)',
        border: 'none',
      }}
      styles={{
        body: {
          padding: 'var(--spacing-3xl)',
        },
      }}
    >
      <Alert
        message="Bảo mật tài khoản"
        description="Để đảm bảo an toàn, vui lòng sử dụng mật khẩu mạnh có ít nhất 8 ký tự, bao gồm cả chữ và số."
        type="info"
        showIcon
        style={{
          marginBottom: 'var(--spacing-xl)',
          borderRadius: 'var(--radius-md)',
        }}
      />

      <Form
        form={form}
        onFinish={handleSubmit}
        layout="vertical"
        size="large"
        requiredMark="optional"
        autoComplete="off"
      >
        <Form.Item
          label="Mật khẩu hiện tại"
          name="oldPassword"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại!' }]}
          style={{ marginBottom: 'var(--spacing-base)' }}
        >
          <Input.Password
            prefix={<LockOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
            placeholder="Nhập mật khẩu hiện tại"
            autoComplete="current-password"
            style={{ borderRadius: 'var(--radius-md)' }}
          />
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
          style={{ marginBottom: 'var(--spacing-base)' }}
        >
          <Input.Password
            prefix={<LockOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
            placeholder="Nhập mật khẩu mới"
            autoComplete="new-password"
            style={{ borderRadius: 'var(--radius-md)' }}
          />
        </Form.Item>

        <Form.Item
          label="Xác nhận mật khẩu mới"
          name="acceptNewPassword"
          rules={[
            {
              required: true,
              message: 'Nhập lại mật khẩu mới!',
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
          style={{ marginBottom: 'var(--spacing-xl)' }}
        >
          <Input.Password
            prefix={<LockOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
            placeholder="Nhập lại mật khẩu mới"
            autoComplete="new-password"
            style={{ borderRadius: 'var(--radius-md)' }}
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0 }}>
          <Button
            type="primary"
            htmlType="submit"
            style={{
              height: 'var(--button-height-lg)',
              fontSize: 'var(--font-size-base)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 'var(--font-weight-medium)',
            }}
          >
            Đổi mật khẩu
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
}

export default ChangePassword;
