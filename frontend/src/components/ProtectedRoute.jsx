import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

// Protects routes based on authentication token and optional role restrictions
function ProtectedRoute({ children, allowedRoles }) {
  const { token, role } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Non-doctor users attempting to access /doctor are redirected to /my-appointments
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}

export default ProtectedRoute;
