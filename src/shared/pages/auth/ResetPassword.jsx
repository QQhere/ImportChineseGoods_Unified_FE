import { Button, Flex, Form, Input, Card, Typography, Space, Result } from 'antd';
import { LockOutlined, ShopOutlined, CheckCircleOutlined } from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import { customerApi } from '@customer/api/customerApi';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useNotification } from '@shared/hooks/useNotification';
import { getMessage, isSuccess, hasValidationErrors, getValidationErrors } from '@shared/utils/responseHelper';
import { passwordRules, confirmPasswordRules } from '@shared/utils/validationRules';

const { Title, Text } = Typography;

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [tokenError, setTokenError] = useState(false);
  const { notification } = useNotification();

  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setTokenError(true);
    }
  }, [token]);

  const onFinish = async (values) => {
    const { password } = values;
    setLoading(true);

    try {
      const res = await customerApi.resetPassword(token, password);

      if (isSuccess(res)) {
        setResetSuccess(true);
        notification.success({
          message: 'Đặt lại mật khẩu thành công',
          description: getMessage(res) || 'Bạn có thể đăng nhập với mật khẩu mới.',
        });
      } else {
        if (hasValidationErrors(res)) {
          const errors = getValidationErrors(res);
          const errorMessages = errors.map((err) => err.message).join('\n');

          notification.error({
            message: getMessage(res) || 'Đặt lại mật khẩu thất bại',
            description: errorMessages,
            duration: 6,
          });
        } else {
          const message = getMessage(res);
          if (message?.includes('hết hạn') || message?.includes('không hợp lệ')) {
            setTokenError(true);
          }
          notification.error({
            message: 'Đặt lại mật khẩu thất bại',
            description: message || 'Lỗi không xác định',
          });
        }
      }
    } catch (error) {
      if (hasValidationErrors(error)) {
        const errors = getValidationErrors(error);
        const errorMessages = errors.map((err) => err.message).join('\n');

        notification.error({
          message: error?.message || 'Đặt lại mật khẩu thất bại',
          description: errorMessages,
          duration: 6,
        });
      } else {
        const message = error?.message;
        if (message?.includes('hết hạn') || message?.includes('không hợp lệ')) {
          setTokenError(true);
        }
        notification.error({
          message: 'Đặt lại mật khẩu thất bại',
          description: message || 'Lỗi kết nối đến server',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (tokenError) {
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
        <Card
          style={{
            width: '100%',
            maxWidth: '450px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-auth-card)',
          }}
        >
          <Result
            status="error"
            title="Link không hợp lệ hoặc đã hết hạn"
            subTitle="Link đặt lại mật khẩu của bạn đã hết hạn hoặc không hợp lệ. Vui lòng yêu cầu link mới."
            extra={[
              <Button key="forgot" type="primary" onClick={() => navigate('/forgot-password')}>
                Yêu cầu link mới
              </Button>,
              <Button key="login" onClick={() => navigate('/login')}>
                Quay lại đăng nhập
              </Button>,
            ]}
          />
        </Card>
      </Flex>
    );
  }

  if (resetSuccess) {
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
        <Card
          style={{
            width: '100%',
            maxWidth: '450px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-auth-card)',
          }}
        >
          <Result
            status="success"
            icon={<CheckCircleOutlined style={{ color: 'var(--customer-primary)' }} />}
            title="Đặt lại mật khẩu thành công!"
            subTitle="Mật khẩu của bạn đã được thay đổi. Bạn có thể đăng nhập với mật khẩu mới."
            extra={
              <Button type="primary" onClick={() => navigate('/login')}>
                Đăng nhập ngay
              </Button>
            }
          />
        </Card>
      </Flex>
    );
  }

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
      <Space direction="vertical" align="center" size="small" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <ShopOutlined style={{ fontSize: '48px', color: 'var(--color-white)' }} />
        <Title level={2} style={{ color: 'var(--color-white)', margin: 0 }}>
          Import Chinese Goods
        </Title>
        <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: 'var(--font-size-base)' }}>
          Đặt lại mật khẩu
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
              Tạo mật khẩu mới
            </Title>
            <Text type="secondary">Nhập mật khẩu mới cho tài khoản của bạn</Text>
          </div>

          <Form name="reset-password" onFinish={onFinish} autoComplete="off" layout="vertical" size="large" requiredMark="optional">
            <Form.Item
              label="Mật khẩu mới"
              name="password"
              rules={passwordRules({ requirePattern: true })}
              hasFeedback
              style={{ marginBottom: 'var(--spacing-base)' }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="Nhập mật khẩu mới (6-20 ký tự)"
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
                placeholder="Nhập lại mật khẩu mới"
                autoComplete="new-password"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                icon={<LockOutlined />}
                style={{
                  height: 'var(--button-height-lg)',
                  fontSize: 'var(--font-size-base)',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 'var(--font-weight-medium)',
                }}
              >
                Đặt lại mật khẩu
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

export default ResetPassword;
