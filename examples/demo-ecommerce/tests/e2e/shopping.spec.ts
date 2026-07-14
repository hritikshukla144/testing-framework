import { createTestSuite } from '@rw/testing-core';
import { AuthPlugin } from '@rw/testing-plugins';
import config from '../e2e.config';

const { test, expect } = createTestSuite(config);
const auth = new AuthPlugin(config);

test.describe('E-commerce Shopping Flow', () => {
  test('user can browse products', async ({ page }) => {
    await page.goto(config.routes.products || '/products');
    
    // Check that product grid exists
    await expect(page.locator('.product-grid')).toBeVisible();
  });

  test('user can add item to cart', async ({ page }) => {
    await page.goto(config.routes.products || '/products');
    
    // Click first product
    await page.click('.product-card:first-child');
    
    // Add to cart
    await page.click('button.add-to-cart');
    
    // Verify cart updated
    const cartBadge = page.locator('[data-testid="cart-count"]');
    await expect(cartBadge).toContainText('1');
  });

  test('user must login to checkout', async ({ page }) => {
    await page.goto(config.routes.checkout || '/checkout');
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*login.*/);
  });

  test('logged in user can checkout', async ({ page }) => {
    const user = auth.generateUniqueUser();
    await auth.register(page, user);
    
    // Navigate to checkout
    await page.goto(config.routes.checkout || '/checkout');
    
    // Should stay on checkout page
    await expect(page).toHaveURL(config.routes.checkout || '/checkout');
  });
});
