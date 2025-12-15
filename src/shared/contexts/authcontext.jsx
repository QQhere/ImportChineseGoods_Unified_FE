import { createContext, useState, useEffect } from 'react';
import { parametersApi } from '@shared/api/parameterApi';
import { customerApi } from '@customer/api/customerApi';
import { employeeApi } from '@admin/api/employeeApi';
import { permissionApi } from '@admin/api/permissionApi';
import { isSuccess, getData } from '@shared/utils/responseHelper';

// Khởi tạo AuthContext - Unified cho cả Customer và Employee
export const AuthContext = createContext({
  isAuthenticated: false,
  userType: null, // 'customer' | 'employee'
  user: {
    id: '',
    name: '',
    avatar: '',
    // Customer fields
    email: '',
    // Employee fields
    username: '',
    role: '',
  },
  permissions: {}, // Permissions dạng map: { "orders.view": true, ... }
  appLoading: true,
  applicableRate: 'Đang tải...', // Chỉ cho customer
  setAuth: () => {},
  setAppLoading: () => {},
  logout: () => {},
});

export const AuthWrapper = (props) => {
  const [auth, setAuth] = useState({
    isAuthenticated: false,
    userType: null,
    user: {
      id: '',
      name: '',
      avatar: '',
      email: '',
      username: '',
      role: '',
    },
    permissions: {}, // Permissions dạng map: { "orders.view": true, ... }
  });
  const [appLoading, setAppLoading] = useState(true);
  const [applicableRate, setApplicableRate] = useState('Đang tải...');

  // Detect user type based on user object
  const getUserType = (user) => {
    if (user?.email && !user?.role) return 'customer';
    if (user?.username && user?.role) return 'employee';
    return null;
  };

  // Logout function - Call backend to clear HTTP-only cookie
  const logout = async () => {
    try {
      // Determine which logout endpoint to call based on current userType
      if (auth.userType === 'customer') {
        await customerApi.logoutCustomer();
      } else if (auth.userType === 'employee') {
        await employeeApi.logoutEmployee();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear auth state regardless of API call result
      setAuth({
        isAuthenticated: false,
        userType: null,
        user: {
          id: '',
          name: '',
          avatar: '',
          email: '',
          username: '',
          role: '',
        },
        permissions: {},
      });
    }
  };

  // Load applicable rate for customer
  useEffect(() => {
    if (auth.isAuthenticated && auth.userType === 'customer') {
      parametersApi
        .getByType('applicable_rate')
        .then((res) => {
          if (isSuccess(res)) {
            const data = getData(res);
            setApplicableRate(data?.parameter?.value || 'Đang tải...');
          } else {
            console.error('Lấy thông tin tỷ giá thất bại:', res?.message || 'error');
          }
        })
        .catch((err) => {
          console.error('Error fetching exchange rate:', err);
        });
    }
  }, [auth.isAuthenticated, auth.userType]);

  // Check authentication on mount by verifying cookie with server
  useEffect(() => {
    const verifyAuth = async () => {
      // Skip auth verification for public routes and routes that should not trigger auth
      const pathname = window.location.pathname;
      const publicRoutes = ['/login', '/register', '/admin/login', '/unauthorized'];
      const isPublicRoute = publicRoutes.some((route) => pathname === route);

      // Define valid route prefixes that should trigger auth verification
      const protectedRoutePrefixes = ['/customer/', '/admin/'];
      const isProtectedRoute = protectedRoutePrefixes.some((prefix) => pathname.startsWith(prefix));

      // Skip auth verification if:
      // 1. It's a public route (login, register, etc.)
      // 2. It's NOT a protected route (meaning it's likely a 404 or other non-auth route)
      if (isPublicRoute || !isProtectedRoute) {
        setAuth({
          isAuthenticated: false,
          userType: null,
          user: {
            id: '',
            name: '',
            avatar: '',
            email: '',
            username: '',
            role: '',
          },
          permissions: {},
        });
        setAppLoading(false);
        return;
      }

      try {
        // Try customer auth first
        const customerRes = await customerApi.getCustomerInfo();
        if (isSuccess(customerRes)) {
          const userData = getData(customerRes);
          setAuth({
            isAuthenticated: true,
            userType: 'customer',
            user: {
              id: userData?.customer?.id,
              name: userData?.customer?.name,
              email: userData?.customer?.email,
              avatar: userData?.customer?.avatar,
            },
          });
          setAppLoading(false);
          return;
        }

        // Customer auth failed, try employee auth
        const employeeRes = await employeeApi.getEmployee('me');
        if (isSuccess(employeeRes)) {
          const userData = getData(employeeRes);

          // Load permissions for employee - now returns map format
          let permissions = {};
          try {
            const permRes = await permissionApi.getMyPermissions();
            if (isSuccess(permRes)) {
              const permData = getData(permRes);
              // permissions is now a map: { "orders.view": true, ... }
              permissions = permData?.permissions || {};
            }
          } catch (permError) {
            console.error('Error loading permissions:', permError);
          }

          setAuth({
            isAuthenticated: true,
            userType: 'employee',
            user: {
              id: userData?.employee?.id,
              name: userData?.employee?.name,
              username: userData?.employee?.username,
              avatar: userData?.employee?.avatar,
              role: userData?.employee?.role,
            },
            permissions,
          });
          setAppLoading(false);
          return;
        }

        // Both auth checks failed, user is not authenticated
        setAuth({
          isAuthenticated: false,
          userType: null,
          user: {
            id: '',
            name: '',
            avatar: '',
            email: '',
            username: '',
            role: '',
          },
          permissions: {},
        });
        setAppLoading(false);
      } catch (error) {
        // Network error or other exception
        console.error('Auth verification error:', error);
        setAuth({
          isAuthenticated: false,
          userType: null,
          user: {
            id: '',
            name: '',
            avatar: '',
            email: '',
            username: '',
            role: '',
          },
          permissions: {},
        });
        setAppLoading(false);
      }
    };

    verifyAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        auth,
        setAuth,
        appLoading,
        setAppLoading,
        applicableRate,
        logout,
      }}
    >
      {props.children}
    </AuthContext.Provider>
  );
};
