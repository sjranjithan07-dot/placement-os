import React, { Suspense, lazy, useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { BrowserRouter, useLocation } from 'react-router-dom';
import AppRoutes from './routes';
import { SmoothScrollProvider } from './providers/SmoothScrollProvider';
import { ErrorBoundary } from './components/common/ErrorBoundary';

const PlacementCopilot = lazy(() =>
  import('./components/common/PlacementCopilot').then((m) => ({ default: m.PlacementCopilot }))
);

const CopilotOnAllowedRoutes: React.FC = () => {
  const location = useLocation();
  const path = location.pathname.toLowerCase();
  const isExcluded =
    path.includes('login') ||
    path.includes('signin') ||
    path.includes('register') ||
    path.includes('auth') ||
    path.includes('forgot') ||
    path.includes('reset') ||
    path.startsWith('/admin') ||
    path.startsWith('/app/admin') ||
    path.startsWith('/onboarding') ||
    path.includes('/live-interview');
  if (isExcluded) return null;
  return (
    <Suspense fallback={null}>
      <PlacementCopilot />
    </Suspense>
  );
};

export const App: React.FC = () => {
  useEffect(() => {
    if (window.location.pathname.includes('/callback')) {
      return;
    }
    const token = localStorage.getItem('placement_os_token');
    if (token) {
      void useAuthStore.getState().verifySession();
    } else {
      useAuthStore.getState().logout();
    }
  }, []);

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <SmoothScrollProvider>
          <AppRoutes />
          <CopilotOnAllowedRoutes />
        </SmoothScrollProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default App;

