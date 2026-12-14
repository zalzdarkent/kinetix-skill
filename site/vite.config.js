import { defineConfig } from 'vite';
import editor from '@animatorkit/editor/vite';

export default defineConfig({
  base: './',
  plugins: [editor()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
