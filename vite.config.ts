import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

export const alias = {
  '@app': src('app'),
  '@features': src('features'),
  '@shared': src('shared'),
};

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  server: { host: '0.0.0.0', port: 8080 },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
});
