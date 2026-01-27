import { Button, Flex, Form, Input, Card, Typography, Space, Divider } from 'antd';
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  LockOutlined,
  UserAddOutlined,
  ShopOutlined,
} from '@ant-design/icons';
import React, { useState } from 'react';
import { customerApi } from '@customer/api/customerApi';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '@shared/hooks/useNotification';
import {
  getMessage,
  isSuccess,
  hasValidationErrors,
  getValidationErrors,
} from '@shared/utils/responseHelper';
import {
  nameRules,
  phoneRules,
  emailRules,
  passwordRules,
  confirmPasswordRules,
} from '@shared/utils/validationRules';
import GoogleLoginButton from '@shared/components/GoogleLoginButton';

const { Title, Text } = Typography;

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { notification } = useNotification();

  const onFinish = async (values) => {
    const { name, phone, email, password } = values;
    setLoading(true);

    try {
      const res = await customerApi.createCustomer(name, phone, email, password);

      if (isSuccess(res)) {
        notification.success({
          message: 'Đăng ký thành công',
          description: getMessage(res) || 'Chuyển đến trang đăng nhập',
          duration: 3,
        });
        navigate('/login');
      } else {
        if (hasValidationErrors(res)) {
          const errors = getValidationErrors(res);
          const errorMessages = errors.map((err) => err.message).join('\n');

          notification.error({
            message: getMessage(res) || 'Đăng ký thất bại',
            description: errorMessages,
            duration: 6,
          });
        } else {
          notification.error({
            message: 'Đăng ký thất bại',
            description: getMessage(res) || 'Lỗi không xác định',
          });
        }
      }
    } catch (error) {
      if (hasValidationErrors(error)) {
        const errors = getValidationErrors(error);
        const errorMessages = errors.map((err) => err.message).join('\n');

        notification.error({
          message: error?.message || 'Đăng ký thất bại',
          description: errorMessages,
          duration: 6,
        });
      } else {
        notification.error({
          message: 'Đăng ký thất bại',
          description: error?.message || 'Lỗi kết nối đến server',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex
      vertical
      gap="large"
      justify="center"
      align="center"
      style={{
        minHeight: '100vh',
        background: 'var(--customer-gradient)',
        padding: 'var(--spacing-lg)',
      }}
    >
      <Space
        direction="vertical"
        align="center"
        size="small"
        style={{ marginBottom: 'var(--spacing-lg)' }}
      >
        <ShopOutlined style={{ fontSize: '48px', color: 'var(--color-white)' }} />
        <Title level={2} style={{ color: 'var(--color-white)', margin: 0 }}>
          Import Chinese Goods
        </Title>
        <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: 'var(--font-size-base)' }}>
          Đăng ký tài khoản mới
        </Text>
      </Space>

      <Card
        style={{
          width: '100%',
          maxWidth: '500px',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-auth-card)',
        }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={3} style={{ marginBottom: 'var(--spacing-sm)' }}>
              Tạo tài khoản khách hàng
            </Title>
            <Text type="secondary">Điền thông tin để tạo tài khoản mới</Text>
          </div>

          <Form
            name="register"
            onFinish={onFinish}
            autoComplete="off"
            layout="vertical"
            size="large"
            requiredMark="optional"
          >
            <Form.Item
              label="Họ và tên"
              name="name"
              rules={nameRules()}
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input
                prefix={<UserOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="Nguyễn Văn A"
                autoComplete="name"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item
              label="Số điện thoại"
              name="phone"
              rules={phoneRules()}
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input
                prefix={<PhoneOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="0912345678"
                type="tel"
                autoComplete="tel"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={emailRules()}
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input
                prefix={<MailOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="example@email.com"
                type="email"
                autoComplete="email"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item
              label="Mật khẩu"
              name="password"
              rules={passwordRules({ requirePattern: true })}
              hasFeedback
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="Nhập mật khẩu (tối thiểu 8 ký tự, có chữ và số)"
                autoComplete="new-password"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item
              label="Xác nhận mật khẩu"
              name="confirmPassword"
              dependencies={['password']}
              hasFeedback
              rules={confirmPasswordRules()}
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="Nhập lại mật khẩu"
                autoComplete="new-password"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 'var(--spacing-sm)' }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                icon={<UserAddOutlined />}
                style={{
                  height: 'var(--button-height-lg)',
                  fontSize: 'var(--font-size-base)',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 'var(--font-weight-medium)',
                }}
              >
                Đăng ký
              </Button>
            </Form.Item>

            <Divider plain style={{ margin: 'var(--spacing-sm) 0' }}>
              <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)' }}>
                Hoặc
              </Text>
            </Divider>

            <Form.Item style={{ marginBottom: 'var(--spacing-md)' }}>
              <GoogleLoginButton text="Đăng ký với Google" />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, textAlign: 'center' }}>
              <Text type="secondary">Bạn đã có tài khoản? </Text>
              <Button
                type="link"
                onClick={() => navigate('/login')}
                style={{ padding: '0 4px', color: 'var(--customer-primary)' }}
              >
                Đăng nhập ngay
              </Button>
            </Form.Item>
          </Form>
        </Space>
      </Card>

      <Text style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: 'var(--font-size-sm)' }}>
        © 2024 Import Chinese Goods. All rights reserved.
      </Text>
    </Flex>
  );
};

export default Register;
