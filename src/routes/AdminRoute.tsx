import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore, isAdminUser } from '../store/authStore';

export interface AdminRouteProps {
  children?: React.ReactNode;
}

/**
 * Route protection for Platform Administrator only.
 * If not authenticated, redirects to /login.
 * If authenticated but not admin, redirects to student workbench (/app/dashboard).
 */
export const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!isAdminUser(user)) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default AdminRoute;
