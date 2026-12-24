import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The live server opens the inbox at /admin. This does the same in development.
const adminPage = {
  name: 'admin-page',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/admin') req.url = '/admin.html';
      next();
    });
  },
};

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), adminPage],
  server: { port: 5173, proxy: { '/api': 'http://localhost:5050' } },
  build: isSsrBuild ? {} : { rollupOptions: { input: { main: 'index.html', admin: 'admin.html' } }, chunkSizeWarningLimit: 800 },
}));
