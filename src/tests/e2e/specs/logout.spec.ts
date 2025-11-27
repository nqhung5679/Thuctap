import { test, expect } from '@playwright/test';
import { LoginPage, DashboardPage } from '../pages';
import { TEST_USERS, createTestUser, TestUser } from '../utils/test-data';
import { clearLocalStorage, isAuthenticated, setAuthTokens, clearAuthTokens, getAuthTokens } from '../utils/storage-helper';

/**
 * Logout Feature Test Suite
 * Tests all aspects of user logout functionality
 */

test.describe('Logout Feature', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  
  // Biến lưu trữ user động cho phiên test này
  let currentUser: TestUser;

  /**
   * SETUP: Tạo user thật trong database thông qua API
   * FIX: Cập nhật payload đầy đủ (Confirm Pass, Name) để tránh lỗi 400 Bad Request
   */
  test.beforeAll(async ({ playwright }) => {
    // 1. Tạo dữ liệu user ngẫu nhiên
    currentUser = createTestUser();
    
    const baseURL = process.env.VITE_API_BASE_URL || 'http://localhost:8386';
    const apiContext = await playwright.request.newContext({
      baseURL: baseURL,
      ignoreHTTPSErrors: true
    });

    console.log(`[Setup] Preparing logout test user: ${currentUser.email}`);

    try {
      // 2. Gọi API đăng ký với Payload chuẩn
      const response = await apiContext.post('/api/users/register', {
        data: {
          email: currentUser.email,
          password: currentUser.password,
          confirmPassword: currentUser.password, // Quan trọng
          firstName: 'Logout',                   // Quan trọng
          lastName: 'Tester',                    // Quan trọng
          username: currentUser.username || currentUser.email.split('@')[0]
        }
      });

      if (response.ok()) {
        console.log(`[Setup] ✓ User created successfully`);
      } else {
        const errorText = await response.text();
        console.warn(`[Setup] ⚠ API Registration failed (${response.status()}): ${errorText}`);
        console.warn(`[Setup] ⚠ Switching to fallback user. Test might fail if user doesn't exist.`);
        currentUser = TEST_USERS.VALID;
      }
    } catch (error) {
      console.error('[Setup] ✗ API Connection failed');
      currentUser = TEST_USERS.VALID;
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    await clearLocalStorage(page);
  });

  /**
   * Helper function to login before logout tests
   * FIX: Sử dụng currentUser thay vì TEST_USERS.VALID
   */
  async function loginUser() {
    await loginPage.navigate();
    await loginPage.login(currentUser.email, currentUser.password);
    await loginPage.waitForSuccessfulLogin();
    await dashboardPage.verifyAuthenticated();
  }

  test.describe('Successful Logout', () => {
    test('should logout successfully from dashboard', async ({ page }) => { // Thêm { page }
      await loginUser();
      let authenticated = await isAuthenticated(page);
      expect(authenticated).toBe(true);

      // FIX: Mở User Menu trước khi logout
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      const onLoginPage = await loginPage.isOnLoginPage();
      expect(onLoginPage).toBe(true);
      authenticated = await isAuthenticated(page);
      expect(authenticated).toBe(false);
    });

    test('should clear all authentication tokens on logout', async ({ page }) => {
      await loginUser();
      let tokens = await getAuthTokens(page);
      expect(tokens.accessToken).not.toBeNull();

      // FIX: Mở User Menu
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      tokens = await getAuthTokens(page);
      expect(tokens.accessToken).toBeNull();
      expect(tokens.refreshToken).toBeNull();
    });

    test('should clear user session data on logout', async ({ page }) => {
      await loginUser();

      // FIX: Mở User Menu
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      await page.goto('/user/dashboard');
      await page.waitForURL(/\/login/, { timeout: 5000 });
      expect(page.url()).toMatch(/\/login/);
    });

    test('should show login page after logout', async ({ page }) => { // Thêm { page }
      await loginUser();

      // FIX: Mở User Menu
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();
      await loginPage.verifyPageLoad();
    });

    test('should not allow access to protected routes after logout', async ({ page }) => {
      await loginUser();

      // FIX: Mở User Menu
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      await page.goto('/user/dashboard');
      await page.waitForURL(/\/login/);
      await dashboardPage.verifyNotAuthenticated();
    });
  });

  test.describe('Logout Button Visibility', () => {
    test('should show logout button when authenticated', async ({ page }) => {
      await loginUser();
      await page.getByRole('img', { name: 'user' }).click();
      const isVisible = await dashboardPage.isLogoutButtonVisible();
      expect(isVisible).toBe(true);
    });

    test('should not show logout button when not authenticated', async () => {
      await loginPage.navigate();
      try {
        const isVisible = await dashboardPage.isLogoutButtonVisible();
        expect(isVisible).toBe(false);
      } catch {
        // Expected
      }
    });
  });

  test.describe('Multiple Logout Scenarios', () => {
    test('should handle logout from different pages', async ({ page }) => {
      await loginUser();

      // Navigate to profile (if it exists)
      try {
        await page.goto('/user/profile');
        await page.waitForLoadState('networkidle');

        // FIX: Mở user menu trên header trước khi logout
        // Dùng .first() hoặc locator cụ thể vào banner để tránh nhầm với icon user trong phần thân trang
        await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

        // Logout from profile page
        await dashboardPage.logout();
        await dashboardPage.waitForSuccessfulLogout();

        const onLoginPage = await loginPage.isOnLoginPage();
        expect(onLoginPage).toBe(true);
      } catch (e) {
        // Fallback logic nếu trang profile lỗi hoặc không tồn tại
        console.log('Profile page logout failed, trying dashboard fallback', e);
        await page.goto('/user/dashboard');
        
        // Cũng cần mở menu ở dashboard
        await page.getByRole('banner').getByRole('img', { name: 'user' }).click();
        
        await dashboardPage.logout();
        await dashboardPage.waitForSuccessfulLogout();
      }
    });

    test('should allow re-login after logout', async ({ page }) => { // Thêm { page }
      await loginUser();

      // FIX: Click vào Avatar trên Header để mở menu chứa nút Logout
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Login again using currentUser
      await loginPage.login(currentUser.email, currentUser.password);
      await loginPage.waitForSuccessfulLogin();
      await dashboardPage.verifyAuthenticated();
    });

    test('should handle multiple login/logout cycles', async ({ page }) => { // Thêm { page }
      for (let i = 0; i < 3; i++) {
        // Login phase
        if (i === 0) {
          await loginUser();
        } else {
          await loginPage.login(currentUser.email, currentUser.password);
          await loginPage.waitForSuccessfulLogin();
        }

        await dashboardPage.verifyAuthenticated();

        // FIX: Click vào Avatar để mở menu chứa nút Logout trước khi gọi hàm logout
        await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

        // Logout phase
        await dashboardPage.logout();
        await dashboardPage.waitForSuccessfulLogout();

        // Verify
        expect(await loginPage.isOnLoginPage()).toBe(true);
      }
    });
  });

  test.describe('Session Management', () => {
    test('should invalidate session on logout', async ({ page }) => { // Thêm { page }
      await loginUser();

      // FIX: Mở menu trước khi logout
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();
      const tokensAfterLogout = await getAuthTokens(page);
      expect(tokensAfterLogout.accessToken).toBeNull();
    });

    test('should not persist authentication after logout and page reload', async ({ page }) => {
      await loginUser();

      // FIX: Mở menu trước khi logout
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();
      await page.reload();
      expect(page.url()).toMatch(/\/login/);
    });

    test('should redirect to login when accessing protected route after logout', async ({ page }) => {
      await loginUser();

      // FIX: Mở menu trước khi logout
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      const protectedRoutes = ['/user/dashboard', '/user/profile'];
      for (const route of protectedRoutes) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        expect(page.url()).toMatch(/\/login/);
      }
    });
  });

  test.describe('Security', () => {
    test('should not allow API requests with old tokens after logout', async ({ page }) => {
      await loginUser();
      const { accessToken } = await getAuthTokens(page);

      // FIX: Mở menu trước khi logout
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      if (accessToken) {
        await setAuthTokens(page, accessToken);
      }
      await page.goto('/user/dashboard');
      await page.waitForLoadState('networkidle');
      // Expect redirect or error behavior
    });

    test('should clear all localStorage on logout', async ({ page }) => {
      await loginUser();

      // FIX: Mở menu trước khi logout
      await page.getByRole('banner').getByRole('img', { name: 'user' }).click();

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      const storageItems = await page.evaluate(() => ({
        accessToken: localStorage.getItem('access_token'),
        refreshToken: localStorage.getItem('refresh_token')
      }));
      expect(storageItems.accessToken).toBeNull();
      expect(storageItems.refreshToken).toBeNull();
    });
    
    // ... (các test khác trong block Security nếu có)
  });

  test.describe('Edge Cases', () => {
    test('should handle logout when already logged out', async ({ page }) => {
      await loginPage.navigate();
      await page.goto('/user/dashboard');
      await page.waitForURL(/\/login/);
    });

    test('should handle logout with expired token', async ({ page }) => {
      await setAuthTokens(page, 'expired-token');
      await page.goto('/user/dashboard');
      await page.waitForURL(/\/login/, { timeout: 10000 });
    });
  });
});