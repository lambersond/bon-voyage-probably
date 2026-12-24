import nextJest from 'next/jest.js'
import type { Config } from 'jest'

const createJestConfig = nextJest({
  dir: './',
})

// Dependencies Jest (CommonJS) can't load untransformed. Most only ship ES
// modules: Postgres.js, and Better Auth with what it pulls in. PGlite has a
// CommonJS build, but that build loads Node's modules with import(). A scope
// such as '@noble' covers all its packages.
const TRANSFORMED_PACKAGES = [
  '@better-auth',
  '@electric-sql',
  '@noble',
  'better-auth',
  'jose',
  'kysely',
  'nanostores',
  'postgres',
  'rou3',
]

const config: Config = {
  coverageProvider: 'v8',
  collectCoverageFrom: ['src/**/*.{ts,tsx}'],
  coveragePathIgnorePatterns: [
    String.raw`\.d\.ts$`,
    'index.ts',
    // Draws with WebGL, which jsdom does not have. Checked in a real browser.
    'src/game/deck/(bubbles|deck-scene|ship-layer|textures).ts',
    'src/server/db/migrate.ts',
    'src/test-utils/',
    'types.ts',
    'types/',
  ],
  coverageDirectory: 'coverage',
  // No HTML report: ESLint would lint the scripts inside it.
  coverageReporters: ['text', 'lcovonly', 'clover', 'json-summary'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  clearMocks: true,
  testEnvironment: 'jsdom',
  // Looking up a global is slow inside Jest's sandbox, and the game rules use
  // Math millions of times. This makes the core tests about four times faster.
  sandboxInjectedGlobals: ['Math'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  modulePaths: ['<rootDir>/src'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
}

// next/jest ignores all of node_modules (except Next's own transpiled packages)
// and only lets custom transformIgnorePatterns be appended, which can't
// un-ignore a package. Prefix its node_modules patterns with a lookahead so
// files inside TRANSFORMED_PACKAGES never match and get transformed by SWC.
const transformedPaths = TRANSFORMED_PACKAGES.map(name =>
  name.replaceAll('/', String.raw`[\\/]`),
).join('|')
const skipTransformedPackages = String.raw`^(?!.*[\\/]node_modules[\\/](?:${transformedPaths})[\\/])`

export default async function jestConfig(): Promise<Config> {
  const nextJestConfig = await createJestConfig(config)()

  return {
    ...nextJestConfig,
    transform: {
      ...nextJestConfig.transform,
      // PGlite's CommonJS build ends in .cjs, which next/jest leaves out.
      [String.raw`\.cjs$`]: 'next/dist/build/swc/jest-transformer',
    },
    transformIgnorePatterns: nextJestConfig.transformIgnorePatterns?.map(
      pattern =>
        pattern.includes('node_modules')
          ? `${skipTransformedPackages}.*${pattern}`
          : pattern,
    ),
  }
}
