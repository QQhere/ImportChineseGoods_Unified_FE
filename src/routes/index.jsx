import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense, useContext } from 'react';
import { AuthContext } from '@shared/contexts/authcontext';
import { PERMISSIONS } from '@shared/constants/permissions';
import { Spin } from 'antd';

// Loading fallback component
const LoadingFallback = () => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      width: '100%',
    }}
  >
    <Spin size="large" />
  </div>
);

// Layouts - Keep non-lazy for faster initial render
import CustomerLayout from '@/layouts/CustomerLayout';
import AdminLayout from '@/layouts/AdminLayout';

// Auth pages - Keep non-lazy (needed for initial load)
import CustomerLogin from '@shared/pages/auth/CustomerLogin';
import Register from '@shared/pages/auth/Register';
import ForgotPassword from '@shared/pages/auth/ForgotPassword';
import ResetPassword from '@shared/pages/auth/ResetPassword';
import EmployeeLogin from '@shared/pages/auth/EmployeeLogin';
import NotFound from '@shared/pages/NotFound';
import Unauthorized from '@shared/pages/Unauthorized';

// Protected Routes - Keep non-lazy
import CustomerRoute from '@shared/components/router/CustomerRoute';
import AdminRoute from '@shared/components/router/AdminRoute';
import RoleBasedRoute from '@shared/components/router/RoleBasedRoute';

// ===================== LAZY LOADED COMPONENTS =====================

// Customer pages
const CustomerHome = lazy(() => import('@customer/pages/overview/Home'));
const CreateProduct = lazy(() => import('@customer/pages/shopping/CreateProduct'));
const Cart = lazy(() => import('@customer/pages/shopping/Cart'));
const ImportConsignment = lazy(() => import('@customer/pages/shopping/ImportConsignment'));
const CustomerOrdersPage = lazy(() => import('@customer/pages/orders/OrderPage'));
const CustomerConsignmentPage = lazy(() => import('@customer/pages/consignments/ConsignmentPage'));
const Deposits = lazy(() => import('@customer/pages/payment/Deposits'));
const Withdraws = lazy(() => import('@customer/pages/payment/Withdraws'));
const Transactions = lazy(() => import('@customer/pages/payment/Transactions'));
const PaymentResult = lazy(() => import('@customer/pages/payment/PaymentResult'));
const CustomerComplaintsPage = lazy(() => import('@customer/pages/complaints/ComplaintPage'));
const CustomerInfoPage = lazy(() => import('@customer/pages/information/InfoPage'));
const CustomerReturnsPage = lazy(() => import('@customer/pages/returns/screens/Returns'));
const CustomerReturnDetailPage = lazy(() => import('@customer/pages/returns/screens/ReturnDetail'));

// Admin pages
const AdminHome = lazy(() => import('@admin/pages/overview/Home'));
const AdminOrdersPage = lazy(() => import('@admin/pages/orders/OrderPage'));
const AdminConsignmentPage = lazy(() => import('@admin/pages/consignments/ConsignmentPage'));
const AllTransactions = lazy(() => import('@admin/pages/customers/screens/AllTransactions'));
const AdminComplaintsPage = lazy(() => import('@admin/pages/complaints/ComplaintPage'));
const AdminInfoPage = lazy(() => import('@admin/pages/information/InfoPage'));
const CustomersPage = lazy(() => import('@admin/pages/customers/screens/CustomersPage'));
const DepositWithdraw = lazy(() => import('@admin/pages/customers/screens/DepositWithdraw'));
const Parameters = lazy(() => import('@admin/pages/parameters/Parameters'));
const EmployeePage = lazy(() => import('@admin/pages/employees/EmployeePage'));
const CreateEmployee = lazy(() => import('@admin/pages/createEmployee/CreateEmployee'));
const WarehouseTQPage = lazy(() => import('@admin/pages/warehouseTQ/WarehouseTQPage'));
const WarehouseVNPage = lazy(() => import('@admin/pages/warehouseVN/WarehouseVNPage'));
const WarehousePage = lazy(() => import('@admin/pages/warehouses/WarehousePage'));
const StatisticsPage = lazy(() => import('@admin/pages/statistics/StatisticsPage'));
const CashbookStatistics = lazy(() => import('@admin/pages/statistics/screens/CashbookStatistics'));
const AdminReturnsPage = lazy(() => import('@admin/pages/returns/screens/Returns'));
const AdminCreateReturnPage = lazy(() => import('@admin/pages/returns/screens/CreateReturn'));
const AdminReturnDetailPage = lazy(() => import('@admin/pages/returns/screens/ReturnDetail'));
const RolePermissions = lazy(() => import('@admin/pages/roles/screens/RolePermissions'));

// =================================================================

// Root redirect component
function RootRedirect() {
  const { auth, appLoading } = useContext(AuthContext);
  const { isAuthenticated, userType } = auth;

  // Wait for auth verification to complete
  if (appLoading) {
    return <LoadingFallback />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (userType === 'customer') {
    return <Navigate to="/customer/overview" replace />;
  }

  if (userType === 'employee') {
    return <Navigate to="/admin/overview" replace />;
  }

  return <Navigate to="/login" replace />;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    path: '/login',
    element: <CustomerLogin />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
  },
  {
    path: '/reset-password',
    element: <ResetPassword />,
  },
  {
    path: '/admin/login',
    element: <EmployeeLogin />,
  },
  {
    path: '/customer',
    element: (
      <CustomerRoute>
        <CustomerLayout />
      </CustomerRoute>
    ),
    children: [
      {
        path: 'overview',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CustomerHome />
          </Suspense>
        ),
      },
      {
        path: 'create-product',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CreateProduct />
          </Suspense>
        ),
      },
      {
        path: 'cart',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Cart />
          </Suspense>
        ),
      },
      {
        path: 'import-consignment',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ImportConsignment />
          </Suspense>
        ),
      },
      {
        path: 'orders/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CustomerOrdersPage />
          </Suspense>
        ),
      },
      {
        path: 'consignments/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CustomerConsignmentPage />
          </Suspense>
        ),
      },
      {
        path: 'deposits',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Deposits />
          </Suspense>
        ),
      },
      {
        path: 'withdraws',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Withdraws />
          </Suspense>
        ),
      },
      {
        path: 'transactions',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Transactions />
          </Suspense>
        ),
      },
      {
        path: 'payment-result',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <PaymentResult />
          </Suspense>
        ),
      },
      {
        path: 'complaints/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CustomerComplaintsPage />
          </Suspense>
        ),
      },
      {
        path: 'returns',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CustomerReturnsPage />
          </Suspense>
        ),
      },
      {
        path: 'returns/:id',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CustomerReturnDetailPage />
          </Suspense>
        ),
      },
      {
        path: 'information/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CustomerInfoPage />
          </Suspense>
        ),
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      {
        path: 'overview',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AdminHome />
          </Suspense>
        ),
      },
      {
        path: 'orders/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AdminOrdersPage />
          </Suspense>
        ),
      },
      {
        path: 'consignments/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AdminConsignmentPage />
          </Suspense>
        ),
      },
      {
        path: 'customers/*',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.CUSTOMERS.VIEW]}>
            <Suspense fallback={<LoadingFallback />}>
              <CustomersPage />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'transactions',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.TRANSACTIONS.VIEW]}>
            <Suspense fallback={<LoadingFallback />}>
              <AllTransactions />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'deposit-withdraw',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.TRANSACTIONS.CREATE]}>
            <Suspense fallback={<LoadingFallback />}>
              <DepositWithdraw />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'complaints/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AdminComplaintsPage />
          </Suspense>
        ),
      },
      {
        path: 'returns',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.RETURNS.VIEW]}>
            <Suspense fallback={<LoadingFallback />}>
              <AdminReturnsPage />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'returns/create',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.RETURNS.CREATE]}>
            <Suspense fallback={<LoadingFallback />}>
              <AdminCreateReturnPage />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'returns/:id',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.RETURNS.VIEW]}>
            <Suspense fallback={<LoadingFallback />}>
              <AdminReturnDetailPage />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'information/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AdminInfoPage />
          </Suspense>
        ),
      },
      {
        path: 'parameters',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.PARAMETERS.VIEW]}>
            <Suspense fallback={<LoadingFallback />}>
              <Parameters />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'employees/*',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.EMPLOYEES.VIEW]}>
            <Suspense fallback={<LoadingFallback />}>
              <EmployeePage />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'employees/create',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.EMPLOYEES.CREATE]}>
            <Suspense fallback={<LoadingFallback />}>
              <CreateEmployee />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'create-employee',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.EMPLOYEES.CREATE]}>
            <Suspense fallback={<LoadingFallback />}>
              <CreateEmployee />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'warehouse-tq/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <WarehouseTQPage />
          </Suspense>
        ),
      },
      {
        path: 'warehouse-vn/*',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <WarehouseVNPage />
          </Suspense>
        ),
      },
      {
        path: 'warehouses/*',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.WAREHOUSES.VIEW]}>
            <Suspense fallback={<LoadingFallback />}>
              <WarehousePage />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'statistics/*',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.STATISTICS.VIEW]}>
            <Suspense fallback={<LoadingFallback />}>
              <StatisticsPage />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'cashbook',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.TRANSACTIONS.APPROVE]}>
            <Suspense fallback={<LoadingFallback />}>
              <CashbookStatistics />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: 'roles',
        element: (
          <RoleBasedRoute requiredPermissions={[PERMISSIONS.EMPLOYEES.EDIT]}>
            <Suspense fallback={<LoadingFallback />}>
              <RolePermissions />
            </Suspense>
          </RoleBasedRoute>
        ),
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
  {
    path: '/unauthorized',
    element: <Unauthorized />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
]);

export default router;
