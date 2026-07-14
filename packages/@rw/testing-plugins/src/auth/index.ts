import type { Page } from '@playwright/test';
import type { TestConfig, TestUser } from '@rw/testing-core';

/**
 * Authentication plugin for testing login, register, and logout flows
 */
export class AuthPlugin {
  constructor(private config: TestConfig) {}

  /**
   * Register a new user
   */
  async register(page: Page, user: TestUser): Promise<void> {
    const { selectors, routes } = this.config;
    
    if (!selectors.auth?.registerForm) {
      throw new Error('Register form selectors not configured');
    }

    if (!routes.register) {
      throw new Error('Register route not configured');
    }

    const form = selectors.auth.registerForm;

    await page.goto(routes.register);

    if (form.username && user.username) {
      await page.fill(form.username, user.username);
    }

    await page.fill(form.email, user.email);
    await page.fill(form.password, user.password);
    await page.click(form.submitButton);

    // Wait for navigation to home or check for errors
    try {
      await page.waitForURL(routes.home);
    } catch {
      // Check if error message is shown
      if (form.errorMessage) {
        const error = await page.locator(form.errorMessage).textContent();
        if (error) {
          throw new Error(`Registration failed: ${error}`);
        }
      }
      throw new Error('Registration failed: No redirect to home page');
    }
  }

  /**
   * Login with existing credentials
   */
  async login(page: Page, credentials: { email: string; password: string }): Promise<void> {
    const { selectors, routes } = this.config;

    if (!selectors.auth?.loginForm) {
      throw new Error('Login form selectors not configured');
    }

    if (!routes.login) {
      throw new Error('Login route not configured');
    }

    const form = selectors.auth.loginForm;

    await page.goto(routes.login);
    await page.fill(form.email, credentials.email);
    await page.fill(form.password, credentials.password);
    await page.click(form.submitButton);

    try {
      await page.waitForURL(routes.home);
    } catch {
      if (form.errorMessage) {
        const error = await page.locator(form.errorMessage).textContent();
        if (error) {
          throw new Error(`Login failed: ${error}`);
        }
      }
      throw new Error('Login failed: No redirect to home page');
    }
  }

  /**
   * Logout the current user
   */
  async logout(page: Page): Promise<void> {
    const { selectors, routes } = this.config;

    if (selectors.auth?.settings?.logoutButton) {
      // Navigate to settings and click logout
      await page.goto('/settings');
      await page.click(selectors.auth.settings.logoutButton);
    } else if (selectors.navigation?.logoutLink) {
      // Click logout link in navigation
      await page.click(selectors.navigation.logoutLink);
    } else {
      throw new Error('Logout selector not configured');
    }

    await page.waitForURL(routes.home);
  }

  /**
   * Generate a unique test user
   */
  generateUniqueUser(): TestUser {
    const timestamp = Date.now();
    return {
      username: `testuser${timestamp}`,
      email: `test${timestamp}@example.com`,
      password: 'TestPassword123!',
    };
  }

  /**
   * Check if user is logged in
   */
  async isLoggedIn(page: Page): Promise<boolean> {
    const { selectors } = this.config;

    if (selectors.navigation?.logoutLink) {
      return await page.locator(selectors.navigation.logoutLink).isVisible();
    }

    if (selectors.navigation?.profileLink) {
      return await page.locator(selectors.navigation.profileLink).isVisible();
    }

    // Check if login link is NOT visible (inverse logic)
    if (selectors.navigation?.loginLink) {
      const isVisible = await page.locator(selectors.navigation.loginLink).isVisible().catch(() => false);
      return !isVisible;
    }

    return false;
  }
}
