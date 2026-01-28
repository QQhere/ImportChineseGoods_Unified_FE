import { Button, Form, Flex, Input, Card, Typography, Space, Divider } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined, ShopOutlined } from '@ant-design/icons';
import React, { useContext, useState, useEffect } from 'react';
import { customerApi } from '@customer/api/customerApi';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
import GoogleLoginButton from '@shared/components/GoogleLoginButton';

const { Title, Text, Link } = Typography;

const CustomerLogin = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuth } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const { notification } = useNotification();

  useEffect(() => {
    const error = searchParams.get('error');
    const sessionExpired = searchParams.get('session_expired');
    const securityLogout = searchParams.get('security_logout');
    const message = searchParams.get('message');

    if (error === 'oauth_failed') {
      notification.error({
        message: 'Đăng nhập thất bại',
        description: message || 'Không thể đăng nhập bằng Google. Vui lòng thử lại.',
      });
    }

    if (securityLogout === 'true') {
      notification.error({
        message: 'Cảnh báo bảo mật',
        description: 'Phát hiện hoạt động đáng ngờ. Tất cả phiên đăng nhập đã bị đăng xuất để bảo vệ tài khoản của bạn.',
        duration: 8,
      });
    } else if (sessionExpired === 'true') {
      notification.warning({
        message: 'Phiên đăng nhập hết hạn',
        description: 'Vui lòng đăng nhập lại để tiếp tục.',
      });
    }
  }, [searchParams, notification]);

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

        localStorage.setItem('userType', 'customer');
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

            <Form.Item style={{ marginBottom: 'var(--spacing-sm)' }}>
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

            <Form.Item style={{ marginBottom: 'var(--spacing-sm)', textAlign: 'right' }}>
              <Button
                type="link"
                onClick={() => navigate('/forgot-password')}
                style={{ padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}
              >
                Quên mật khẩu?
              </Button>
            </Form.Item>

            <Divider plain style={{ margin: 'var(--spacing-sm) 0' }}>
              <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)' }}>
                Hoặc
              </Text>
            </Divider>

            <Form.Item style={{ marginBottom: 'var(--spacing-md)' }}>
              <GoogleLoginButton text="Đăng nhập với Google" />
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
