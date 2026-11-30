import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { seoPlugin } from './vite.seo';

export default defineConfig({
  plugins: [react(), seoPlugin()],
  // Absolute asset paths: required so 404.html still loads its styles on any URL.
  base: '/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        notFound: resolve(__dirname, '404.html'),
      },
    },
  },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
