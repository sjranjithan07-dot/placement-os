import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore, isAdminUser, isCandidateOnboarded } from '../store/authStore';
import { useUserStore } from '../store/userStore';

export interface ProtectedRouteProps {
  children?: React.ReactNode;
}

/**
 * Route protection wrapper.
 * 1. Redirects unauthenticated visitors to /login.
 * 2. If a candidate has not completed the 6 onboarding steps, enforces completion at /onboarding.
 * 3. Admins or already-calibrated students are granted direct entry.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  const { profile } = useUserStore();
  const location = useLocation();

  const token = localStorage.getItem('placement_os_token');

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Enforce onboarding for uncalibrated candidates attempting to access workbench routes
  if (location.pathname !== '/onboarding' && !isAdminUser(user) && !isCandidateOnboarded(user, profile)) {
    return <Navigate to="/onboarding" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
