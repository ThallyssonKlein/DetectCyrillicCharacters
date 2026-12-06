import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

// layout.tsx is left out: it only holds metadata and the <html> wrapper, which cannot be rendered in a test.
const COVERED_FILES = "{app,components,hooks,lib}/**/*.{ts,tsx}";
const MINIMUM_COVERAGE_PERCENT = 80;
// Claude skills ship their own node:test suites, which Jest cannot run.
const TOOLING_DIRECTORY = "<rootDir>/.claude/";

export default createJestConfig({
  testEnvironment: "jsdom",
  resetMocks: true,
  testPathIgnorePatterns: [TOOLING_DIRECTORY],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // Aliases must match tsconfig.json "paths" and package.json "imports".
  moduleNameMapper: {
    "^#app/(.*)$": "<rootDir>/app/$1",
    "^#components/(.*)$": "<rootDir>/components/$1",
    "^#hooks/(.*)$": "<rootDir>/hooks/$1",
    "^#lib/(.*)$": "<rootDir>/lib/$1",
  },
  coverageProvider: "v8",
  collectCoverageFrom: [COVERED_FILES, "!app/layout.tsx"],
  // A glob key applies the threshold to each file, not to the project average.
  coverageThreshold: {
    [`./${COVERED_FILES}`]: {
      statements: MINIMUM_COVERAGE_PERCENT,
      branches: MINIMUM_COVERAGE_PERCENT,
      functions: MINIMUM_COVERAGE_PERCENT,
      lines: MINIMUM_COVERAGE_PERCENT,
    },
  },
});
