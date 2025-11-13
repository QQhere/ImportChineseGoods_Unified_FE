import { Button, Form, Input, notification } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import React, { useContext, useState } from 'react';
import { customerApi } from '@customer/api/customerApi';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';
import {
  getData,
  getMessage,
  isSuccess,
  hasValidationErrors,
  getValidationErrors,
} from '@shared/utils/responseHelper';
import { emailRules, passwordRules } from '@shared/utils/validationRules';

const CustomerLogin = () => {
  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    const { email, password } = values;
    setLoading(true);

    try {
      const res = await customerApi.loginCustomer(email, password);

      if (isSuccess(res)) {
        const data = getData(res);

        // Token is now stored in HTTP-only cookie by backend
        // No need to store in localStorage anymore

        notification.success({
          message: 'Đăng nhập thành công',
          description: getMessage(res) || 'Chào mừng bạn quay trở lại!',
        });

        // Cập nhật context với userType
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
        // Check if has validation errors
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
      // Handle validation errors in catch block too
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
    <div style={{ maxWidth: '400px', margin: '100px auto', padding: '20px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>Đăng nhập - Khách hàng</h1>
      <Form name="customer-login" onFinish={onFinish} autoComplete="off" layout="vertical">
        <Form.Item label="Email" name="email" rules={emailRules()}>
          <Input prefix={<UserOutlined />} placeholder="example@email.com" autoComplete="email" />
        </Form.Item>

        <Form.Item label="Mật khẩu" name="password" rules={passwordRules({ requirePattern: false })}>
          <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu" autoComplete="current-password" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Đăng nhập
          </Button>
        </Form.Item>

        <Form.Item>
          <Button type="link" onClick={() => navigate('/register')} block>
            Đăng ký tài khoản
          </Button>
          <Button type="link" onClick={() => navigate('/admin/login')} block>
            Nhân viên đăng nhập
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default CustomerLogin;
