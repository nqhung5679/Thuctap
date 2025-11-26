import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Dashboard Page Object
 * Represents the main dashboard page (protected route)
 * Used for verifying successful login and testing logout functionality
 */
export class DashboardPage extends BasePage {
  // Page URL
  private readonly path = '/user/dashboard';

  // Locators using user-facing selectors
  private readonly pageTitle: Locator;
  private readonly userMenu: Locator;
  private readonly logoutButton: Locator;
  private readonly profileLink: Locator;
  private readonly settingsLink: Locator;
  private readonly welcomeMessage: Locator;
  private readonly navigationMenu: Locator;
  private readonly dashboardContent: Locator;
  private readonly userAvatar: Locator;
  private readonly username: Locator;

  constructor(page: Page) {
    super(page);

    // Initialize locators with user-facing selectors
    this.pageTitle = page.getByRole('heading', { name: /dashboard/i });

    // User menu and logout - multiple strategies for robustness
    this.userMenu = page.getByRole('button', { name: /user menu|account|profile/i })
      .or(page.locator('[data-testid="user-menu"]'))
      .or(page.locator('.user-menu'));

    this.logoutButton = page.getByRole('button', { name: /logout|sign out/i })
      .or(page.getByRole('menuitem', { name: /logout|sign out/i }))
      .or(page.locator('[data-testid="logout-button"]'));

    this.profileLink = page.getByRole('link', { name: /profile|my profile/i });
    this.settingsLink = page.getByRole('link', { name: /settings/i });

    this.welcomeMessage = page.getByText(/welcome/i);
    this.navigationMenu = page.getByRole('navigation');
    this.dashboardContent = page.locator('main').or(page.locator('[role="main"]'));

    this.userAvatar = page.locator('[data-testid="user-avatar"]')
      .or(page.locator('.user-avatar'))
      .or(page.locator('img[alt*="avatar" i]'));

    this.username = page.locator('[data-testid="username"]')
      .or(page.locator('.username'))
      .or(page.getByText(/^[a-zA-Z0-9_]+$/));
  }

  /**
   * Navigate to the dashboard page
   */
  async navigate(): Promise<void> {
    await this.goto(this.path);
    await this.verifyPageLoad();
  }

  /**
   * Verify that the dashboard page has loaded correctly
   * This confirms successful authentication
   */
  async verifyPageLoad(): Promise<void> {
    // Wait for page to load and verify we're on the dashboard
    await this.page.waitForURL(/\/user\/dashboard/);

    // Verify key elements are present
    try {
      await expect(this.pageTitle).toBeVisible({ timeout: 10000 });
    } catch {
      // If no page title, check for dashboard content
      await expect(this.dashboardContent).toBeVisible({ timeout: 10000 });
    }
  }

  /**
   * Open user menu (if it exists)
   */
  async openUserMenu(): Promise<void> {
    try {
      if (await this.userMenu.isVisible({ timeout: 2000 })) {
        await this.click(this.userMenu);
        await this.wait(500); // Wait for menu animation
      }
    } catch {
      // User menu might already be open or not exist
    }
  }

  /**
   * Perform logout action
   * This is the primary method for testing logout functionality
   */
  async logout(): Promise<void> {
    // First, try to open user menu if it exists
    await this.openUserMenu();

    // Click logout button
    await this.click(this.logoutButton);
  }

  /**
   * Wait for successful logout (redirect to login page)
   * @param timeout - Maximum time to wait in milliseconds (default: 10000)
   */
  async waitForSuccessfulLogout(timeout: number = 10000): Promise<void> {
    await this.page.waitForURL(/\/login/, { timeout });
  }

  /**
   * Verify user is on dashboard page
   * @returns true if on dashboard page
   */
  async isOnDashboardPage(): Promise<boolean> {
    return await this.urlMatches('/user/dashboard');
  }

  /**
   * Verify user is authenticated (on protected route)
   */
  async verifyAuthenticated(): Promise<void> {
    await expect(this.page).toHaveURL(/\/user\/dashboard/);
  }

  /**
   * Get welcome message text
   * @returns Welcome message text or empty string
   */
  async getWelcomeMessage(): Promise<string> {
    try {
      await this.welcomeMessage.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.welcomeMessage);
    } catch {
      return '';
    }
  }

  /**
   * Check if logout button is visible
   * @returns true if logout button is visible
   */
  async isLogoutButtonVisible(): Promise<boolean> {
    // Try opening user menu first
    await this.openUserMenu();
    return await this.isVisible(this.logoutButton);
  }

  /**
   * Navigate to profile page
   */
  async goToProfile(): Promise<void> {
    await this.openUserMenu();
    await this.click(this.profileLink);
  }

  /**
   * Navigate to settings page
   */
  async goToSettings(): Promise<void> {
    await this.openUserMenu();
    await this.click(this.settingsLink);
  }

  /**
   * Check if navigation menu is visible
   * @returns true if navigation menu is visible
   */
  async hasNavigationMenu(): Promise<boolean> {
    return await this.isVisible(this.navigationMenu);
  }

  /**
   * Check if user avatar is visible
   * @returns true if user avatar is visible
   */
  async hasUserAvatar(): Promise<boolean> {
    return await this.isVisible(this.userAvatar);
  }

  /**
   * Get displayed username
   * @returns Username text or empty string
   */
  async getUsername(): Promise<string> {
    try {
      await this.username.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.username);
    } catch {
      return '';
    }
  }

  /**
   * Verify dashboard content is loaded
   */
  async verifyContentLoaded(): Promise<void> {
    await expect(this.dashboardContent).toBeVisible();
  }

  /**
   * Get page title text
   * @returns Page title text
   */
  async getPageTitle(): Promise<string> {
    try {
      return await this.getText(this.pageTitle);
    } catch {
      return await this.getTitle(); // Fallback to document title
    }
  }

  /**
   * Verify user is NOT on a protected route (useful after logout)
   */
  async verifyNotAuthenticated(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/user\//);
  }

  /**
   * Check if page requires authentication
   * Useful for testing protected route behavior
   * @returns true if redirected to login
   */
  async requiresAuthentication(): Promise<boolean> {
    await this.navigate();
    await this.wait(2000);
    return await this.urlMatches('/login');
  }
}
