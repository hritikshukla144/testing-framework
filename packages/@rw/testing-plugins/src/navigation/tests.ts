import type { TestConfig } from '@rw/testing-core';
import { NavigationPlugin } from './index';

/**
 * Creates pre-built navigation tests
 */
export function createNavigationTests(
  test: any,
  expect: any,
  config: TestConfig
) {
  const navigation = new NavigationPlugin(config);

  test.describe('Navigation', () => {
    const routesToCheck = [
      config.routes.home,
      config.routes.login,
      config.routes.register,
    ].filter(Boolean) as string[];

    test('should display navigation on all pages', async ({ page }) => {
      await navigation.verifyOnAllPages(page, routesToCheck);
    });

    test('should navigate to login page', async ({ page }) => {
      if (!config.routes.login) {
        test.skip();
        return;
      }

      await page.goto(config.routes.home);
      await navigation.goToLogin(page);
      await expect(page).toHaveURL(config.routes.login);
    });

    test('should navigate to register page', async ({ page }) => {
      if (!config.routes.register) {
        test.skip();
        return;
      }

      await page.goto(config.routes.home);
      await navigation.goToRegister(page);
      await expect(page).toHaveURL(config.routes.register);
    });

    test('should navigate to home page', async ({ page }) => {
      await page.goto(config.routes.login || '/');
      await navigation.goToHome(page);
      await expect(page).toHaveURL(config.routes.home);
    });
  });
}
