import type { Page, Locator } from '@playwright/test';
import type { TestConfig } from '../config/types';

/**
 * Base class for all page objects
 * Provides common interaction methods
 */
export abstract class BasePage {
  constructor(
    protected page: Page,
    protected config: TestConfig
  ) {}

  /**
   * Navigate to a specific route
   */
  async navigate(routeKey: string): Promise<void> {
    const path = this.config.routes[routeKey];
    if (!path) {
      throw new Error(`Route '${routeKey}' not found in config`);
    }
    await this.page.goto(path);
  }

  /**
   * Navigate to absolute URL
   */
  async goto(url: string): Promise<void> {
    await this.page.goto(url);
  }

  /**
   * Wait for a selector to be visible
   */
  async waitForSelector(selector: string): Promise<Locator> {
    const locator = this.page.locator(selector);
    await locator.waitFor();
    return locator;
  }

  /**
   * Fill multiple form fields at once
   */
  async fillForm(fields: Record<string, string>): Promise<void> {
    for (const [selector, value] of Object.entries(fields)) {
      await this.page.fill(selector, value);
    }
  }

  /**
   * Click on an element
   */
  async click(selector: string): Promise<void> {
    await this.page.click(selector);
  }

  /**
   * Get text content of an element
   */
  async getText(selector: string): Promise<string> {
    return await this.page.locator(selector).textContent() || '';
  }

  /**
   * Check if element is visible
   */
  async isVisible(selector: string): Promise<boolean> {
    return await this.page.locator(selector).isVisible();
  }

  /**
   * Wait for navigation to complete
   */
  async waitForURL(url: string | RegExp): Promise<void> {
    await this.page.waitForURL(url);
  }

  /**
   * Reload the page
   */
  async reload(): Promise<void> {
    await this.page.reload();
  }

  /**
   * Get the current URL
   */
  get url(): string {
    return this.page.url();
  }
}
