import { createTestSuite } from '@rw/testing-core';
import { createNavigationTests } from '@rw/testing-plugins';
import config from '../e2e.config';

const { test, expect } = createTestSuite(config);

// Use pre-built navigation tests
createNavigationTests(test, expect, config);

// Add RealWorld-specific navigation tests
test.describe('RealWorld Navigation', () => {
  test('should show brand name in navbar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(config.selectors.navigation.logo!)).toContainText('conduit');
  });
});
