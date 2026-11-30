import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Title, description and share image from Sanity's Site Settings (snapshotted in cms.json). */
function siteSettings(): Plugin {
  return {
    name: 'site-settings',
    transformIndexHtml(html) {
      const { settings } = JSON.parse(readFileSync('src/content/cms.json', 'utf8'));
      if (!settings) return html;
      let out = html;
      if (settings.title) out = out.replace(/<title>.*<\/title>/, `<title>${escape(settings.title)}</title>`);
      if (settings.description)
        out = out.replace(/(<meta name="description" content=")[^"]*/, `$1${escape(settings.description)}`);
      if (settings.shareImage)
        out = out.replace('</head>', `  <meta property="og:image" content="${escape(settings.shareImage)}" />\n  </head>`);
      return out;
    },
  };
}

export default defineConfig({
  plugins: [react(), siteSettings()],
  base: '/',
  // Keep Vite's hashed bundles apart from the site's own /assets folder.
  build: { assetsDir: 'static' },
  css: {
    // XP.css ships a couple of selectors lightningcss rejects (`::before:not(...)`);
    // skip those rules instead of failing the build.
    lightningcss: { errorRecovery: true },
  },
});
