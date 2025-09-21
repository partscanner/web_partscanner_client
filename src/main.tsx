import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.tsx';
import HealthGate from './app/HealthGate.tsx';
import './index.css';
import './i18n/config';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HealthGate>
      <App />
    </HealthGate>
  </StrictMode>
);
