import { Button, Flex, Form, Input, Card, Typography, Space, Result } from 'antd';
import { MailOutlined, ArrowLeftOutlined, ShopOutlined } from '@ant-design/icons';
import React, { useState } from 'react';
import { customerApi } from '@customer/api/customerApi';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '@shared/hooks/useNotification';
import { getMessage, isSuccess, hasValidationErrors, getValidationErrors } from '@shared/utils/responseHelper';
import { emailRules } from '@shared/utils/validationRules';

const { Title, Text } = Typography;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const { notification } = useNotification();

  const onFinish = async (values) => {
    const { email } = values;
    setLoading(true);

    try {
      const res = await customerApi.forgotPassword(email);

      if (isSuccess(res)) {
        setSubmittedEmail(email);
        setEmailSent(true);
        notification.success({
          message: 'Email đã được gửi',
          description: getMessage(res) || 'Vui lòng kiểm tra hộp thư của bạn.',
        });
      } else {
        if (hasValidationErrors(res)) {
          const errors = getValidationErrors(res);
          const errorMessages = errors.map((err) => err.message).join('\n');

          notification.error({
            message: getMessage(res) || 'Gửi email thất bại',
            description: errorMessages,
            duration: 6,
          });
        } else {
          notification.error({
            message: 'Gửi email thất bại',
            description: getMessage(res) || 'Lỗi không xác định',
          });
        }
      }
    } catch (error) {
      if (hasValidationErrors(error)) {
        const errors = getValidationErrors(error);
        const errorMessages = errors.map((err) => err.message).join('\n');

        notification.error({
          message: error?.message || 'Gửi email thất bại',
          description: errorMessages,
          duration: 6,
        });
      } else {
        notification.error({
          message: 'Gửi email thất bại',
          description: error?.message || 'Lỗi kết nối đến server',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setEmailSent(false);
  };

  if (emailSent) {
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
            title="Email đã được gửi!"
            subTitle={
              <Space direction="vertical" size="small">
                <Text>
                  Chúng tôi đã gửi email đặt lại mật khẩu đến <Text strong>{submittedEmail}</Text>
                </Text>
                <Text type="secondary">Vui lòng kiểm tra hộp thư (bao gồm cả thư rác) và làm theo hướng dẫn.</Text>
              </Space>
            }
            extra={[
              <Button key="resend" onClick={handleResend}>
                Gửi lại email
              </Button>,
              <Button key="login" type="primary" onClick={() => navigate('/login')}>
                Quay lại đăng nhập
              </Button>,
            ]}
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
          Khôi phục mật khẩu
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
              Quên mật khẩu?
            </Title>
            <Text type="secondary">Nhập email đăng ký để nhận link đặt lại mật khẩu</Text>
          </div>

          <Form name="forgot-password" onFinish={onFinish} autoComplete="off" layout="vertical" size="large" requiredMark="optional">
            <Form.Item label="Email" name="email" rules={emailRules()} style={{ marginBottom: 'var(--spacing-base)' }}>
              <Input
                prefix={<MailOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
                placeholder="example@email.com"
                autoComplete="email"
                style={{ borderRadius: 'var(--radius-md)' }}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 'var(--spacing-md)' }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                icon={<MailOutlined />}
                style={{
                  height: 'var(--button-height-lg)',
                  fontSize: 'var(--font-size-base)',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 'var(--font-weight-medium)',
                }}
              >
                Gửi email đặt lại mật khẩu
              </Button>
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, textAlign: 'center' }}>
              <Button
                type="link"
                onClick={() => navigate('/login')}
                icon={<ArrowLeftOutlined />}
                style={{ padding: 0, color: 'var(--customer-primary)' }}
              >
                Quay lại đăng nhập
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

export default ForgotPassword;
