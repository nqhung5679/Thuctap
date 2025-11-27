import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Register Page Object
 * Represents the registration page and provides methods to interact with it
 */
export class RegisterPage extends BasePage {
  // Page URL
  private readonly path = '/register';

  // Locators using user-facing selectors
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly confirmPasswordInput: Locator;
  private readonly registerButton: Locator;
  private readonly loginLink: Locator;
  private readonly errorMessage: Locator;
  private readonly successMessage: Locator;
  private readonly pageTitle: Locator;
  private readonly termsCheckbox: Locator;

  constructor(page: Page) {
    super(page);

    this.firstNameInput = page.getByLabel(/^first name/i);
    this.lastNameInput = page.getByLabel(/^last name/i);
    this.emailInput = page.getByLabel(/^email/i);
    this.passwordInput = page.getByLabel(/^password/i);
    this.confirmPasswordInput = page.getByLabel(/confirm password|password confirmation/i);
    this.registerButton = page.getByRole('button', { name: /register|sign up|create account/i });
    this.loginLink = page.getByRole('link', { name: /login|sign in/i });
    
    // Locator bao quát các loại lỗi (Text đỏ dưới input, Toast, Alert)
    this.errorMessage = page.locator([
      '.ant-form-item-explain-error', 
      '.ant-message-notice',          
      '.ant-notification-notice',     
      '.ant-alert',                   
      '[role="alert"]'                
    ].join(',')).first();

    this.successMessage = page.locator('[role="status"]').or(page.getByText(/success|registered/i));
    this.pageTitle = page.getByRole('heading', { name: /register|sign up|create account/i });
    this.termsCheckbox = page.getByRole('checkbox', { name: /terms|agree/i });
  }

  /**
   * Navigate to the registration page
   */
  async navigate(): Promise<void> {
    await this.goto(this.path);
    await this.verifyPageLoad();
  }

  /**
   * Verify that the registration page has loaded correctly
   */
  async verifyPageLoad(): Promise<void> {
    await expect(this.firstNameInput).toBeVisible();
    await expect(this.lastNameInput).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.registerButton).toBeVisible();
  }

  /**
   * Fill input fields
   */
  async fillFirstName(firstName: string): Promise<void> {
    await this.fill(this.firstNameInput, firstName);
  }

  async fillLastName(lastName: string): Promise<void> {
    await this.fill(this.lastNameInput, lastName);
  }

  async fillEmail(email: string): Promise<void> {
    await this.fill(this.emailInput, email);
  }

  async fillPassword(password: string): Promise<void> {
    await this.fill(this.passwordInput, password);
  }

  async fillConfirmPassword(password: string): Promise<void> {
    await this.fill(this.confirmPasswordInput, password);
  }

  /**
   * Actions
   */
  async clickRegisterButton(): Promise<void> {
    await this.click(this.registerButton);
  }

  async acceptTerms(): Promise<void> {
    const isChecked = await this.termsCheckbox.isChecked();
    if (!isChecked) {
      await this.click(this.termsCheckbox);
    }
  }

  /**
   * Register helper method
   */
  async register(userData: {
    firstName: string; 
    lastName: string;
    email: string;
    password: string;
    confirmPassword?: string;
    acceptTerms?: boolean;  
  }): Promise<void> {
    await this.fillFirstName(userData.firstName);
    await this.fillLastName(userData.lastName);
    await this.fillEmail(userData.email);
    await this.fillPassword(userData.password);

    if (userData.confirmPassword) {
      await this.fillConfirmPassword(userData.confirmPassword);
    } else {
      await this.fillConfirmPassword(userData.password);
    }

    if (userData.acceptTerms !== false) {
      try {
        await this.acceptTerms();
      } catch {
        // Ignore if terms not present
      }
    }

    await this.clickRegisterButton();
  }

  async clickLoginLink(): Promise<void> {
    await this.click(this.loginLink);
  }

  /**
   * Validations & Checks
   */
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

  async hasSuccess(): Promise<boolean> {
    return await this.isVisible(this.successMessage);
  }

  async getSuccessMessage(): Promise<string> {
    try {
      await this.successMessage.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.successMessage);
    } catch {
      return '';
    }
  }

  async isRegisterButtonEnabled(): Promise<boolean> {
    return await this.registerButton.isEnabled();
  }

  async waitForSuccessfulRegistration(timeout: number = 10000): Promise<void> {
    await this.page.waitForURL(/\/(login|user\/dashboard)/, { timeout });
  }

  // Field Validations
  async verifyEmailValidationError(): Promise<void> {
    await expect(this.emailInput).toHaveAttribute('aria-invalid', 'true');
  }

  async verifyPasswordValidationError(): Promise<void> {
    await expect(this.passwordInput).toHaveAttribute('aria-invalid', 'true');
  }

  async verifyFirstNameValidationError(): Promise<void> {
    await expect(this.firstNameInput).toHaveAttribute('aria-invalid', 'true');
  }
  
  async verifyLastNameValidationError(): Promise<void> {
    await expect(this.lastNameInput).toHaveAttribute('aria-invalid', 'true');
  }

  async verifyPasswordMismatchError(): Promise<void> {
    await this.verifyErrorMessage(/password.*match/i);
  }

  async clearForm(): Promise<void> {
    await this.firstNameInput.clear();
    await this.lastNameInput.clear();
    await this.emailInput.clear();
    await this.passwordInput.clear();
    await this.confirmPasswordInput.clear();
  }

  // Submit using Enter key
  async submitByEnter(): Promise<void> {
    await this.confirmPasswordInput.focus();
    await this.page.keyboard.press('Enter');
  }

  async getPageTitle(): Promise<string> {
    return await this.getText(this.pageTitle);
  }

  async isOnRegisterPage(): Promise<boolean> {
    return await this.urlMatches('/register');
  }

  async verifyRequiredFields(): Promise<void> {
    await expect(this.firstNameInput).toBeVisible();
    await expect(this.lastNameInput).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.confirmPasswordInput).toBeVisible();
    await expect(this.registerButton).toBeVisible();
  }
}