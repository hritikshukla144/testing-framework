import { createTestSuite } from '@rw/testing-core';
import { AuthPlugin, createAuthTests } from '@rw/testing-plugins';
import config from '../e2e.config';

const { test, expect } = createTestSuite(config);

// Use pre-built auth tests
createAuthTests(test, expect, config);

// Add RealWorld-specific auth tests
test.describe('RealWorld Auth', () => {
  const auth = new AuthPlugin(config);

  test('should prevent accessing editor when not logged in', async ({ page }) => {
    await page.goto('/editor');
    await expect(page).not.toHaveURL('/editor');
  });

  test('should show username in header after registration', async ({ page }) => {
    const user = auth.generateUniqueUser();
    await auth.register(page, user);

    if (user.username) {
      await expect(page.locator(`a[href="/profile/${user.username}"]`)).toBeVisible();
    }
  });
});
