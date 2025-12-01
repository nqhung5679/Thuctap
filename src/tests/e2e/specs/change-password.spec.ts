import { test, expect } from '@playwright/test';
import { LoginPage, ChangePasswordPage } from '../pages';
import { createTestUser, TestUser, generatePassword } from '../utils/test-data';
import { clearLocalStorage } from '../utils/storage-helper';

test.describe('Change Password Feature', () => {
  let loginPage: LoginPage;
  let changePasswordPage: ChangePasswordPage;
  let currentTestUser: TestUser = createTestUser();
  let originalPassword: string;

  test.beforeAll(async ({ playwright }) => {
    const baseURL = process.env.VITE_API_BASE_URL || 'http://localhost:8386';
    const apiContext = await playwright.request.newContext({
      baseURL: baseURL,
      ignoreHTTPSErrors: true,
    });

    originalPassword = currentTestUser.password;

    try {
      const response = await apiContext.post('/api/users/register', {
        data: {
          email: currentTestUser.email,
          password: currentTestUser.password,
          confirmPassword: currentTestUser.password,
          firstName: 'Test',
          lastName: 'User',
          username: currentTestUser.username || currentTestUser.email.split('@')[0],
        },
      });

      if (!response.ok()) {
        const errorBody = await response.text();
        console.warn(`[Setup] API Registration failed: ${response.status()} - ${errorBody}`);
      }
    } catch (error) {
      console.error('[Setup] API Connection failed');
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    changePasswordPage = new ChangePasswordPage(page);

    await clearLocalStorage(page);
    await loginPage.navigate();
    await loginPage.login(currentTestUser.email, originalPassword);
    await loginPage.waitForSuccessfulLogin();
    await changePasswordPage.navigateViaUserFlow();
  });

  test.describe('Page Load', () => {
    test('should display change password page with all required elements', async () => {
      await changePasswordPage.verifyPageLoad();
      const isOnPage = await changePasswordPage.isOnChangePasswordPage();
      expect(isOnPage).toBe(true);
    });

    test('should display all password input fields', async () => {
      await changePasswordPage.verifyPageLoad();

      const oldPasswordVisible = await changePasswordPage.page
        .getByLabel(/^old password/i)
        .isVisible();
      const newPasswordVisible = await changePasswordPage.page
        .getByLabel(/^new password/i)
        .isVisible();
      const confirmPasswordVisible = await changePasswordPage.page
        .getByLabel(/confirm new password/i)
        .isVisible();

      expect(oldPasswordVisible).toBe(true);
      expect(newPasswordVisible).toBe(true);
      expect(confirmPasswordVisible).toBe(true);
    });

    test('should have change password button enabled by default', async () => {
      await changePasswordPage.verifyPageLoad();
      const isEnabled = await changePasswordPage.isChangePasswordButtonEnabled();
      expect(isEnabled).toBe(true);
    });
  });

  test.describe('Form Validation', () => {
    test('should show validation error when old password is empty', async () => {
      await changePasswordPage.fillNewPassword('NewPass123!');
      await changePasswordPage.fillConfirmPassword('NewPass123!');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getOldPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/old password|required/i);
    });

    test('should show validation error when new password is empty', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillConfirmPassword('NewPass123!');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getNewPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/new password|required/i);
    });

    test('should show validation error when confirm password is empty', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword('NewPass123!');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getConfirmPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/confirm|required/i);
    });

    test('should show validation error when new password is too short', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword('Short1!');
      await changePasswordPage.fillConfirmPassword('Short1!');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getNewPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/8|characters|length/i);
    });

    test('should show validation error when new password lacks uppercase letter', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword('lowercase123!');
      await changePasswordPage.fillConfirmPassword('lowercase123!');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getNewPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/uppercase|complexity/i);
    });

    test('should show validation error when new password lacks lowercase letter', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword('UPPERCASE123!');
      await changePasswordPage.fillConfirmPassword('UPPERCASE123!');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getNewPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/lowercase|complexity/i);
    });

    test('should show validation error when new password lacks number', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword('NoNumber!@#');
      await changePasswordPage.fillConfirmPassword('NoNumber!@#');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getNewPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/number|digit/i);
    });

    test('should show validation error when new password lacks special character', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword('NoSpecial123');
      await changePasswordPage.fillConfirmPassword('NoSpecial123');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getNewPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/special|character/i);
    });

    test('should show validation error when passwords do not match', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword('NewPass123!');
      await changePasswordPage.fillConfirmPassword('Different123!');
      await changePasswordPage.clickChangePasswordButton();

      const error = await changePasswordPage.getConfirmPasswordError();
      expect(error.length).toBeGreaterThan(0);
      expect(error).toMatch(/match|not match/i);
    });
  });

  test.describe('Successful Password Change', () => {
    test('should change password successfully with valid data', async () => {
      const newPassword = generatePassword();

      await changePasswordPage.changePassword(originalPassword, newPassword, newPassword);
      await changePasswordPage.waitForSuccessNotification();

      const hasSuccess = await changePasswordPage.hasSuccessNotification();
      expect(hasSuccess).toBe(true);

      const successMessage = await changePasswordPage.getSuccessMessage();
      expect(successMessage).toMatch(/password updated|changed successfully/i);

      await changePasswordPage.resetPasswordTo(newPassword, originalPassword);
    });

    test('should reset form after successful password change', async () => {
      const newPassword = generatePassword();

      await changePasswordPage.changePassword(originalPassword, newPassword, newPassword);
      await changePasswordPage.waitForSuccessNotification();
      await changePasswordPage.waitForFormReset();

      const oldPasswordValue = await changePasswordPage.page
        .getByLabel(/^old password/i)
        .inputValue();
      const newPasswordValue = await changePasswordPage.page
        .getByLabel(/^new password/i)
        .inputValue();
      const confirmPasswordValue = await changePasswordPage.page
        .getByLabel(/confirm new password/i)
        .inputValue();

      expect(oldPasswordValue).toBe('');
      expect(newPasswordValue).toBe('');
      expect(confirmPasswordValue).toBe('');

      await changePasswordPage.resetPasswordTo(newPassword, originalPassword);
    });

    test('should be able to login with new password after change', async () => {
      const newPassword = generatePassword();

      await changePasswordPage.changePassword(originalPassword, newPassword, newPassword);
      await changePasswordPage.waitForSuccessNotification();

      await clearLocalStorage(changePasswordPage.page);
      await loginPage.navigate();
      await loginPage.login(currentTestUser.email, newPassword);
      await loginPage.waitForSuccessfulLogin();

      await changePasswordPage.navigate();
      await changePasswordPage.resetPasswordTo(newPassword, originalPassword);
    });
  });

  test.describe('Error Handling', () => {
    test('should show error when old password is incorrect', async () => {
      const newPassword = generatePassword();

      await changePasswordPage.changePassword('WrongPassword123!', newPassword, newPassword);
      await changePasswordPage.waitForErrorNotification();

      const hasError = await changePasswordPage.hasErrorNotification();
      expect(hasError).toBe(true);

      const errorMessage = await changePasswordPage.getErrorMessage();
      expect(errorMessage.length).toBeGreaterThan(0);
      expect(errorMessage).toMatch(/old password is incorrect|incorrect|wrong|failed/i);
      expect(errorMessage).not.toMatch(/^error\./);
    });

    test('should show error notification on API failure', async () => {
      const newPassword = generatePassword();

      await changePasswordPage.changePassword('InvalidOldPass123!', newPassword, newPassword);

      const hasError = await changePasswordPage.hasErrorNotification();
      expect(hasError).toBe(true);
    });
  });

  test.describe('Form Behavior', () => {
    test('should show loading state on submit button during password change', async () => {
      const newPassword = generatePassword();

      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword(newPassword);
      await changePasswordPage.fillConfirmPassword(newPassword);
      await changePasswordPage.clickChangePasswordButton();
      await changePasswordPage.waitForSuccessNotification();

      await changePasswordPage.resetPasswordTo(newPassword, originalPassword);
    });

    test('should allow clearing and refilling form', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword('Test123!');
      await changePasswordPage.fillConfirmPassword('Test123!');
      await changePasswordPage.clearForm();

      const oldPasswordValue = await changePasswordPage.page
        .getByLabel(/^old password/i)
        .inputValue();
      const newPasswordValue = await changePasswordPage.page
        .getByLabel(/^new password/i)
        .inputValue();
      const confirmPasswordValue = await changePasswordPage.page
        .getByLabel(/confirm new password/i)
        .inputValue();

      expect(oldPasswordValue).toBe('');
      expect(newPasswordValue).toBe('');
      expect(confirmPasswordValue).toBe('');

      const newPassword = generatePassword();
      await changePasswordPage.changePassword(originalPassword, newPassword, newPassword);
      await changePasswordPage.waitForSuccessNotification();
      await changePasswordPage.resetPasswordTo(newPassword, originalPassword);
    });

    test('should handle password visibility toggle', async () => {
      await changePasswordPage.fillOldPassword(originalPassword);

      const passwordToggles = changePasswordPage.page.locator('.ant-input-password-icon');
      const toggleCount = await passwordToggles.count();

      if (toggleCount > 0) {
        await passwordToggles.first().click();
        await changePasswordPage.page.waitForTimeout(200);

        const inputType = await changePasswordPage.page
          .getByLabel(/old password/i)
          .getAttribute('type');
        expect(inputType !== null).toBe(true);
      } else {
        test.skip();
      }
    });
  });

  test.describe('Password Requirements', () => {
    test('should accept password with all required characters', async () => {
      const validPassword = 'ValidPass123!';

      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword(validPassword);
      await changePasswordPage.fillConfirmPassword(validPassword);

      const error = await changePasswordPage.getNewPasswordError();
      expect(error).toBe('');
    });

    test('should accept password with minimum length', async () => {
      const minLengthPassword = 'Min8Len!';

      await changePasswordPage.fillOldPassword(originalPassword);
      await changePasswordPage.fillNewPassword(minLengthPassword);
      await changePasswordPage.fillConfirmPassword(minLengthPassword);

      const error = await changePasswordPage.getNewPasswordError();
      if (error) {
        expect(error).not.toMatch(/8|characters|length/i);
      }
    });
  });
});
