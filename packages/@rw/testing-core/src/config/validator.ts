import { z } from 'zod';
import type { TestConfig } from './types';

const navigationSelectorsSchema = z.object({
  container: z.string(),
  logo: z.string().optional(),
  menuItems: z.string().optional(),
  loginLink: z.string().optional(),
  registerLink: z.string().optional(),
  logoutLink: z.string().optional(),
  profileLink: z.string().optional(),
  homeLink: z.string().optional(),
});

const authFormSchema = z.object({
  selector: z.string().optional(),
  email: z.string(),
  password: z.string(),
  submitButton: z.string(),
  errorMessage: z.string().optional(),
});

const authSelectorsSchema = z.object({
  loginForm: authFormSchema.optional(),
  registerForm: authFormSchema.extend({
    username: z.string().optional(),
  }).optional(),
  settings: z.object({
    logoutButton: z.string().optional(),
  }).optional(),
});

const testConfigSchema = z.object({
  baseURL: z.string().url(),
  selectors: z.object({
    navigation: navigationSelectorsSchema.optional(),
    auth: authSelectorsSchema.optional(),
  }).passthrough(),
  routes: z.object({
    home: z.string(),
  }).catchall(z.string()),
  fixtures: z.object({
    user: z.function().returns(z.any()).optional(),
  }).catchall(z.function().returns(z.any())).optional(),
  settings: z.object({
    timeouts: z.object({
      navigation: z.number().optional(),
      action: z.number().optional(),
      expect: z.number().optional(),
    }).optional(),
    retries: z.number().optional(),
    parallel: z.boolean().optional(),
  }).optional(),
  debug: z.object({
    globalName: z.string().optional(),
    methods: z.array(z.string()).optional(),
  }).optional(),
});

/**
 * Validates a test configuration object
 * @param config The configuration to validate
 * @throws Error if configuration is invalid
 */
export function validateConfig(config: unknown): asserts config is TestConfig {
  try {
    testConfigSchema.parse(config);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('\n');
      throw new Error(`Invalid test configuration:\n${issues}`);
    }
    throw error;
  }
}

/**
 * Validates configuration without throwing
 * @param config The configuration to validate
 * @returns Object with valid boolean and errors array
 */
export function validateConfigSafe(config: unknown): { valid: boolean; errors: string[] } {
  try {
    testConfigSchema.parse(config);
    return { valid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        valid: false,
        errors: error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
      };
    }
    return { valid: false, errors: [String(error)] };
  }
}
