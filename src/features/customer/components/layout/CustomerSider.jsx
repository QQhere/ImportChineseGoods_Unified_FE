import React, { useState } from 'react';
import {
  DesktopOutlined,
  FileOutlined,
  PieChartOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Layout, Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';

const { Sider } = Layout;

const SiderWeb = () => {
  const [isVisible, setIsVisible] = useState(true);

  const location = useLocation();
  const currentPath = location.pathname.split('/')[2]; // Split by /customer/xxx

  const items = [
    {
      key: 'overview',
      icon: <PieChartOutlined />,
      label: <Link to="/customer/overview">Tổng quan</Link>,
    },
    {
      key: 'shopping',
      icon: <UserOutlined />,
      label: 'Đặt hàng',
      children: [
        {
          key: 'create-product',
          label: <Link to="/customer/create-product">Thêm sản phẩm</Link>,
        },
        {
          key: 'cart',
          label: <Link to="/customer/cart">Giỏ hàng</Link>,
        },
        {
          key: 'import-consignment',
          label: <Link to="/customer/import-consignment">Tạo đơn ký gửi</Link>,
        },
      ],
    },
    {
      key: 'orders',
      icon: <DesktopOutlined />,
      label: <Link to="/customer/orders">Đơn đặt hàng</Link>,
    },
    {
      key: 'consignments',
      icon: <DesktopOutlined />,
      label: <Link to="/customer/consignments">Đơn ký gửi</Link>,
    },
    {
      key: 'payment',
      icon: <TeamOutlined />,
      label: 'Ví điện tử',
      children: [
        {
          key: 'deposits',
          label: <Link to="/customer/deposits">Nạp tiền</Link>,
        },
        {
          key: 'withdraws',
          label: <Link to="/customer/withdraws">Rút tiền</Link>,
        },
        {
          key: 'transactions',
          label: <Link to="/customer/transactions">Lịch sử giao dịch</Link>,
        },
      ],
    },
    {
      key: 'complaints',
      icon: <FileOutlined />,
      label: <Link to="/customer/complaints">Khiếu nại</Link>,
    },
  ];

  return (
    <Sider className="layouSider">
      <Menu theme="dark" selectedKeys={[currentPath]} mode="inline" items={items} />
    </Sider>
  );
};

export default SiderWeb;
