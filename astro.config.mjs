import { defineConfig } from 'astro/config';

// Served at https://shwetai50.github.io/portfolio/
// If the repository is renamed, change `base` to match the new name.
export default defineConfig({
  site: 'https://shwetai50.github.io',
  base: '/portfolio',
  trailingSlash: 'ignore',
});
