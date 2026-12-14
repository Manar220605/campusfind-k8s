import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The browser only talks to the Vite server (port 5173).
// Every request starting with /api is forwarded to the Express backend,
// so the frontend never needs to know the backend URL or deal with CORS.
const backend = {
  '/api': {
    target: 'http://localhost:5000',
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: backend },
  preview: { port: 4173, proxy: backend },
});
