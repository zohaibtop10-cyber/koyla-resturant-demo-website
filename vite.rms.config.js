import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standalone Restaurant Management System (RMS) Vite Configuration
// Runs completely isolated on Port 3001 (e.g. http://localhost:3001 or https://restaurantsystemmanagement.com)
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'rms-html-rewrite',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const pathname = (req.url || '/').split('?')[0];
          if (
            pathname === '/' ||
            (!pathname.includes('.') &&
              !pathname.startsWith('/@') &&
              !pathname.startsWith('/src/') &&
              !pathname.startsWith('/node_modules/'))
          ) {
            req.url = '/rms.html';
          }
          next();
        });
      },
    },
  ],
  server: {
    port: 3001,
    strictPort: true,
    watch: {
      ignored: ['**/dist/**', '**/dist-rms/**', '**/dist-rider/**', '**/.git/**'],
    },
  },
  build: {
    outDir: 'dist-rms',
    rollupOptions: {
      input: {
        rms: 'rms.html',
      },
    },
  },
});
