import { Button, Form, Input, notification } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined } from '@ant-design/icons';
import React, { useState } from 'react';
import { customerApi } from '@customer/api/customerApi';
import { useNavigate } from 'react-router-dom';
import {
  getData,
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

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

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
        // Check if has validation errors
        if (hasValidationErrors(res)) {
          const errors = getValidationErrors(res);
          // Show each field error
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
      // Handle validation errors in catch block too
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
    <div style={{ maxWidth: '500px', margin: '100px auto', padding: '20px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>Đăng ký tài khoản</h1>
      <Form name="register" onFinish={onFinish} autoComplete="off" layout="vertical">
        <Form.Item label="Họ và tên" name="name" rules={nameRules()}>
          <Input prefix={<UserOutlined />} placeholder="Nguyễn Văn A" autoComplete="name" />
        </Form.Item>

        <Form.Item label="Số điện thoại" name="phone" rules={phoneRules()}>
          <Input prefix={<PhoneOutlined />} placeholder="0912345678" type="tel" autoComplete="tel" />
        </Form.Item>

        <Form.Item label="Email" name="email" rules={emailRules()}>
          <Input prefix={<MailOutlined />} placeholder="example@email.com" type="email" autoComplete="email" />
        </Form.Item>

        <Form.Item label="Mật khẩu" name="password" rules={passwordRules({ requirePattern: true })} hasFeedback>
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Nhập mật khẩu (6-20 ký tự)"
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item
          label="Xác nhận mật khẩu"
          name="confirmPassword"
          dependencies={['password']}
          hasFeedback
          rules={confirmPasswordRules()}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Nhập lại mật khẩu" autoComplete="new-password" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Đăng ký
          </Button>
        </Form.Item>

        <Form.Item style={{ textAlign: 'center' }}>
          <span>Bạn đã có tài khoản? </span>
          <Button type="link" onClick={() => navigate('/login')} style={{ padding: '0 4px' }}>
            Đăng nhập ngay
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default Register;
