import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';

const AdminRoute = ({ children }) => {
  const { auth } = useContext(AuthContext);

  if (!auth.isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (auth.userType !== 'employee') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default AdminRoute;
