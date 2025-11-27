import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly path = '/login';

  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly registerLink: Locator;
  private readonly forgotPasswordLink: Locator;
  private readonly errorMessage: Locator;
  private readonly pageTitle: Locator;
  private readonly rememberMeCheckbox: Locator;

  constructor(page: Page) {
    super(page);

    this.emailInput = page.getByLabel(/email/i);
    this.passwordInput = page.getByLabel(/password/i);
    this.loginButton = page.getByRole('button', { name: 'Sign In', exact: true });
    this.registerLink = page.getByRole('link', { name: /register|sign up/i });
    this.forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
    this.errorMessage = page
      .getByRole('alert')
      .or(page.getByText('Please enter your email!'))
      .or(page.getByText('Please enter your password!'));
    this.pageTitle = page.getByRole('heading', { name: /login|sign in/i });
    this.rememberMeCheckbox = page.getByRole('checkbox', { name: /remember me/i });
  }

  async navigate(): Promise<void> {
    await this.goto(this.path);
    await this.verifyPageLoad();
  }

  async verifyPageLoad(): Promise<void> {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  async fillEmail(email: string): Promise<void> {
    await this.fill(this.emailInput, email);
  }

  async fillPassword(password: string): Promise<void> {
    await this.fill(this.passwordInput, password);
  }

  async clickLoginButton(): Promise<void> {
    await this.click(this.loginButton);
  }

  async checkRememberMe(): Promise<void> {
    const isChecked = await this.rememberMeCheckbox.isChecked();
    if (!isChecked) {
      await this.click(this.rememberMeCheckbox);
    }
  }

  async uncheckRememberMe(): Promise<void> {
    const isChecked = await this.rememberMeCheckbox.isChecked();
    if (isChecked) {
      await this.click(this.rememberMeCheckbox);
    }
  }

  async login(email: string, password: string, rememberMe: boolean = false): Promise<void> {
    await this.fillEmail(email);
    await this.fillPassword(password);

    if (rememberMe) {
      await this.checkRememberMe();
    }

    await this.clickLoginButton();
  }

  async loginAs(email: string, password: string): Promise<void> {
    await this.navigate();
    await this.login(email, password);
  }

  async clickRegisterLink(): Promise<void> {
    await this.click(this.registerLink);
  }

  async clickForgotPasswordLink(): Promise<void> {
    await this.click(this.forgotPasswordLink);
  }

  async getErrorMessage(): Promise<string> {
    try {
      await this.errorMessage.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.errorMessage);
    } catch {
      return '';
    }
  }

  async hasError(): Promise<boolean> {
    return await this.isVisible(this.errorMessage);
  }

  async waitForError(): Promise<void> {
    await this.waitForElement(this.errorMessage);
  }

  async verifyErrorMessage(expectedText: string | RegExp): Promise<void> {
    await this.waitForError();
    await expect(this.errorMessage).toContainText(expectedText);
  }

  async isLoginButtonDisabled(): Promise<boolean> {
    return await this.loginButton.isDisabled();
  }

  async isLoginButtonEnabled(): Promise<boolean> {
    return await this.loginButton.isEnabled();
  }

  async getPageTitle(): Promise<string> {
    return await this.getText(this.pageTitle);
  }

  async waitForSuccessfulLogin(timeout: number = 10000): Promise<void> {
    await this.page.waitForURL(/\/user\/dashboard/, { timeout });
  }

  async verifyEmailValidationError(): Promise<void> {
    await expect(this.emailInput).toHaveAttribute('aria-invalid', 'true');
  }

  async verifyPasswordValidationError(): Promise<void> {
    await expect(this.passwordInput).toHaveAttribute('aria-invalid', 'true');
  }

  async clearForm(): Promise<void> {
    await this.emailInput.clear();
    await this.passwordInput.clear();
  }

  async submitByEnter(): Promise<void> {
    await this.passwordInput.press('Enter');
  }

  async isOnLoginPage(): Promise<boolean> {
    return await this.urlMatches('/login');
  }
}
