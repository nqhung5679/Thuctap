import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ChangePasswordPage extends BasePage {
  private readonly path = '/user/profile?tab=password';

  private readonly oldPasswordInput: Locator;
  private readonly newPasswordInput: Locator;
  private readonly confirmPasswordInput: Locator;
  private readonly changePasswordButton: Locator;
  private readonly successNotification: Locator;
  private readonly errorNotification: Locator;
  private readonly pageTitle: Locator;

  constructor(page: Page) {
    super(page);

    this.oldPasswordInput = page.getByLabel(/^old password/i);
    this.newPasswordInput = page.getByLabel(/^new password/i);
    this.confirmPasswordInput = page.getByLabel(/confirm new password/i);
    this.changePasswordButton = page.getByRole('button', { name: /change password/i });
    this.successNotification = page
      .getByText(/password updated/i)
      .or(page.getByText(/password was changed successfully/i))
      .first();
    this.errorNotification = page
      .locator('.ant-notification-notice-error')
      .or(page.locator('.ant-notification-notice').filter({ hasText: /password update failed/i }))
      .or(page.getByText(/password update failed/i))
      .first();
    this.pageTitle = page.getByRole('heading', { name: /change password/i });
  }

  async navigate(): Promise<void> {
    await this.goto(this.path);
    await this.verifyPageLoad();
  }

  async navigateViaUserFlow(): Promise<void> {
    await this.page.waitForURL(/\/user\/dashboard/, { timeout: 10000 });

    const avatarContainer = this.page.locator('.user-layout-avatar');
    await expect(avatarContainer).toBeVisible({ timeout: 5000 });
    await avatarContainer.click();
    await this.page.waitForTimeout(300);

    const profileMenuItem = this.page
      .getByRole('menuitem', { name: /^profile$/i })
      .or(this.page.locator('.ant-dropdown-menu-item').filter({ hasText: /^profile$/i }))
      .first();
    await expect(profileMenuItem).toBeVisible({ timeout: 3000 });
    await profileMenuItem.click();

    await this.page.waitForURL(/\/user\/profile/, { timeout: 10000 });
    await this.page.waitForTimeout(300);

    const changePasswordMenuItem = this.page
      .locator('.profile-menu')
      .getByRole('menuitem', { name: /change password/i })
      .or(this.page.locator('.profile-menu').getByText(/change password/i))
      .first();
    await expect(changePasswordMenuItem).toBeVisible({ timeout: 5000 });
    await changePasswordMenuItem.click();

    await this.page.waitForURL(/\/user\/profile.*tab=password/, { timeout: 10000 });
    await this.verifyPageLoad();
  }

  async verifyPageLoad(): Promise<void> {
    await expect(this.oldPasswordInput).toBeVisible();
    await expect(this.newPasswordInput).toBeVisible();
    await expect(this.confirmPasswordInput).toBeVisible();
    await expect(this.changePasswordButton).toBeVisible();
  }

  async fillOldPassword(password: string): Promise<void> {
    await this.fill(this.oldPasswordInput, password);
  }

  async fillNewPassword(password: string): Promise<void> {
    await this.fill(this.newPasswordInput, password);
  }

  async fillConfirmPassword(password: string): Promise<void> {
    await this.fill(this.confirmPasswordInput, password);
  }

  async clickChangePasswordButton(): Promise<void> {
    await this.click(this.changePasswordButton);
  }

  async changePassword(
    oldPassword: string,
    newPassword: string,
    confirmPassword?: string
  ): Promise<void> {
    await this.fillOldPassword(oldPassword);
    await this.fillNewPassword(newPassword);
    await this.fillConfirmPassword(confirmPassword || newPassword);
    await this.clickChangePasswordButton();
  }

  async waitForSuccessNotification(timeout: number = 5000): Promise<void> {
    await this.successNotification.waitFor({ state: 'visible', timeout });
  }

  async waitForErrorNotification(timeout: number = 10000): Promise<void> {
    await this.errorNotification.waitFor({ state: 'visible', timeout });
  }

  async getSuccessMessage(): Promise<string> {
    try {
      await this.waitForSuccessNotification();
      return await this.getText(this.successNotification);
    } catch {
      return '';
    }
  }

  async getErrorMessage(): Promise<string> {
    try {
      await this.waitForErrorNotification();
      const descriptionLocator = this.errorNotification.locator('.ant-notification-notice-description');
      const hasDescription = await descriptionLocator.count() > 0;
      
      if (hasDescription) {
        const description = await descriptionLocator.textContent();
        if (description && description.trim()) {
          return description.trim();
        }
      }
    
      const messageLocator = this.errorNotification.locator('.ant-notification-notice-message');
      const hasMessage = await messageLocator.count() > 0;
      if (hasMessage) {
        const message = await messageLocator.textContent();
        if (message && message.trim()) {
          return message.trim();
        }
      }

      return await this.getText(this.errorNotification);
    } catch {
      return '';
    }
  }

  async hasSuccessNotification(): Promise<boolean> {
    return await this.isVisible(this.successNotification);
  }

  async hasErrorNotification(): Promise<boolean> {
    return await this.isVisible(this.errorNotification);
  }

  async verifyOldPasswordValidationError(): Promise<void> {
    await expect(this.oldPasswordInput).toHaveAttribute('aria-invalid', 'true');
  }

  async verifyNewPasswordValidationError(): Promise<void> {
    await expect(this.newPasswordInput).toHaveAttribute('aria-invalid', 'true');
  }

  async verifyConfirmPasswordValidationError(): Promise<void> {
    await expect(this.confirmPasswordInput).toHaveAttribute('aria-invalid', 'true');
  }

  private async getFieldError(inputLocator: Locator): Promise<string> {
    const formItem = inputLocator.locator(
      'xpath=ancestor::div[contains(@class, "ant-form-item")]'
    );
    const errorLocator = formItem.locator('.ant-form-item-explain-error');

    try {
      await errorLocator.waitFor({ state: 'visible', timeout: 2000 });
      return await this.getText(errorLocator);
    } catch {
      return '';
    }
  }

  async getOldPasswordError(): Promise<string> {
    return await this.getFieldError(this.oldPasswordInput);
  }

  async getNewPasswordError(): Promise<string> {
    return await this.getFieldError(this.newPasswordInput);
  }

  async getConfirmPasswordError(): Promise<string> {
    return await this.getFieldError(this.confirmPasswordInput);
  }

  async isChangePasswordButtonDisabled(): Promise<boolean> {
    return await this.changePasswordButton.isDisabled();
  }

  async isChangePasswordButtonEnabled(): Promise<boolean> {
    return await this.changePasswordButton.isEnabled();
  }

  async isChangePasswordButtonLoading(): Promise<boolean> {
    const loadingState = await this.changePasswordButton.getAttribute('data-loading');
    return (
      loadingState === 'true' ||
      (await this.changePasswordButton.locator('.anticon-loading').count()) > 0
    );
  }

  async clearForm(): Promise<void> {
    await this.oldPasswordInput.clear();
    await this.newPasswordInput.clear();
    await this.confirmPasswordInput.clear();
  }

  async isOnChangePasswordPage(): Promise<boolean> {
    return (
      (await this.urlMatches('/user/profile')) && (await this.urlMatches('tab=password'))
    );
  }

  async getPageTitle(): Promise<string> {
    return await this.getText(this.pageTitle);
  }

  async resetPasswordTo(newPassword: string, originalPassword: string): Promise<void> {
    await this.changePassword(newPassword, originalPassword, originalPassword);
    await this.waitForSuccessNotification();
  }

  async waitForFormReset(): Promise<void> {
    await Promise.all([
      expect(this.oldPasswordInput).toHaveValue('', { timeout: 3000 }),
      expect(this.newPasswordInput).toHaveValue('', { timeout: 3000 }),
      expect(this.confirmPasswordInput).toHaveValue('', { timeout: 3000 }),
    ]);
  }
}
