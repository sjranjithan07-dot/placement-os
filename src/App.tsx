import React from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import AppRoutes from './routes';
import { SmoothScrollProvider } from './providers/SmoothScrollProvider';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PlacementCopilot } from './components/common/PlacementCopilot';

const CopilotOnAllowedRoutes: React.FC = () => {
  const location = useLocation();
  const isAllowed = (location.pathname === '/' || location.pathname.startsWith('/app')) && !location.pathname.startsWith('/app/admin');
  if (!isAllowed) return null;
  return <PlacementCopilot />;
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

