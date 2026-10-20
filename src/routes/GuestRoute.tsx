import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

/**
 * GuestRoute — inverse of ProtectedRoute.
 * If the user is already authenticated, redirect them to the dashboard.
 * Used to prevent logged-in users from seeing /login, /register, etc.
 */
export const GuestRoute: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const token = localStorage.getItem('placement_os_token');

  if (isAuthenticated && token) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <Outlet />;
};

export default GuestRoute;
