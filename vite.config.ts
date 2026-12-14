import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5173,
    strictPort: true, // fail fast if 5173 is taken — don't silently move to 5174
    open: false,
    proxy: {
      // Institutional APIs and Spring Boot Notifications
      '/api/institutional': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/api/institutions': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/api/cohorts': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/api/drives': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/api/applications': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/api/feedback': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/api/admin/summary': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/api/offers': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
      },
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (
              id.includes('/react/') ||
              id.includes('/react-dom/') ||
              id.includes('/react-router') ||
              id.includes('\\react\\') ||
              id.includes('\\react-dom\\') ||
              id.includes('\\react-router')
            ) {
              return 'vendor-react';
            }
            if (id.includes('framer-motion')) {
              return 'vendor-framer';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
          }
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
});
