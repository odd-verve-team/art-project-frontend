import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { healthApi } from '@/services/api';
import { initSessionSync } from '@/store/sessionSync';
import App from './App.tsx';
import './index.css';

async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const { worker } = await import('./mocks/browser');
    return worker.start();
  }
}

enableMocking().then(() => {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') {
    void healthApi.ping().catch(() => undefined);
  }

  initSessionSync();

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
