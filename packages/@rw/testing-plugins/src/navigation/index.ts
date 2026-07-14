import type { Page } from '@playwright/test';
import type { TestConfig } from '@rw/testing-core';

/**
 * Navigation plugin for testing navigation elements and routing
 */
export class NavigationPlugin {
  constructor(private config: TestConfig) {}

  /**
   * Check if navigation is visible
   */
  async isVisible(page: Page): Promise<boolean> {
    const { selectors } = this.config;
    
    if (!selectors.navigation?.container) {
      throw new Error('Navigation container selector not configured');
    }

    return await page.locator(selectors.navigation.container).isVisible();
  }

  /**
   * Navigate to login page
   */
  async goToLogin(page: Page): Promise<void> {
    const { selectors, routes } = this.config;
    
    if (selectors.navigation?.loginLink) {
      await page.click(selectors.navigation.loginLink);
    } else if (routes.login) {
      await page.goto(routes.login);
    } else {
      throw new Error('Login navigation not configured');
    }
  }

  /**
   * Navigate to register page
   */
  async goToRegister(page: Page): Promise<void> {
    const { selectors, routes } = this.config;
    
    if (selectors.navigation?.registerLink) {
      await page.click(selectors.navigation.registerLink);
    } else if (routes.register) {
      await page.goto(routes.register);
    } else {
      throw new Error('Register navigation not configured');
    }
  }

  /**
   * Navigate to home page
   */
  async goToHome(page: Page): Promise<void> {
    const { selectors, routes } = this.config;
    
    if (selectors.navigation?.homeLink) {
      await page.click(selectors.navigation.homeLink);
    } else {
      await page.goto(routes.home);
    }
  }

  /**
   * Navigate to profile page
   */
  async goToProfile(page: Page, username?: string): Promise<void> {
    const { selectors, routes } = this.config;
    
    if (selectors.navigation?.profileLink) {
      await page.click(selectors.navigation.profileLink);
    } else if (routes.profile) {
      const path = username 
        ? routes.profile.replace(':username', username)
        : routes.profile;
      await page.goto(path);
    } else {
      throw new Error('Profile navigation not configured');
    }
  }

  /**
   * Get all navigation links
   */
  async getMenuItems(page: Page): Promise<string[]> {
    const { selectors } = this.config;
    
    if (!selectors.navigation?.menuItems) {
      throw new Error('Menu items selector not configured');
    }

    const items = await page.locator(selectors.navigation.menuItems).all();
    const texts: string[] = [];
    
    for (const item of items) {
      const text = await item.textContent();
      if (text) texts.push(text.trim());
    }
    
    return texts;
  }

  /**
   * Verify navigation is present on all specified routes
   */
  async verifyOnAllPages(page: Page, routes: string[]): Promise<void> {
    for (const route of routes) {
      await page.goto(route);
      const isVisible = await this.isVisible(page);
      if (!isVisible) {
        throw new Error(`Navigation not visible on route: ${route}`);
      }
    }
  }
}
