import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 60_000,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'tests/**/*.test.ts'],
    coverage: {
      // Ratchet medido 22/12/2026 no nascimento (src/App.tsx + src/lib/**):
      // local 96,13/89,57/95,86/97,38. Piso abaixo do medido com margem
      // para variação de ambiente; meta: subir sempre.
      thresholds: { statements: 95, branches: 88, functions: 94, lines: 96 },
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/lib/**', 'src/App.tsx'],
    },
  },
});
