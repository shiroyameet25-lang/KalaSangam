import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LanguageProvider } from './context/LanguageContext';
import { CatalogProvider } from './context/CatalogContext';
import { AuthProvider } from './context/AuthContext';
import { DealsProvider } from './context/DealsContext';
import { CommerceProvider } from './context/CommerceContext';
import { checkBackendHealth } from './services/api';
import App from './App';
import './index.css';

if (import.meta.env.DEV) {
  checkBackendHealth()
    .then((res) => {
      if (res?.success) {
        console.info(
          `KalaSangam backend connected (Supabase: ${res?.supabase?.connected ? 'OK' : 'pending'})`
        );
      } else {
        console.warn('KalaSangam backend health check returned unexpected response:', res);
      }
    })
    .catch((err) => {
      console.error('KalaSangam backend connection failed:', err?.message || err);
    });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <CatalogProvider>
        <AuthProvider>
          <DealsProvider>
            <CommerceProvider>
              <App />
            </CommerceProvider>
          </DealsProvider>
        </AuthProvider>
      </CatalogProvider>
    </LanguageProvider>
  </StrictMode>
);
