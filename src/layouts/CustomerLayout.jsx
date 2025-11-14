import React from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Header from '@customer/components/layout/CustomerHeader';
import SiderWeb from '@customer/components/layout/CustomerSider';

const { Content } = Layout;

function CustomerLayout() {
  return (
    <Layout className="customerLayout" style={{ minHeight: '100vh' }}>
      <Header />
      <Layout className="customerLayoutBody">
        <SiderWeb />
        <Content className="customerLayoutContent">
          <div className="contentWrapper">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}

export default CustomerLayout;
