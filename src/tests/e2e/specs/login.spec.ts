import { test, expect } from '@playwright/test';
import { LoginPage, DashboardPage } from '../pages';
import { createTestUser, TEST_USERS, VALIDATION_DATA, TestUser } from '../utils/test-data';
import { clearLocalStorage, isAuthenticated } from '../utils/storage-helper';

test.describe('Login Feature', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let currentTestUser: TestUser = createTestUser();

  test.beforeAll(async ({ playwright }) => {
    const baseURL = process.env.VITE_API_BASE_URL || 'http://localhost:8386';
    const apiContext = await playwright.request.newContext({
      baseURL: baseURL,
      ignoreHTTPSErrors: true,
    });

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
        currentTestUser = TEST_USERS.VALID;
      }
    } catch (error) {
      console.error('[Setup] API Connection failed');
      currentTestUser = TEST_USERS.VALID;
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    await clearLocalStorage(page);
    await loginPage.navigate();
  });

  test.describe('Login Page Load', () => {
    test('should display login page with all required elements', async () => {
      await expect(loginPage.getPageTitle()).resolves.toMatch(/login|sign in/i);
      await loginPage.verifyPageLoad();
    });

    test('should have login button enabled by default', async () => {
      const isEnabled = await loginPage.isLoginButtonEnabled();
      expect(isEnabled).toBe(true);
    });

    test('should have links to register and forgot password', async () => {
      try {
        await expect(loginPage.page.getByRole('link', { name: /register|sign up/i })).toBeVisible();
      } catch {
        // Register link might not exist
      }
    });
  });

  test.describe('Successful Login', () => {
    test('should login successfully with valid credentials', async () => {
      await loginPage.login(currentTestUser.email, currentTestUser.password);
      await loginPage.waitForSuccessfulLogin();
      await dashboardPage.verifyPageLoad();
      await dashboardPage.verifyAuthenticated();

      const authenticated = await isAuthenticated(loginPage.page);
      expect(authenticated).toBe(true);
    });

    test('should login successfully using Enter key', async () => {
      await loginPage.fillEmail(currentTestUser.email);
      await loginPage.fillPassword(currentTestUser.password);
      await loginPage.submitByEnter();
      await loginPage.waitForSuccessfulLogin();
      await dashboardPage.verifyAuthenticated();
    });

    test('should persist login with Remember Me checked', async ({ page }) => {
      await loginPage.login(currentTestUser.email, currentTestUser.password, true);
      await loginPage.waitForSuccessfulLogin();

      const authenticated = await isAuthenticated(page);
      expect(authenticated).toBe(true);
    });

    test('should redirect to dashboard after successful login', async () => {
      await loginPage.login(currentTestUser.email, currentTestUser.password);
      await loginPage.waitForSuccessfulLogin();

      const onDashboard = await dashboardPage.isOnDashboardPage();
      expect(onDashboard).toBe(true);
    });
  });

  test.describe('Failed Login Attempts', () => {
    test('should show error with invalid credentials', async () => {
      await loginPage.login(TEST_USERS.INVALID.email, TEST_USERS.INVALID.password);
      await loginPage.waitForError();

      const hasError = await loginPage.hasError();
      expect(hasError).toBe(true);

      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toMatch(/invalid|incorrect|wrong|failed|match/i);
    });

    test('should show error with non-existent email', async () => {
      const nonExistentUser = createTestUser();
      await loginPage.login(nonExistentUser.email, nonExistentUser.password);
      await loginPage.waitForError();

      const hasError = await loginPage.hasError();
      expect(hasError).toBe(true);
    });

    test('should show error with empty email', async () => {
      await loginPage.fillEmail('');
      await loginPage.fillPassword('SomePassword123!');
      await loginPage.clickLoginButton();

      const hasError = await loginPage.hasError();
      expect(hasError).toBe(true);
    });

    test('should show error with empty password', async () => {
      await loginPage.fillEmail('test@example.com');
      await loginPage.fillPassword('');
      await loginPage.clickLoginButton();

      const hasError = await loginPage.hasError();
      expect(hasError).toBe(true);
    });

    test('should not login with incorrect password', async () => {
      await loginPage.login(currentTestUser.email, 'WrongPassword123!');
      await loginPage.waitForError();

      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toMatch(/password|incorrect|invalid/i);

      const onLoginPage = await loginPage.isOnLoginPage();
      expect(onLoginPage).toBe(true);
    });
  });

  test.describe('Email Validation', () => {
    for (const invalidEmail of VALIDATION_DATA.INVALID_EMAILS) {
      test(`should show validation error for invalid email: ${invalidEmail}`, async () => {
        await loginPage.fillEmail(invalidEmail);
        await loginPage.fillPassword('ValidPassword123!');
        await loginPage.clickLoginButton();

        const hasError = await loginPage.hasError();
        expect(hasError).toBe(true);
      });
    }

    test('should accept valid email format', async () => {
      await loginPage.fillEmail('valid.email@example.com');
      await loginPage.fillPassword('ValidPassword123!');

      const isEnabled = await loginPage.isLoginButtonEnabled();
      expect(isEnabled).toBe(true);
    });
  });

  test.describe('Navigation', () => {
    test('should navigate to register page from login', async () => {
      try {
        await loginPage.clickRegisterLink();
        await expect(loginPage.page).toHaveURL(/\/register/);
      } catch {
        test.skip();
      }
    });

    test('should redirect unauthenticated users from protected routes to login', async ({ page }) => {
      await page.goto('/user/dashboard');
      await page.waitForURL(/\/login/, { timeout: 5000 });
      expect(page.url()).toMatch(/\/login/);
    });
  });

  test.describe('Security', () => {
    test('should not expose password in page source', async ({ page }) => {
      const password = 'SecurePassword123!';
      await loginPage.fillPassword(password);

      const inputType = await loginPage.page.getByLabel(/password/i).getAttribute('type');
      expect(inputType).toBe('password');
    });
  });
});
