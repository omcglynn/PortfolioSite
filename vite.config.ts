import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/',
  // Keep Vite's hashed bundles apart from the site's own /assets folder.
  build: { assetsDir: 'static' },
  css: {
    // XP.css ships a couple of selectors lightningcss rejects (`::before:not(...)`);
    // skip those rules instead of failing the build.
    lightningcss: { errorRecovery: true },
  },
});
