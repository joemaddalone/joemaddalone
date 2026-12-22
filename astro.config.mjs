// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import icon from "astro-icon";

import mdx from '@astrojs/mdx';

import react from '@astrojs/react';

import expressiveCode from 'astro-expressive-code';

import tailwindcss from '@tailwindcss/vite';

/**
 * Serve `public/<dir>/index.html` for directory URLs in `astro dev`
 * (matching static host / GitHub Pages behavior).
 * @returns {import('vite').Plugin}
 */
function servePublicDirIndex() {
  return {
    name: 'serve-public-dir-index',
    configureServer(server) {
      const publicDir = path.resolve(server.config.publicDir);
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next();
        }
        let url;
        try {
          url = new URL(req.url, 'http://localhost');
        } catch {
          return next();
        }
        if (url.pathname === '/') {
          return next();
        }
        let decodedPath;
        try {
          decodedPath = decodeURIComponent(url.pathname);
        } catch {
          return next();
        }
        const indexPath = path.resolve(publicDir, '.' + decodedPath, 'index.html');
        if (!indexPath.startsWith(publicDir + path.sep)) {
          return next();
        }
        if (fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
          if (!url.pathname.endsWith('/')) {
            res.statusCode = 302;
            res.setHeader('Location', `${url.pathname}/${url.search}`);
            res.end();
            return;
          }
          req.url = `${url.pathname}index.html${url.search}`;
        }
        next();
      });
    },
  };
}

// https://astro.build/config
export default defineConfig({
  integrations: [expressiveCode({
    themes: ['snazzy-light'],
  }), mdx(), react(), icon()],

  markdown: {
    shikiConfig: {
      theme: 'snazzy-light',
    },
  },

  site: 'https://joemaddalone.com',

  vite: {
    plugins: [tailwindcss(), servePublicDirIndex()],
  },
});
