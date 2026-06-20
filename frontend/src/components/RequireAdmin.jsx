import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/auth.store';

export default function RequireAdmin({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/products" replace />;
  }

  return children;
}
