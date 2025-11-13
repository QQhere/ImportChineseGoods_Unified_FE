import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { AuthWrapper } from '@shared/contexts/authcontext';
import ErrorBoundary from '@shared/components/ErrorBoundary';
import router from './routes';
import './assets/styles/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthWrapper>
        <RouterProvider router={router} />
      </AuthWrapper>
    </ErrorBoundary>
  </StrictMode>
);
