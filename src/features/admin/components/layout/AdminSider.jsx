import React from 'react';
import {
  DesktopOutlined,
  FileOutlined,
  PieChartOutlined,
  TeamOutlined,
  HomeOutlined,
  EnvironmentOutlined,
  ImportOutlined,
  ExportOutlined,
  BarcodeOutlined,
  SettingOutlined,
  DatabaseOutlined,
  SafetyCertificateOutlined,
  DollarOutlined,
  ExclamationCircleOutlined,
  RollbackOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { Layout, Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { usePermission } from '@shared/hooks/usePermission';
import { PERMISSIONS } from '@shared/constants/permissions';

const { Sider } = Layout;

const SiderWeb = () => {
  const { hasPermission, hasAnyPermission, isAdmin, role } = usePermission();
  const location = useLocation();
  const currentPath = location.pathname.split('/')[2]; // Split by /admin/xxx

  // Permission checks for each module
  const canViewOrders = hasPermission(PERMISSIONS.ORDERS.VIEW);
  const canViewConsignments = hasPermission(PERMISSIONS.CONSIGNMENTS.VIEW);
  const canViewCustomers = hasPermission(PERMISSIONS.CUSTOMERS.VIEW);
  const canViewEmployees = hasPermission(PERMISSIONS.EMPLOYEES.VIEW);
  const canViewTransactions = hasPermission(PERMISSIONS.TRANSACTIONS.VIEW);
  const canCreateTransactions = hasPermission(PERMISSIONS.TRANSACTIONS.CREATE);
  const canViewComplaints = hasPermission(PERMISSIONS.COMPLAINTS.VIEW);
  const canViewReturns = hasPermission(PERMISSIONS.RETURNS.VIEW);
  const canViewStatistics = hasPermission(PERMISSIONS.STATISTICS.VIEW);
  const canViewParameters = hasPermission(PERMISSIONS.PARAMETERS.VIEW);
  const canViewWarehouses = hasPermission(PERMISSIONS.WAREHOUSES.VIEW);
  const canViewWarehouseTQ = hasPermission(PERMISSIONS.WAREHOUSE_TQ.VIEW);
  const canViewWarehouseVN = hasPermission(PERMISSIONS.WAREHOUSE_VN.VIEW);
  const canViewDelivery = hasPermission(PERMISSIONS.DELIVERY.VIEW);
  const canCreateDelivery = hasPermission(PERMISSIONS.DELIVERY.CREATE);

  // Tạo items menu dựa trên permissions
  const items = [
    {
      key: 'menu',
      label: 'Menu',
      type: 'group',
      children: [
        // Tổng quan - tất cả đều có thể xem
        {
          key: 'overview',
          icon: <PieChartOutlined />,
          label: <Link to="/admin/overview">Tổng quan</Link>,
        },
        // Đơn đặt hàng
        canViewOrders && {
          key: 'orders',
          icon: <DesktopOutlined />,
          label: <Link to="/admin/orders">Đơn đặt hàng</Link>,
        },
        // Đơn ký gửi
        canViewConsignments && {
          key: 'consignments',
          icon: <DesktopOutlined />,
          label: <Link to="/admin/consignments">Đơn ký gửi</Link>,
        },
        // Khách hàng - submenu nếu có nhiều quyền, single item nếu chỉ xem
        canViewCustomers &&
          (canViewTransactions || canCreateTransactions
            ? {
                key: 'customers-list',
                icon: <TeamOutlined />,
                label: 'Khách hàng',
                children: [
                  {
                    key: 'customers',
                    label: <Link to="/admin/customers">Danh sách khách hàng</Link>,
                  },
                  canCreateTransactions && {
                    key: 'deposit-withdraw',
                    label: <Link to="/admin/deposit-withdraw">Nạp rút ví</Link>,
                  },
                  canViewTransactions && {
                    key: 'transactions',
                    label: <Link to="/admin/transactions">Lịch sử giao dịch</Link>,
                  },
                ].filter(Boolean),
              }
            : {
                key: 'customers',
                icon: <TeamOutlined />,
                label: <Link to="/admin/customers">Danh sách khách hàng</Link>,
              }),
        // Khiếu nại
        canViewComplaints && {
          key: 'complaints',
          icon: <ExclamationCircleOutlined />,
          label: <Link to="/admin/complaints">Khiếu nại</Link>,
        },
        // Đơn trả hàng
        canViewReturns && {
          key: 'returns',
          icon: <RollbackOutlined />,
          label: <Link to="/admin/returns">Đơn trả hàng</Link>,
        },
        // Thống kê - full menu cho admin, limited cho others
        canViewStatistics &&
          (isAdmin
            ? {
                key: 'statistics',
                icon: <BarChartOutlined />,
                label: 'Thống kê',
                children: [
                  {
                    key: 'revenue',
                    label: <Link to="/admin/statistics/revenue">Thống kê doanh thu</Link>,
                  },
                  {
                    key: 'debt',
                    label: <Link to="/admin/statistics/debt">Thống kê công nợ</Link>,
                  },
                  {
                    key: 'profit',
                    label: <Link to="/admin/statistics/profit">Thống kê lợi nhuận</Link>,
                  },
                ],
              }
            : {
                key: 'statistics',
                icon: <BarChartOutlined />,
                label: <Link to="/admin/statistics/debt">Thống kê công nợ</Link>,
              }),
        // Sổ quỹ - chỉ accountant/admin có transactions.approve
        hasPermission(PERMISSIONS.TRANSACTIONS.APPROVE) && {
          key: 'cashbook',
          icon: <DollarOutlined />,
          label: <Link to="/admin/cashbook">Sổ quỹ</Link>,
        },
      ].filter(Boolean),
    },
    // Quản lý kho - hiển thị nếu có quyền bất kỳ về kho
    hasAnyPermission([
      PERMISSIONS.WAREHOUSES.VIEW,
      PERMISSIONS.WAREHOUSE_TQ.VIEW,
      PERMISSIONS.WAREHOUSE_VN.VIEW,
      PERMISSIONS.DELIVERY.VIEW,
    ]) && {
      key: 'warehouse',
      label: 'Quản lý kho',
      type: 'group',
      children: [
        // Danh sách kho - chỉ admin
        isAdmin &&
          canViewWarehouses && {
            key: 'warehouses',
            icon: <DatabaseOutlined />,
            label: <Link to="/admin/warehouses">Danh sách kho</Link>,
          },
        // Kho Trung Quốc
        canViewWarehouseTQ && {
          key: 'warehouseTQ',
          icon: <HomeOutlined />,
          label: 'Kho Trung Quốc',
          children: [
            hasPermission(PERMISSIONS.WAREHOUSE_TQ.CREATE) && {
              key: 'addWarehouseTQ',
              icon: <ImportOutlined />,
              label: <Link to="/admin/warehouse-tq/add">Nhập kho</Link>,
            },
            {
              key: 'manageBolTQ',
              icon: <BarcodeOutlined />,
              label: <Link to="/admin/warehouse-tq/management-bol">Quản lý vận đơn</Link>,
            },
          ].filter(Boolean),
        },
        // Kho Việt Nam
        canViewWarehouseVN && {
          key: 'warehouseVN',
          icon: <EnvironmentOutlined />,
          label: 'Kho Việt Nam',
          children: [
            hasPermission(PERMISSIONS.WAREHOUSE_VN.CREATE) && {
              key: 'addWarehouseVN',
              icon: <ImportOutlined />,
              label: <Link to="/admin/warehouse-vn/add">Nhập kho</Link>,
            },
            {
              key: 'manageBolVN',
              icon: <BarcodeOutlined />,
              label: <Link to="/admin/warehouse-vn/management-bol">Quản lý vận đơn</Link>,
            },
            canCreateDelivery && {
              key: 'createDeliveryNote',
              icon: <ExportOutlined />,
              label: <Link to="/admin/warehouse-vn/delivery-notes/create">Tạo phiếu xuất kho</Link>,
            },
            canViewDelivery && {
              key: 'delivery',
              icon: <FileOutlined />,
              label: <Link to="/admin/warehouse-vn/delivery-notes">Quản lý phiếu xuất</Link>,
            },
          ].filter(Boolean),
        },
      ].filter(Boolean),
    },
    // Quản lý tài khoản - cần quyền employees
    canViewEmployees && {
      key: 'account',
      label: 'Tài khoản',
      type: 'group',
      children: [
        {
          key: 'employees',
          icon: <TeamOutlined />,
          label: <Link to="/admin/employees">Danh sách nhân viên</Link>,
        },
        hasPermission(PERMISSIONS.EMPLOYEES.CREATE) && {
          key: 'create-employee',
          icon: <TeamOutlined />,
          label: <Link to="/admin/create-employee">Thêm nhân viên</Link>,
        },
      ].filter(Boolean),
    },
    // Cài đặt hệ thống - chỉ admin
    isAdmin && {
      key: 'settings',
      label: 'Cài đặt hệ thống',
      type: 'group',
      children: [
        canViewParameters && {
          key: 'parameters',
          icon: <SettingOutlined />,
          label: <Link to="/admin/parameters">Thông số chung</Link>,
        },
        {
          key: 'roles',
          icon: <SafetyCertificateOutlined />,
          label: <Link to="/admin/roles">Quản lý phân quyền</Link>,
        },
      ].filter(Boolean),
    },
  ].filter(Boolean);

  return (
    <Sider className="layouSider" collapsible width={250} theme="light">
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
