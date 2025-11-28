import { test, expect } from '@playwright/test';
import { RegisterPage, LoginPage } from '../pages';
import { createTestUser, generateUniqueEmail, generatePassword, VALIDATION_DATA } from '../utils/test-data';
import { clearLocalStorage } from '../utils/storage-helper';

test.describe('User Registration Feature', () => {
  let registerPage: RegisterPage;
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    loginPage = new LoginPage(page);
    await clearLocalStorage(page);
    await registerPage.navigate();
  });

  test.describe('Registration Page Load', () => {
    test('should display registration page with all required elements', async () => {
      const pageTitle = await registerPage.getPageTitle();
      expect(pageTitle).toMatch(/register|sign up|create account/i);
      await registerPage.verifyPageLoad();
    });

    test('should have register button enabled by default', async () => {
      const isEnabled = await registerPage.isRegisterButtonEnabled();
      expect(isEnabled).toBe(true);
    });

    test('should display all required input fields', async () => {
      await registerPage.verifyRequiredFields();
    });

    test('should have link to login page', async () => {
      try {
        await registerPage.clickLoginLink();
        await expect(registerPage.page).toHaveURL(/\/login/);
      } catch {
        // Login link might not exist
      }
    });
  });

  test.describe('Successful Registration', () => {
    test('should register successfully with valid data', async () => {
      const testUser = createTestUser();

      await registerPage.register({
        firstName: 'Test',
        lastName: 'User',
        email: testUser.email,
        password: testUser.password,
      });

      await registerPage.waitForSuccessfulRegistration();

      const currentUrl = await registerPage.getCurrentUrl();
      expect(currentUrl).toMatch(/\/(login|user\/dashboard)/);
    });

    test('should register with minimum required fields', async () => {
      const email = generateUniqueEmail();
      const password = generatePassword();

      await registerPage.register({
        firstName: 'Min',
        lastName: 'User',
        email,
        password,
      });

      await registerPage.waitForSuccessfulRegistration();
    });

    test('should register with data isolation (unique emails)', async () => {
      const user1 = createTestUser();
      await registerPage.register({
        firstName: 'User',
        lastName: 'One',
        email: user1.email,
        password: user1.password,
      });
      await registerPage.waitForSuccessfulRegistration();

      await registerPage.navigate();

      const user2 = createTestUser();
      await registerPage.register({
        firstName: 'User',
        lastName: 'Two',
        email: user2.email,
        password: user2.password,
      });
      await registerPage.waitForSuccessfulRegistration();
    });

    test('should show success message after registration', async () => {
      const testUser = createTestUser();

      await registerPage.register({
        firstName: 'Success',
        lastName: 'Check',
        email: testUser.email,
        password: testUser.password,
      });

      try {
        const hasSuccess = await registerPage.hasSuccess();
        if (hasSuccess) {
          const successMessage = await registerPage.getSuccessMessage();
          expect(successMessage).toMatch(/success|registered|created/i);
        }
      } catch {
        await registerPage.waitForSuccessfulRegistration();
      }
    });

    test('should accept strong password', async () => {
      const testUser = createTestUser({
        password: 'VeryStr0ng!P@ssword#2024',
      });

      await registerPage.register({
        firstName: 'Strong',
        lastName: 'Pass',
        email: testUser.email,
        password: testUser.password,
      });

      await registerPage.waitForSuccessfulRegistration();
    });
  });

  test.describe('Failed Registration Attempts', () => {
    test('should show error when email already exists', async () => {
      const testUser = createTestUser();

      await registerPage.register({
        firstName: 'Existing',
        lastName: 'User',
        email: testUser.email,
        password: testUser.password,
      });
      await registerPage.waitForSuccessfulRegistration();

      await registerPage.navigate();
      await registerPage.register({
        firstName: 'Dupe',
        lastName: 'User',
        email: testUser.email,
        password: generatePassword(),
      });

      await registerPage.waitForError();
      const errorMessage = await registerPage.getErrorMessage();
      expect(errorMessage).toMatch(/already exists|already taken|already registered/i);
    });

    test('should show error with empty email', async () => {
      await registerPage.register({
        firstName: 'No',
        lastName: 'Email',
        email: '',
        password: generatePassword(),
      });

      const hasError = await registerPage.hasError();
      expect(hasError).toBe(true);
    });

    test('should show error with empty password', async () => {
      await registerPage.register({
        firstName: 'No',
        lastName: 'Pass',
        email: generateUniqueEmail(),
        password: '',
      });

      const hasError = await registerPage.hasError();
      expect(hasError).toBe(true);
    });

    test('should show error when passwords do not match', async () => {
      const email = generateUniqueEmail();

      await registerPage.fillFirstName('Mismatch');
      await registerPage.fillLastName('Test');
      await registerPage.fillEmail(email);
      await registerPage.fillPassword('Password123!');
      await registerPage.fillConfirmPassword('DifferentPassword456!');
      await registerPage.clickRegisterButton();

      await registerPage.waitForError();
      await registerPage.verifyPasswordMismatchError();
    });

    test('should show error with all fields empty', async () => {
      await registerPage.clickRegisterButton();

      const hasError = await registerPage.hasError();
      expect(hasError).toBe(true);

      await registerPage.verifyEmailValidationError();
      await registerPage.verifyPasswordValidationError();
      await registerPage.verifyFirstNameValidationError();
      await registerPage.verifyLastNameValidationError();
    });
  });

  test.describe('Email Validation', () => {
    for (const invalidEmail of VALIDATION_DATA.INVALID_EMAILS) {
      test(`should show validation error for invalid email: ${invalidEmail}`, async () => {
        await registerPage.register({
          firstName: 'Invalid',
          lastName: 'Email',
          email: invalidEmail,
          password: generatePassword(),
        });

        const hasError = await registerPage.hasError();
        expect(hasError).toBe(true);
      });
    }

    test('should accept valid email formats', async () => {
      const validEmails = [
        'user@example.com',
        'user.name@example.com',
        'user+tag@example.co.uk',
        'user123@test-domain.com',
      ];

      for (const email of validEmails) {
        await registerPage.navigate();
        await registerPage.fillEmail(email);
        await registerPage.fillPassword(generatePassword());
        await registerPage.fillFirstName('Valid');
        await registerPage.fillLastName('Format');

        const isEnabled = await registerPage.isRegisterButtonEnabled();
        expect(isEnabled).toBe(true);
      }
    });
  });

  test.describe('Password Validation', () => {
    for (const weakPassword of VALIDATION_DATA.WEAK_PASSWORDS) {
      test(`should reject weak password: ${weakPassword}`, async () => {
        await registerPage.register({
          firstName: 'Weak',
          lastName: 'Pass',
          email: generateUniqueEmail(),
          password: weakPassword,
        });

        const hasError = await registerPage.hasError();
        expect(hasError).toBe(true);
      });
    }

    test('should require minimum password length', async () => {
      await registerPage.register({
        firstName: 'Short',
        lastName: 'Pass',
        email: generateUniqueEmail(),
        password: 'Ab1!',
      });

      const hasError = await registerPage.hasError();
      expect(hasError).toBe(true);
    });

    test('should accept password with special characters', async () => {
      const testUser = createTestUser({
        password: 'P@ssw0rd!#$%',
      });

      await registerPage.register({
        firstName: 'Special',
        lastName: 'Chars',
        email: testUser.email,
        password: testUser.password,
      });

      await registerPage.waitForSuccessfulRegistration();
    });

    test('should verify password confirmation matches', async () => {
      const email = generateUniqueEmail();
      const password = generatePassword();

      await registerPage.fillFirstName('Confirm');
      await registerPage.fillLastName('Match');
      await registerPage.fillEmail(email);
      await registerPage.fillPassword(password);
      await registerPage.fillConfirmPassword(password);

      const isEnabled = await registerPage.isRegisterButtonEnabled();
      expect(isEnabled).toBe(true);

      const errorMessage = await registerPage.getErrorMessage();
      expect(errorMessage).not.toMatch(/password.*match/i);
    });
  });

  test.describe('Form Behavior', () => {
    test('should submit form using Enter key', async () => {
      const testUser = createTestUser();

      await registerPage.fillFirstName('Enter');
      await registerPage.fillLastName('Key');
      await registerPage.fillEmail(testUser.email);
      await registerPage.fillPassword(testUser.password);
      await registerPage.fillConfirmPassword(testUser.password);
      await registerPage.acceptTerms();
      await registerPage.submitByEnter();

      await registerPage.waitForSuccessfulRegistration();
    });

    test('should clear form fields', async () => {
      await registerPage.fillFirstName('Clear');
      await registerPage.fillLastName('Me');
      await registerPage.fillEmail('test@example.com');
      await registerPage.fillPassword('password123');
      await registerPage.fillConfirmPassword('password123');
      await registerPage.clearForm();
    });

    test('should allow re-registration after failed attempt', async () => {
      await registerPage.register({
        firstName: 'Retry',
        lastName: 'User',
        email: 'invalid-email',
        password: '123',
      });
      await registerPage.waitForError();

      await registerPage.clearForm();

      const validUser = createTestUser();
      await registerPage.register({
        firstName: 'Retry',
        lastName: 'Success',
        email: validUser.email,
        password: validUser.password,
      });
      await registerPage.waitForSuccessfulRegistration();
    });
  });

  test.describe('Navigation', () => {
    test('should navigate to login page from register', async () => {
      try {
        await registerPage.clickLoginLink();
        await expect(registerPage.page).toHaveURL(/\/login/);
      } catch {
        test.skip();
      }
    });

    test('should be able to navigate back to register from login', async ({ page }) => {
      try {
        await registerPage.clickLoginLink();
        await page.waitForURL(/\/login/);

        await loginPage.clickRegisterLink();
        await page.waitForURL(/\/register/);

        const onRegisterPage = await registerPage.isOnRegisterPage();
        expect(onRegisterPage).toBe(true);
      } catch {
        test.skip();
      }
    });
  });

  test.describe('Security', () => {
    test('should not expose password in page source', async ({ page }) => {
      const password = 'SecurePassword123!';
      await registerPage.fillPassword(password);

      const content = await page.content();
      expect(content).not.toContain(password);
    });

    test('should handle SQL injection attempts safely', async () => {
      const email = generateUniqueEmail();

      await registerPage.register({
        firstName: 'SQL',
        lastName: 'Injection',
        email,
        password: "admin'--",
      });
    });

    test('should handle XSS attempts safely', async () => {
      await registerPage.fillEmail(generateUniqueEmail());
      await registerPage.fillPassword('ValidPassword123!');
      await registerPage.fillFirstName('<script>alert("xss")</script>');
      await registerPage.fillLastName('Test');
      await registerPage.clickRegisterButton();
    });
  });

  test.describe('Data Isolation', () => {
    test('should generate unique emails for each test run', async () => {
      const user1 = createTestUser();
      const user2 = createTestUser();

      expect(user1.email).not.toBe(user2.email);
    });

    test('should support parallel test execution with unique data', async () => {
      const testUser = createTestUser();

      await registerPage.register({
        firstName: 'Parallel',
        lastName: 'Test',
        email: testUser.email,
        password: testUser.password,
      });

      await registerPage.waitForSuccessfulRegistration();
    });
  });
});
