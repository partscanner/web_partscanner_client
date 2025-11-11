import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import App from './app/App.tsx';
import HealthGate from './app/HealthGate.tsx';
import './index.css';
import i18n from './i18n/config'; // Import i18n instance (not side-effect)
import { initGTM } from './utils/gtm'; // Import GTM initializer

// Initialize GTM as early as possible
initGTM();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <HealthGate>
        <App />
      </HealthGate>
    </I18nextProvider>
  </StrictMode>
);
