import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

export function RequireCustomer({ children }) {
  const { customer, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner label="Verifying session..." />;
  if (!customer) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

export function RequireAdmin({ children }) {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner label="Verifying administrator session..." />;
  if (!admin) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}
