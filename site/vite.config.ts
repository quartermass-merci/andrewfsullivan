import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // The SSR build (used only by scripts/prerender.mjs) needs no public files
  build: { copyPublicDir: !isSsrBuild },
  server: {
    port: 4321,
    host: true,
  },
  preview: {
    port: 4321,
  },
}));
