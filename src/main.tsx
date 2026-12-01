import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/xp-layer.css';
import './styles/xp-tokens.css';
import './styles/global.css';
import './styles/apps.css';
import './components/ui/ui.css';
import { Desktop } from './components/Desktop';
import { reloadForNewBuild } from './lib/staleBuild';

// A preload of the old build's files failed after a deploy: load the new build.
window.addEventListener('vite:preloadError', (e) => {
  if (reloadForNewBuild()) e.preventDefault();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Desktop />
  </StrictMode>,
);
