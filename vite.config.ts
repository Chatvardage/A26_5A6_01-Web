import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { pluginClientWeb } from './config/pluginClientWeb';

const racine = fileURLToPath(new URL('.', import.meta.url));
const entree = (chemin: string) => fileURLToPath(new URL(chemin, import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    pluginClientWeb({ racine, urlApi: process.env.CHATVARDAGE_API_URL || undefined }),
  ],
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        index: entree('./index.html'),
        connexion: entree('./app/connexion/index.html'),
        telechargement: entree('./telechargement/index.html'),
        guide: entree('./guide-beta.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/types/**', 'client/**'],
      thresholds: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
  },
});
