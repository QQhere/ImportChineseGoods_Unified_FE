import React, { useState } from 'react';
import {
  DashboardOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  InboxOutlined,
  WalletOutlined,
  WarningOutlined,
  PlusCircleOutlined,
  FileAddOutlined,
  CreditCardOutlined,
  DollarOutlined,
  HistoryOutlined,
  RollbackOutlined,
} from '@ant-design/icons';
import { Layout, Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';

const { Sider } = Layout;

const SiderWeb = () => {
  const [collapsed, setCollapsed] = useState(false);

  const location = useLocation();
  const currentPath = location.pathname.split('/')[2]; // Split by /customer/xxx

  const items = [
    {
      key: 'overview',
      icon: <DashboardOutlined />,
      label: <Link to="/customer/overview">Tổng quan</Link>,
    },
    {
      key: 'shopping',
      icon: <ShoppingCartOutlined />,
      label: 'Đặt hàng',
      children: [
        {
          key: 'create-product',
          icon: <PlusCircleOutlined />,
          label: <Link to="/customer/create-product">Thêm sản phẩm</Link>,
        },
        {
          key: 'cart',
          icon: <ShoppingCartOutlined />,
          label: <Link to="/customer/cart">Giỏ hàng</Link>,
        },
        {
          key: 'import-consignment',
          icon: <FileAddOutlined />,
          label: <Link to="/customer/import-consignment">Tạo đơn ký gửi</Link>,
        },
      ],
    },
    {
      key: 'orders',
      icon: <ShoppingOutlined />,
      label: <Link to="/customer/orders">Đơn đặt hàng</Link>,
    },
    {
      key: 'consignments',
      icon: <InboxOutlined />,
      label: <Link to="/customer/consignments">Đơn ký gửi</Link>,
    },
    {
      key: 'payment',
      icon: <WalletOutlined />,
      label: 'Ví điện tử',
      children: [
        {
          key: 'deposits',
          icon: <CreditCardOutlined />,
          label: <Link to="/customer/deposits">Nạp tiền</Link>,
        },
        {
          key: 'withdraws',
          icon: <DollarOutlined />,
          label: <Link to="/customer/withdraws">Rút tiền</Link>,
        },
        {
          key: 'transactions',
          icon: <HistoryOutlined />,
          label: <Link to="/customer/transactions">Lịch sử giao dịch</Link>,
        },
      ],
    },
    {
      key: 'complaints',
      icon: <WarningOutlined />,
      label: <Link to="/customer/complaints">Khiếu nại</Link>,
    },
    {
      key: 'returns',
      icon: <RollbackOutlined />,
      label: <Link to="/customer/returns">Đơn trả hàng</Link>,
    },
  ];

  return (
    <Sider
      className="layouSider"
      collapsible
      collapsed={collapsed}
      onCollapse={(value) => setCollapsed(value)}
      width={250}
      theme="light"
    >
      <Menu
        selectedKeys={[currentPath]}
        mode="inline"
        items={items}
        style={{
          borderRight: 0,
          height: '100%',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      />
    </Sider>
  );
};

export default SiderWeb;
