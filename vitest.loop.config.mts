import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/tools/agnostic-loop/**/*.test.ts'],
    // Integration tests launch fresh Node and Git processes for public commands.
    testTimeout: 60_000,
  },
});
