/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts?(x)'],
  setupFiles: ['<rootDir>/tests/polyfills.ts'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  transform: { '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.jest.json', diagnostics: true }] },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/tests/mocks/style.cjs',
    // import.meta.env is Vite-only; Jest gets a plain stub for the one module that reads it.
    '^(\\.\\./)+lib/config$': '<rootDir>/tests/mocks/config.ts',
  },
  clearMocks: true,
};
