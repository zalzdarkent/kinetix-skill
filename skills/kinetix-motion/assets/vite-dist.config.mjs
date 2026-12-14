// Reusable Vite 8 config for building self-contained, tree-shaken Anime.js v5
// bundles into dist/ for PHP, Laravel, or static HTML servers (zero node_modules in production).
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        // Add each standalone animation entry here:
        splash: resolve(import.meta.dirname, 'assets/js/splash.js'),
      },
      output: {
        format: 'es',
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
  },
});
