/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages publica em https://<usuario>.github.io/cabe-no-tempo/
// Em desenvolvimento e nos testes E2E locais, usamos a raiz.
const base = process.env.PAGES_BASE ?? '/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    reporters: ['default', 'junit'],
    outputFile: { junit: './reports/unit/junit.xml' },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      reportsDirectory: './reports/coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}', 'src/vite-env.d.ts'],
      thresholds: {
        // Regras de negócio são o maior risco do produto: exigimos 100%.
        'src/domain/**': { statements: 100, branches: 100, functions: 100, lines: 100 },
        statements: 90,
        branches: 85,
        functions: 90,
        lines: 90,
      },
    },
  },
});
