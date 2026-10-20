import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore, isAdminUser } from '../store/authStore';
import AccessDeniedPage from '../pages/error/AccessDeniedPage';

export interface AdminRouteProps {
  children?: React.ReactNode;
}

/**
 * Route protection for Platform Administrator only.
 * 1. If unauthenticated, redirects to /login.
 * 2. On route entry, verifies session and verified server role with backend /api/auth/me.
 * 3. If authenticated user does not have administrative privileges, renders AccessDeniedPage (HTTP 403).
 * 4. Only verified administrators are allowed into admin portal routes.
 */
export const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { isAuthenticated, user, verifySession } = useAuthStore();
  const location = useLocation();
  const [isValidating, setIsValidating] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const checkAuthorization = async () => {
      const token = localStorage.getItem('placement_os_token');
      if (!token) {
        if (isMounted) setIsValidating(false);
        return;
      }
      try {
        await verifySession();
      } catch {
        // Fallback to existing state if network glitch
      } finally {
        if (isMounted) setIsValidating(false);
      }
    };

    checkAuthorization();
    return () => {
      isMounted = false;
    };
  }, [verifySession]);

  // Prevent flash of admin layout while verifying credentials
  if (isValidating) {
    return (
      <div className="min-h-screen w-full bg-[#F8FAFC] dark:bg-[#050811] flex flex-col items-center justify-center p-4">
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-[#0B1528] border border-slate-200 dark:border-white/10 shadow-lg text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span className="material-symbols-outlined animate-spin text-[#0070AD] text-xl">
            progress_activity
          </span>
          <span>Verifying administrator clearance...</span>
        </div>
      </div>
    );
  }

  // Not signed in: redirect to login
  if (!isAuthenticated || !localStorage.getItem('placement_os_token')) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Signed in as normal student: show Access Denied view
  if (!isAdminUser(user)) {
    return <AccessDeniedPage />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default AdminRoute;

