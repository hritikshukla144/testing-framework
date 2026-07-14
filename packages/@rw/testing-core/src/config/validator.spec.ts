import { describe, it, expect } from 'vitest';
import { validateConfig, validateConfigSafe } from './validator';
import type { TestConfig } from './types';

describe('Config Validator', () => {
  const validConfig: TestConfig = {
    baseURL: 'http://localhost:3000',
    selectors: {
      navigation: {
        container: 'nav',
      },
    },
    routes: {
      home: '/',
    },
  };

  it('should validate valid config', () => {
    expect(() => validateConfig(validConfig)).not.toThrow();
  });

  it('should throw for missing baseURL', () => {
    const config = { routes: { home: '/' } } as any;
    expect(() => validateConfig(config)).toThrow('baseURL');
  });

  it('should throw for invalid baseURL', () => {
    const config = { ...validConfig, baseURL: 'not-a-url' };
    expect(() => validateConfig(config)).toThrow();
  });

  it('should throw for missing home route', () => {
    const config = { baseURL: 'http://localhost:3000', selectors: {}, routes: {} } as any;
    expect(() => validateConfig(config)).toThrow('home');
  });

  it('should validate config without throwing using safe method', () => {
    const result = validateConfigSafe(validConfig);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should return errors for invalid config using safe method', () => {
    const result = validateConfigSafe({ routes: { home: '/' } } as any);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
