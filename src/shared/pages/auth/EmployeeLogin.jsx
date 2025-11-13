import { Button, Form, Input, notification } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';
import { employeeApi } from '@admin/api/employeeApi';
import {
  getData,
  getMessage,
  isSuccess,
  hasValidationErrors,
  getValidationErrors,
} from '@shared/utils/responseHelper';
import { usernameRules, passwordRules } from '@shared/utils/validationRules';

const EmployeeLogin = () => {
  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    const { username, password } = values;
    setLoading(true);

    try {
      const res = await employeeApi.loginEmployee(username, password);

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
          userType: 'employee',
          user: {
            name: data?.user?.name,
            username: data?.user?.username,
            id: data?.user?.id,
            avatar: data?.user?.avatar,
            role: data?.user?.role,
          },
        });

        navigate('/admin/overview');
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
      <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>Đăng nhập - Nhân viên</h1>
      <Form name="employee-login" onFinish={onFinish} autoComplete="off" layout="vertical">
        <Form.Item label="Tên đăng nhập" name="username" rules={usernameRules()}>
          <Input prefix={<UserOutlined />} placeholder="Nhập tên đăng nhập" autoComplete="username" />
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
          <Button type="link" onClick={() => navigate('/login')} block>
            Đăng nhập dành cho khách hàng
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default EmployeeLogin;
