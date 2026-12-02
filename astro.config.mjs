import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import legacyRedirects from './src/integrations/legacy-redirects';

export default defineConfig({
  site: 'https://anyuan.github.io',
  trailingSlash: 'always',
  integrations: [
    sitemap(),
    legacyRedirects(),
  ],
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
    },
  },
});
