import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standalone Rider Delivery Portal Vite Configuration
// Runs isolated on Port 3002 (e.g. http://localhost:3002 or https://riderportal.com)
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'rider-html-rewrite',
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
            req.url = '/rider.html';
          }
          next();
        });
      },
    },
  ],
  server: {
    port: 3002,
    strictPort: true,
    watch: {
      ignored: ['**/dist/**', '**/dist-rms/**', '**/dist-rider/**', '**/.git/**'],
    },
  },
  build: {
    outDir: 'dist-rider',
    rollupOptions: {
      input: {
        rider: 'rider.html',
      },
    },
  },
});
