import React from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Header from '@admin/components/layout/AdminHeader';
import SiderWeb from '@admin/components/layout/AdminSider';

function AdminLayout() {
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

export default AdminLayout;
