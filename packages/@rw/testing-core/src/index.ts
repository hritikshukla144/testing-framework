// Configuration
export { defineTestConfig, mergeConfigs } from './config/loader';
export { validateConfig, validateConfigSafe } from './config/validator';
export type {
  TestConfig,
  NavigationSelectors,
  AuthSelectors,
  FormSelectors,
  TestUser,
  SelectorMap,
} from './config/types';

// Page Objects
export { BasePage } from './page-objects/base';

// Test Suite
export { createTestSuite } from './suite';
export type { TestFixtures, TestType, ExpectType } from './suite';

// Re-export Playwright types for convenience
export type { Page, Locator } from '@playwright/test';
