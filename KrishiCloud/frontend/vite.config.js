// Name: Pritesh Bagul (123B1D038)
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Dev proxy: /api/* → Node.js backend on localhost:5000
      '/api': {
        target: 'http://localhost:1111',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
