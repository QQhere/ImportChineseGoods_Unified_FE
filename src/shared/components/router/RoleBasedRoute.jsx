import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { AuthContext } from '@shared/contexts/authcontext';

const RoleBasedRoute = ({ children, requiredPermissions = [], requireAll = false }) => {
  const { auth, appLoading } = useContext(AuthContext);

  if (appLoading) {
    return (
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
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (auth.userType !== 'employee') {
    return <Navigate to="/unauthorized" replace />;
  }

  if (requiredPermissions.length > 0) {
    const permissions = auth.permissions || {};
    const isAdmin = auth.user?.role === 'admin';

    if (!isAdmin) {
      const hasAccess = requireAll
        ? requiredPermissions.every((p) => permissions[p] === true)
        : requiredPermissions.some((p) => permissions[p] === true);

      if (!hasAccess) {
        return <Navigate to="/admin/overview" replace />;
      }
    }
  }

  return children;
};

export default RoleBasedRoute;
