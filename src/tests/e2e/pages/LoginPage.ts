import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Login Page Object
 * Represents the login page and provides methods to interact with it
 */
export class LoginPage extends BasePage {
  // Page URL
  private readonly path = '/login';

  // Locators using user-facing selectors (getByRole, getByLabel, getByText)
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
    this.errorMessage = page.getByRole('alert');
    this.pageTitle = page.getByRole('heading', { name: /login|sign in/i });
    this.rememberMeCheckbox = page.getByRole('checkbox', { name: /remember me/i });
    this.errorMessage = page.getByRole('alert')
      .or(page.getByText('Please enter your email!'))
      .or(page.getByText('Please enter your password!')); // Thêm luôn cho password phòng hờ
  }
  /**
   * Navigate to the login page
   */
  async navigate(): Promise<void> {
    await this.goto(this.path);
    await this.verifyPageLoad();
  }

  /**
   * Verify that the login page has loaded correctly
   */
  async verifyPageLoad(): Promise<void> {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  /**
   * Fill the email input field
   * @param email - Email address
   */
  async fillEmail(email: string): Promise<void> {
    await this.fill(this.emailInput, email);
  }

  /**
   * Fill the password input field
   * @param password - Password
   */
  async fillPassword(password: string): Promise<void> {
    await this.fill(this.passwordInput, password);
  }

  /**
   * Click the login button
   */
  async clickLoginButton(): Promise<void> {
    await this.click(this.loginButton);
  }

  /**
   * Check the "Remember Me" checkbox
   */
  async checkRememberMe(): Promise<void> {
    const isChecked = await this.rememberMeCheckbox.isChecked();
    if (!isChecked) {
      await this.click(this.rememberMeCheckbox);
    }
  }

  /**
   * Uncheck the "Remember Me" checkbox
   */
  async uncheckRememberMe(): Promise<void> {
    const isChecked = await this.rememberMeCheckbox.isChecked();
    if (isChecked) {
      await this.click(this.rememberMeCheckbox);
    }
  }

  /**
   * Perform login with credentials
   * @param email - Email address
   * @param password - Password
   * @param rememberMe - Whether to check "Remember Me" checkbox (default: false)
   */
  async login(email: string, password: string, rememberMe: boolean = false): Promise<void> {
    await this.fillEmail(email);
    await this.fillPassword(password);

    if (rememberMe) {
      await this.checkRememberMe();
    }

    await this.clickLoginButton();
  }

  /**
   * Quick login method - navigate and login in one call
   * @param email - Email address
   * @param password - Password
   */
  async loginAs(email: string, password: string): Promise<void> {
    await this.navigate();
    await this.login(email, password);
  }

  /**
   * Click on the "Register" link
   */
  async clickRegisterLink(): Promise<void> {
    await this.click(this.registerLink);
  }

  /**
   * Click on the "Forgot Password" link
   */
  async clickForgotPasswordLink(): Promise<void> {
    await this.click(this.forgotPasswordLink);
  }

  /**
   * Get error message text
   * @returns Error message text or empty string if no error
   */
  async getErrorMessage(): Promise<string> {
    try {
      await this.errorMessage.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.errorMessage);
    } catch {
      return '';
    }
  }

  /**
   * Check if error message is displayed
   * @returns true if error message is visible
   */
  async hasError(): Promise<boolean> {
    return await this.isVisible(this.errorMessage);
  }

  /**
   * Wait for error message to appear
   */
  async waitForError(): Promise<void> {
    await this.waitForElement(this.errorMessage);
  }

  /**
   * Verify that error message contains specific text
   * @param expectedText - Expected error text
   */
  async verifyErrorMessage(expectedText: string | RegExp): Promise<void> {
    await this.waitForError();
    await expect(this.errorMessage).toContainText(expectedText);
  }

  /**
   * Check if login button is disabled
   * @returns true if button is disabled
   */
  async isLoginButtonDisabled(): Promise<boolean> {
    return await this.loginButton.isDisabled();
  }

  /**
   * Check if login button is enabled
   * @returns true if button is enabled
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    return await this.loginButton.isEnabled();
  }

  /**
   * Get the page title text
   * @returns Page title text
   */
  async getPageTitle(): Promise<string> {
    return await this.getText(this.pageTitle);
  }

  /**
   * Wait for successful login (redirect to dashboard)
   * @param timeout - Maximum time to wait in milliseconds (default: 10000)
   */
  async waitForSuccessfulLogin(timeout: number = 10000): Promise<void> {
    await this.page.waitForURL(/\/user\/dashboard/, { timeout });
  }

  /**
   * Verify email input has validation error
   */
  async verifyEmailValidationError(): Promise<void> {
    await expect(this.emailInput).toHaveAttribute('aria-invalid', 'true');
  }

  /**
   * Verify password input has validation error
   */
  async verifyPasswordValidationError(): Promise<void> {
    await expect(this.passwordInput).toHaveAttribute('aria-invalid', 'true');
  }

  /**
   * Clear all form fields
   */
  async clearForm(): Promise<void> {
    await this.emailInput.clear();
    await this.passwordInput.clear();
  }

  /**
   * Submit form by pressing Enter key in password field
   */
  async submitByEnter(): Promise<void> {
    await this.passwordInput.press('Enter');
  }

  /**
   * Check if the page is currently displayed
   * @returns true if on login page
   */
  async isOnLoginPage(): Promise<boolean> {
    return await this.urlMatches('/login');
  }
}
