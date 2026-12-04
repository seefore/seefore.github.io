import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

// The product, at the version product-version names: scripts/product.mjs puts it there.
const PRODUCT = fileURLToPath(new URL('./product', import.meta.url));

export default defineConfig({
  site: 'https://seefore.dev',
  // Every page is a folder with an index.html, and its address ends with a slash.
  trailingSlash: 'always',
  // The map of the site names every page of it, and the demo, which is the product's own build.
  integrations: [react(), sitemap({ customPages: ['https://seefore.dev/demo/'], filter: (page) => !page.includes('/404') })],
  markdown: {
    // Code takes its colours from the names in src/styles/site.css, which take them from the product's theme.
    shikiConfig: { theme: 'css-variables' },
  },
  vite: {
    resolve: {
      alias: { '@product': PRODUCT },
      // One copy of each package the product's parts use: this site's, not the product's own.
      dedupe: ['react', 'react-dom', 'react-router', 'react-router-dom', 'lucide-react'],
    },
  },
});
