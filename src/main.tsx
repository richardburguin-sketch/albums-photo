import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';
import './i18n';
import './ui/brand/tokens.css';
import './styles.css';
import { App } from './app/App';

// The "Dédoublonnage automatique" setting of 0.4.1 is gone (decision D-13): forget its key
try {
  localStorage.removeItem('ambrea.dedupe');
} catch {
  // Storage unavailable: nothing to clean
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
