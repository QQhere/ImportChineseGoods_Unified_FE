import { Button, Result } from 'antd';
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine home path based on current URL path
  const getHomePath = () => {
    const pathname = location.pathname;

    // If path starts with /customer, return to customer overview
    if (pathname.startsWith('/customer')) {
      return '/customer/overview';
    }

    // If path starts with /admin, return to admin overview
    if (pathname.startsWith('/admin')) {
      return '/admin/overview';
    }

    // Default to login page
    return '/login';
  };

  const homePath = getHomePath();

  return (
    <Result
      status="404"
      title="404"
      subTitle="Trang bạn đang tìm kiếm không tồn tại"
      extra={
        <Button type="primary" onClick={() => navigate(homePath)}>
          Quay lại trang chủ
        </Button>
      }
    />
  );
};

export default NotFound;
