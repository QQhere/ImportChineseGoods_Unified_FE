import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';

const RoleBasedRoute = ({ children, allowedRoles = [] }) => {
  const { auth } = useContext(AuthContext);

  if (!auth.isAuthenticated) {
    return <Navigate to="/auth/employee/login" replace />;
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
