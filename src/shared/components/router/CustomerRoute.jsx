import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { AuthContext } from '@shared/contexts/authcontext';

const CustomerRoute = ({ children }) => {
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
    return <Navigate to="/login" replace />;
  }

  if (auth.userType !== 'customer') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default CustomerRoute;
