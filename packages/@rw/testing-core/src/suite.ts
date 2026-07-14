import { test as baseTest, expect as baseExpect, type Page } from '@playwright/test';
import type { TestConfig } from './config/types';
import { validateConfig } from './config/validator';

/**
 * Extended test type with config and page objects
 */
export interface TestFixtures {
  config: TestConfig;
}

/**
 * Creates a test suite with the provided configuration
 * @param config The test configuration
 * @returns Object containing test, expect, and config
 */
export function createTestSuite(config: TestConfig) {
  // Validate the configuration
  validateConfig(config);

  // Create extended test with config fixture
  const test = baseTest.extend<TestFixtures>({
    config: async ({}, use) => {
      await use(config);
    },
  });

  return {
    test,
    expect: baseExpect,
    config,
  };
}

/**
 * Type for the test function returned by createTestSuite
 */
export type TestType = ReturnType<typeof createTestSuite>['test'];

/**
 * Type for the expect function returned by createTestSuite
 */
export type ExpectType = ReturnType<typeof createTestSuite>['expect'];
