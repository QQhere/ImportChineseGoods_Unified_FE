import React from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Header from '@customer/components/layout/CustomerHeader';
import SiderWeb from '@customer/components/layout/CustomerSider';

function CustomerLayout() {
  return (
    <Layout className="layout">
      <SiderWeb />
      <Layout className="layoutBody">
        <Header />
        <Layout className="layoutContent">
          <Outlet />
        </Layout>
      </Layout>
    </Layout>
  );
}

export default CustomerLayout;
