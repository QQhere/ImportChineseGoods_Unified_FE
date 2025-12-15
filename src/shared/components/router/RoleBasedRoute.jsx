import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { AuthContext } from '@shared/contexts/authcontext';

const RoleBasedRoute = ({ children, allowedRoles = [] }) => {
  const { auth, appLoading } = useContext(AuthContext);

  // Wait for auth verification to complete before making routing decisions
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

  if (allowedRoles.length > 0 && !allowedRoles.includes(auth.user.role)) {
    return <Navigate to="/admin/overview" replace />;
  }

  return children;
};

export default RoleBasedRoute;
