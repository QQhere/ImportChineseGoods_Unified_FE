import React from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Header from '@admin/components/layout/AdminHeader';
import SiderWeb from '@admin/components/layout/AdminSider';
import { WarehouseProvider } from '@admin/contexts/WarehouseContext';

const { Content } = Layout;

function AdminLayout() {
  return (
    <WarehouseProvider>
      <Layout className="adminLayout" style={{ minHeight: '100vh' }}>
        <Header />
        <Layout className="adminLayoutBody">
          <SiderWeb />
          <Content className="adminLayoutContent">
            <div className="contentWrapper">
              <Outlet />
            </div>
          </Content>
        </Layout>
      </Layout>
    </WarehouseProvider>
  );
}

export default AdminLayout;
