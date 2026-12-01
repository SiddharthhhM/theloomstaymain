import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fontPreloadPlugin, seoPlugin } from './vite.seo';

export default defineConfig({
  plugins: [react(), seoPlugin(), fontPreloadPlugin()],
  // Absolute asset paths: required so 404.html still loads its styles on any URL.
  base: '/',
  build: {
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom'] } },
      input: {
        main: resolve(__dirname, 'index.html'),
        notFound: resolve(__dirname, '404.html'),
      },
    },
  },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
