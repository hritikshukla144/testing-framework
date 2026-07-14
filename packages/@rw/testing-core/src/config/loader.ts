import type { TestConfig } from './types';

/**
 * Helper function to define a test configuration with type safety
 * @param config The test configuration object
 * @returns The same configuration object with type checking
 */
export function defineTestConfig(config: TestConfig): TestConfig {
  return config;
}

/**
 * Merges multiple configuration objects together
 * Later configs override earlier ones
 */
export function mergeConfigs(...configs: Partial<TestConfig>[]): TestConfig {
  return configs.reduce((merged, config) => ({
    ...merged,
    ...config,
    selectors: {
      ...merged.selectors,
      ...config.selectors,
    },
    routes: {
      ...merged.routes,
      ...config.routes,
    },
    fixtures: {
      ...merged.fixtures,
      ...config.fixtures,
    },
    settings: {
      ...merged.settings,
      ...config.settings,
    },
  }), {} as TestConfig);
}
