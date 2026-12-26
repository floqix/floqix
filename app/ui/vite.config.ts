import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative asset paths, because Electron loads dist/index.html from disk.
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  build: {
    // A source map beside the page's bundle in dist/, so the e2e tests' coverage counts
    // the lines of the files the page is built from (see "Coverage" in e2e/CLAUDE.md), and
    // DevTools shows those files. The installers leave it out (see electron-builder.ts).
    sourcemap: true,
  },
});
