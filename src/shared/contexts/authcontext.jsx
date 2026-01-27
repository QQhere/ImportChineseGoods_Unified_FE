import { createContext, useState, useEffect } from 'react';
import { parametersApi } from '@shared/api/parameterApi';
import { customerApi } from '@customer/api/customerApi';
import { employeeApi } from '@admin/api/employeeApi';
import { permissionApi } from '@admin/api/permissionApi';
import { isSuccess, getData } from '@shared/utils/responseHelper';

export const AuthContext = createContext({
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
  appLoading: true,
  applicableRate: 'Đang tải...',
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
    permissions: {},
  });
  const [appLoading, setAppLoading] = useState(true);
  const [applicableRate, setApplicableRate] = useState('Đang tải...');

  const getUserType = (user) => {
    if (user?.email && !user?.role) return 'customer';
    if (user?.username && user?.role) return 'employee';
    return null;
  };

  const logout = async () => {
    try {
      if (auth.userType === 'customer') {
        await customerApi.logoutCustomer();
      } else if (auth.userType === 'employee') {
        await employeeApi.logoutEmployee();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('userType');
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

  useEffect(() => {
    const verifyAuth = async () => {
      const pathname = window.location.pathname;
      const publicRoutes = ['/login', '/register', '/admin/login', '/unauthorized'];
      const isPublicRoute = publicRoutes.some((route) => pathname === route);

      const protectedRoutePrefixes = ['/customer/', '/admin/'];
      const isProtectedRoute = protectedRoutePrefixes.some((prefix) => pathname.startsWith(prefix));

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

      // Xác định loại user dựa trên localStorage hoặc route
      const storedUserType = localStorage.getItem('userType');
      const isAdminRoute = pathname.startsWith('/admin/');
      const expectedUserType = storedUserType || (isAdminRoute ? 'employee' : 'customer');

      try {
        // Gọi API phù hợp với loại user
        if (expectedUserType === 'employee') {
          const employeeRes = await employeeApi.getEmployee('me');
          if (isSuccess(employeeRes)) {
            const userData = getData(employeeRes);

            let permissions = {};
            try {
              const permRes = await permissionApi.getMyPermissions();
              if (isSuccess(permRes)) {
                const permData = getData(permRes);
                permissions = permData?.permissions || {};
              }
            } catch (permError) {
              console.error('Error loading permissions:', permError);
            }

            localStorage.setItem('userType', 'employee');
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
        } else {
          const customerRes = await customerApi.getCustomerInfo();
          if (isSuccess(customerRes)) {
            const userData = getData(customerRes);
            localStorage.setItem('userType', 'customer');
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
        }

        // Nếu API đầu tiên thất bại, thử API còn lại (fallback)
        if (expectedUserType === 'employee') {
          const customerRes = await customerApi.getCustomerInfo();
          if (isSuccess(customerRes)) {
            const userData = getData(customerRes);
            localStorage.setItem('userType', 'customer');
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
        } else {
          const employeeRes = await employeeApi.getEmployee('me');
          if (isSuccess(employeeRes)) {
            const userData = getData(employeeRes);

            let permissions = {};
            try {
              const permRes = await permissionApi.getMyPermissions();
              if (isSuccess(permRes)) {
                const permData = getData(permRes);
                permissions = permData?.permissions || {};
              }
            } catch (permError) {
              console.error('Error loading permissions:', permError);
            }

            localStorage.setItem('userType', 'employee');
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
        }

        localStorage.removeItem('userType');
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
        console.error('Auth verification error:', error);
        localStorage.removeItem('userType');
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
