import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/xp-layer.css';
import './styles/xp-tokens.css';
import './styles/global.css';
import './styles/apps.css';
import './components/ui/ui.css';
import { Desktop } from './components/Desktop';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Desktop />
  </StrictMode>,
);
