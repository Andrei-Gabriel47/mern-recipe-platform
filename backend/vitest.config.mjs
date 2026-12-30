import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',

    include: [
      '__tests__/**/*.test.mjs'
    ],

    fileParallelism: false,

    testTimeout: 30000,

    hookTimeout: 120000
  }
});