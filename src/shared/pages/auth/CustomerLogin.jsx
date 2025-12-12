import { Button, Form, Flex, Input, Card, Typography, Space } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined, ShopOutlined } from '@ant-design/icons';
import React, { useContext, useState } from 'react';
import { customerApi } from '@customer/api/customerApi';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';
import { useNotification } from '@shared/hooks/useNotification';
import {
  getData,
  getMessage,
  isSuccess,
  hasValidationErrors,
  getValidationErrors,
} from '@shared/utils/responseHelper';
import { emailRules, passwordRules } from '@shared/utils/validationRules';

const { Title, Text } = Typography;

const CustomerLogin = () => {
  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const { notification } = useNotification();

  const onFinish = async (values) => {
    const { email, password } = values;
    setLoading(true);

    try {
      const res = await customerApi.loginCustomer(email, password);

      if (isSuccess(res)) {
        const data = getData(res);

        notification.success({
          message: 'Đăng nhập thành công',
          description: getMessage(res) || 'Chào mừng bạn quay trở lại!',
        });

        setAuth({
          isAuthenticated: true,
          userType: 'customer',
          user: {
            email: data?.user?.email,
            name: data?.user?.name,
            id: data?.user?.id,
            avatar: data?.user?.avatar,
          },
        });

        navigate('/customer/overview');
      } else {
        if (hasValidationErrors(res)) {
          const errors = getValidationErrors(res);
          const errorMessages = errors.map((err) => err.message).join('\n');

          notification.error({
            message: getMessage(res) || 'Đăng nhập thất bại',
            description: errorMessages,
            duration: 6,
          });
        } else {
          notification.error({
            message: 'Đăng nhập thất bại',
            description: getMessage(res) || 'Lỗi không xác định',
          });
        }
      }
    } catch (error) {
      if (hasValidationErrors(error)) {
        const errors = getValidationErrors(error);
        const errorMessages = errors.map((err) => err.message).join('\n');

        notification.error({
          message: error?.message || 'Đăng nhập thất bại',
          description: errorMessages,
          duration: 6,
        });
      } else {
        notification.error({
          message: 'Đăng nhập thất bại',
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
          Hệ thống quản lý nhập khẩu hàng Trung Quốc
        </Text>
      </Space>

      <Card
        style={{
          width: '100%',
          maxWidth: '450px',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-auth-card)',
        }}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={3} style={{ marginBottom: 'var(--spacing-sm)' }}>
              Đăng nhập - Khách hàng
            </Title>
            <Text type="secondary">Vui lòng đăng nhập để tiếp tục</Text>
          </div>

          <Form
            name="customer-login"
            onFinish={onFinish}
            autoComplete="off"
            layout="vertical"
            size="large"
            requiredMark="optional"
          >
            <Form.Item
              label="Email"
              name="email"
              rules={emailRules()}
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input
                prefix={<UserOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="example@email.com"
                autoComplete="email"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item
              label="Mật khẩu"
              name="password"
              rules={passwordRules({ requirePattern: false })}
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 'var(--spacing-md)' }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                icon={<LoginOutlined />}
                style={{
                  height: 'var(--button-height-lg)',
                  fontSize: 'var(--font-size-base)',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 'var(--font-weight-medium)',
                }}
              >
                Đăng nhập
              </Button>
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, textAlign: 'center' }}>
              <Space split="|">
                <Button
                  type="link"
                  onClick={() => navigate('/register')}
                  style={{ padding: 0, color: 'var(--customer-primary)' }}
                >
                  Đăng ký tài khoản
                </Button>
                <Button
                  type="link"
                  onClick={() => navigate('/admin/login')}
                  style={{ padding: 0, color: 'var(--color-text-secondary)' }}
                >
                  Nhân viên đăng nhập
                </Button>
              </Space>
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

export default CustomerLogin;
