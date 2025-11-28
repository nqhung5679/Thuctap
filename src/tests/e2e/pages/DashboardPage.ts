import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  private readonly path = '/user/dashboard';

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

    this.pageTitle = page.getByRole('heading', { name: /dashboard/i });
    this.userMenu = page
      .getByRole('button', { name: /user menu|account|profile/i })
      .or(page.locator('[data-testid="user-menu"]'))
      .or(page.locator('.user-menu'));
    this.logoutButton = page
      .getByRole('button', { name: /logout|sign out/i })
      .or(page.getByRole('menuitem', { name: /logout|sign out/i }))
      .or(page.locator('[data-testid="logout-button"]'));
    this.profileLink = page.getByRole('link', { name: /profile|my profile/i });
    this.settingsLink = page.getByRole('link', { name: /settings/i });
    this.welcomeMessage = page.getByText(/welcome/i);
    this.navigationMenu = page.getByRole('navigation');
    this.dashboardContent = page.locator('main').or(page.locator('[role="main"]'));
    this.userAvatar = page
      .locator('[data-testid="user-avatar"]')
      .or(page.locator('.user-avatar'))
      .or(page.locator('img[alt*="avatar" i]'));
    this.username = page
      .locator('[data-testid="username"]')
      .or(page.locator('.username'))
      .or(page.getByText(/^[a-zA-Z0-9_]+$/));
  }

  async navigate(): Promise<void> {
    await this.goto(this.path);
    await this.verifyPageLoad();
  }

  async verifyPageLoad(): Promise<void> {
    await this.page.waitForURL(/\/user\/dashboard/);

    try {
      await expect(this.pageTitle).toBeVisible({ timeout: 10000 });
    } catch {
      await expect(this.dashboardContent).toBeVisible({ timeout: 10000 });
    }
  }

  async openUserMenu(): Promise<void> {
    try {
      if (await this.userMenu.isVisible({ timeout: 2000 })) {
        await this.click(this.userMenu);
        await this.page.waitForTimeout(300);
      }
    } catch {
      // User menu might already be open or not exist
    }
  }

  async logout(): Promise<void> {
    await this.openUserMenu();
    await this.click(this.logoutButton);
  }

  async waitForSuccessfulLogout(timeout: number = 10000): Promise<void> {
    await this.page.waitForURL(/\/login/, { timeout });
  }

  async isOnDashboardPage(): Promise<boolean> {
    return await this.urlMatches('/user/dashboard');
  }

  async verifyAuthenticated(): Promise<void> {
    await expect(this.page).toHaveURL(/\/user\/dashboard/);
  }

  async getWelcomeMessage(): Promise<string> {
    try {
      await this.welcomeMessage.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.welcomeMessage);
    } catch {
      return '';
    }
  }

  async isLogoutButtonVisible(): Promise<boolean> {
    await this.openUserMenu();
    return await this.isVisible(this.logoutButton);
  }

  async goToProfile(): Promise<void> {
    await this.openUserMenu();
    await this.click(this.profileLink);
  }

  async goToSettings(): Promise<void> {
    await this.openUserMenu();
    await this.click(this.settingsLink);
  }

  async hasNavigationMenu(): Promise<boolean> {
    return await this.isVisible(this.navigationMenu);
  }

  async hasUserAvatar(): Promise<boolean> {
    return await this.isVisible(this.userAvatar);
  }

  async getUsername(): Promise<string> {
    try {
      await this.username.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.username);
    } catch {
      return '';
    }
  }

  async verifyContentLoaded(): Promise<void> {
    await expect(this.dashboardContent).toBeVisible();
  }

  async getPageTitle(): Promise<string> {
    try {
      return await this.getText(this.pageTitle);
    } catch {
      return await this.getTitle();
    }
  }

  async verifyNotAuthenticated(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/user\//);
  }

  async requiresAuthentication(): Promise<boolean> {
    await this.navigate();
    await this.page.waitForTimeout(2000);
    return await this.urlMatches('/login');
  }
}
