import { Button, Result } from 'antd';
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const getHomePath = () => {
    const pathname = location.pathname;

    if (pathname.startsWith('/customer')) {
      return '/customer/overview';
    }

    if (pathname.startsWith('/admin')) {
      return '/admin/overview';
    }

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
