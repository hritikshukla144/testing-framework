import type { TestConfig, TestUser } from '@rw/testing-core';
import { AuthPlugin } from './index';

/**
 * Creates pre-built authentication tests
 * @param test Playwright test function
 * @param expect Playwright expect function
 * @param config Test configuration
 */
export function createAuthTests(
  test: any,
  expect: any,
  config: TestConfig
) {
  const auth = new AuthPlugin(config);

  test.describe('Authentication', () => {
    test.beforeEach(async ({ page }) => {
      // Ensure clean state
      await page.goto(config.routes.home);
    });

    test('should register a new user successfully', async ({ page }) => {
      const user = auth.generateUniqueUser();
      
      await auth.register(page, user);
      
      await expect(page).toHaveURL(config.routes.home);
      
      // Verify logged in state
      const isLoggedIn = await auth.isLoggedIn(page);
      expect(isLoggedIn).toBe(true);
    });

    test('should login with existing user', async ({ page }) => {
      const user = auth.generateUniqueUser();
      
      // First register
      await auth.register(page, user);
      
      // Logout
      await auth.logout(page);
      
      // Login again
      await auth.login(page, { email: user.email, password: user.password });
      
      await expect(page).toHaveURL(config.routes.home);
      const isLoggedIn = await auth.isLoggedIn(page);
      expect(isLoggedIn).toBe(true);
    });

    test('should show error for invalid login credentials', async ({ page }) => {
      if (!config.routes.login) {
        test.skip();
        return;
      }

      await page.goto(config.routes.login);
      
      await auth.login(page, {
        email: 'invalid@example.com',
        password: 'wrongpassword',
      });

      // Should stay on login page
      await expect(page).toHaveURL(config.routes.login);
    });

    test('should logout successfully', async ({ page }) => {
      const user = auth.generateUniqueUser();
      
      await auth.register(page, user);
      
      const loggedInBefore = await auth.isLoggedIn(page);
      expect(loggedInBefore).toBe(true);
      
      await auth.logout(page);
      
      const loggedInAfter = await auth.isLoggedIn(page);
      expect(loggedInAfter).toBe(false);
    });

    test('should maintain session after page reload', async ({ page }) => {
      const user = auth.generateUniqueUser();
      
      await auth.register(page, user);
      
      // Reload page
      await page.reload();
      
      // Should still be logged in
      const isLoggedIn = await auth.isLoggedIn(page);
      expect(isLoggedIn).toBe(true);
    });
  });
}
