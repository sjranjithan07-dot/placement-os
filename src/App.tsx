import React, { Suspense, lazy } from 'react';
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

