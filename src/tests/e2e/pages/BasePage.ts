import { Page, Locator, expect } from '@playwright/test';

/**
 * Base Page Object
 * All page objects should extend this class for common functionality
 */
export abstract class BasePage {
  public readonly page: Page;
  protected readonly baseURL: string;

  constructor(page: Page) {
    this.page = page;
    this.baseURL = process.env.VITE_APP_URL || 'http://localhost:5174';
  }

  /**
   * Navigate to a specific path
   * @param path - The path to navigate to
   */
  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  /**
   * Wait for the page to be fully loaded
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the current URL
   * @returns Current page URL
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Wait for navigation to complete
   */
  async waitForNavigation(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Take a screenshot
   * @param name - Screenshot name
   */
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }

  /**
   * Wait for a specific URL
   * @param url - URL or URL pattern to wait for
   */
  async waitForUrl(url: string | RegExp): Promise<void> {
    await this.page.waitForURL(url);
  }

  /**
   * Check if an element is visible
   * @param locator - The element locator
   * @returns true if visible
   */
  async isVisible(locator: Locator): Promise<boolean> {
    try {
      await expect(locator).toBeVisible({ timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Fill input field with user-facing locator
   * @param locator - The input locator
   * @param value - Value to fill
   */
  async fill(locator: Locator, value: string): Promise<void> {
    await locator.clear();
    await locator.fill(value);
  }

  /**
   * Click on an element
   * @param locator - The element locator
   */
  async click(locator: Locator): Promise<void> {
    await locator.click();
  }

  /**
   * Wait for element to be visible
   * @param locator - The element locator
   */
  async waitForElement(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' });
  }

  /**
   * Get text content of an element
   * @param locator - The element locator
   * @returns Text content
   */
  async getText(locator: Locator): Promise<string> {
    return (await locator.textContent()) || '';
  }

  /**
   * Wait for an element to be hidden
   * @param locator - The element locator
   */
  async waitForElementHidden(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'hidden' });
  }

  /**
   * Reload the current page
   */
  async reload(): Promise<void> {
    await this.page.reload();
  }

  /**
   * Go back in browser history
   */
  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  /**
   * Check if current URL matches a pattern
   * @param pattern - URL pattern to match
   * @returns true if URL matches
   */
  async urlMatches(pattern: string | RegExp): Promise<boolean> {
    const currentUrl = await this.getCurrentUrl();
    if (typeof pattern === 'string') {
      return currentUrl.includes(pattern);
    }
    return pattern.test(currentUrl);
  }

  /**
   * Wait for a specific timeout
   * Uses Promise-based approach instead of deprecated waitForTimeout
   * @param ms - Milliseconds to wait
   */
  async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Press a keyboard key
   * @param key - Key to press
   */
  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  /**
   * Get page title
   * @returns Page title
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Abstract method to verify page load - must be implemented by child classes
   */
  abstract verifyPageLoad(): Promise<void>;
}
