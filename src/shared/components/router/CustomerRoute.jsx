import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '@shared/contexts/authcontext';

const CustomerRoute = ({ children }) => {
  const { auth } = useContext(AuthContext);

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (auth.userType !== 'customer') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default CustomerRoute;
