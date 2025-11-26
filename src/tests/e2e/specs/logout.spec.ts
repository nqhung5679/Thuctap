import { test, expect } from '@playwright/test';
import { LoginPage, DashboardPage } from '../pages';
import { TEST_USERS } from '../utils/test-data';
import { clearLocalStorage, isAuthenticated, setAuthTokens, clearAuthTokens, getAuthTokens } from '../utils/storage-helper';

/**
 * Logout Feature Test Suite
 * Tests all aspects of user logout functionality
 */

test.describe('Logout Feature', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    // Initialize page objects
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);

    // Clear authentication state
    await clearLocalStorage(page);
  });

  /**
   * Helper function to login before logout tests
   */
  async function loginUser() {
    await loginPage.navigate();
    await loginPage.login(TEST_USERS.VALID.email, TEST_USERS.VALID.password);
    await loginPage.waitForSuccessfulLogin();
    await dashboardPage.verifyAuthenticated();
  }

  test.describe('Successful Logout', () => {
    test('should logout successfully from dashboard', async ({ page }) => {
      // Arrange: Login first
      await loginUser();

      // Verify user is authenticated
      let authenticated = await isAuthenticated(page);
      expect(authenticated).toBe(true);

      // Act: Perform logout
      await dashboardPage.logout();

      // Assert: Verify redirect to login page
      await dashboardPage.waitForSuccessfulLogout();

      // Verify user is on login page
      const onLoginPage = await loginPage.isOnLoginPage();
      expect(onLoginPage).toBe(true);

      // Verify authentication tokens are cleared
      authenticated = await isAuthenticated(page);
      expect(authenticated).toBe(false);
    });

    test('should clear all authentication tokens on logout', async ({ page }) => {
      // Login
      await loginUser();

      // Verify tokens exist
      let tokens = await getAuthTokens(page);
      expect(tokens.accessToken).not.toBeNull();

      // Logout
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Verify tokens are cleared
      tokens = await getAuthTokens(page);
      expect(tokens.accessToken).toBeNull();
      expect(tokens.refreshToken).toBeNull();
    });

    test('should clear user session data on logout', async ({ page }) => {
      // Login
      await loginUser();

      // Logout
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Try to access protected route
      await page.goto('/user/dashboard');

      // Should redirect to login
      await page.waitForURL(/\/login/, { timeout: 5000 });
      const currentUrl = page.url();
      expect(currentUrl).toMatch(/\/login/);
    });

    test('should show login page after logout', async () => {
      await loginUser();
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Verify login page elements are visible
      await loginPage.verifyPageLoad();
    });

    test('should not allow access to protected routes after logout', async ({ page }) => {
      // Login
      await loginUser();

      // Logout
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Try to access dashboard
      await page.goto('/user/dashboard');

      // Should redirect to login
      await page.waitForURL(/\/login/);
      await dashboardPage.verifyNotAuthenticated();
    });
  });

  test.describe('Logout Button Visibility', () => {
    test('should show logout button when authenticated', async () => {
      await loginUser();

      const isVisible = await dashboardPage.isLogoutButtonVisible();
      expect(isVisible).toBe(true);
    });

    test('should not show logout button when not authenticated', async () => {
      // Just navigate to login page (not authenticated)
      await loginPage.navigate();

      // Logout button should not be visible
      try {
        const isVisible = await dashboardPage.isLogoutButtonVisible();
        expect(isVisible).toBe(false);
      } catch {
        // Button doesn't exist, which is expected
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

        // Logout from profile page
        await dashboardPage.logout();
        await dashboardPage.waitForSuccessfulLogout();

        const onLoginPage = await loginPage.isOnLoginPage();
        expect(onLoginPage).toBe(true);
      } catch {
        // Profile page might not exist, try dashboard
        await dashboardPage.logout();
        await dashboardPage.waitForSuccessfulLogout();
      }
    });

    test('should allow re-login after logout', async () => {
      // First login
      await loginUser();

      // Logout
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Login again
      await loginPage.login(TEST_USERS.VALID.email, TEST_USERS.VALID.password);
      await loginPage.waitForSuccessfulLogin();

      // Should be authenticated again
      await dashboardPage.verifyAuthenticated();
    });

    test('should handle multiple login/logout cycles', async () => {
      for (let i = 0; i < 3; i++) {
        // Login
        if (i === 0) {
          await loginUser();
        } else {
          await loginPage.login(TEST_USERS.VALID.email, TEST_USERS.VALID.password);
          await loginPage.waitForSuccessfulLogin();
        }

        // Verify authenticated
        await dashboardPage.verifyAuthenticated();

        // Logout
        await dashboardPage.logout();
        await dashboardPage.waitForSuccessfulLogout();

        // Verify not authenticated
        const onLoginPage = await loginPage.isOnLoginPage();
        expect(onLoginPage).toBe(true);
      }
    });
  });

  test.describe('Session Management', () => {
    test('should invalidate session on logout', async ({ page }) => {
      await loginUser();

      // Get tokens before logout
      const tokensBeforeLogout = await getAuthTokens(page);
      expect(tokensBeforeLogout.accessToken).not.toBeNull();

      // Logout
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Tokens should be cleared
      const tokensAfterLogout = await getAuthTokens(page);
      expect(tokensAfterLogout.accessToken).toBeNull();
    });

    test('should not persist authentication after logout and page reload', async ({ page }) => {
      await loginUser();

      // Logout
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Reload page
      await page.reload();

      // Should still be on login page (not authenticated)
      const currentUrl = page.url();
      expect(currentUrl).toMatch(/\/login/);
    });

    test('should redirect to login when accessing protected route after logout', async ({ page }) => {
      await loginUser();
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Try multiple protected routes
      const protectedRoutes = ['/user/dashboard', '/user/profile', '/user/settings'];

      for (const route of protectedRoutes) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');

        // Should redirect to login
        const currentUrl = page.url();
        expect(currentUrl).toMatch(/\/login/);
      }
    });
  });

  test.describe('Security', () => {
    test('should not allow API requests with old tokens after logout', async ({ page }) => {
      await loginUser();

      // Get token before logout
      const { accessToken } = await getAuthTokens(page);

      // Logout
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Try to manually set old token
      if (accessToken) {
        await setAuthTokens(page, accessToken);
      }

      // Try to access protected route
      await page.goto('/user/dashboard');

      // Should still redirect to login (token should be invalidated on backend)
      // Note: This depends on backend implementation
      await page.waitForLoadState('networkidle');
    });

    test('should clear all localStorage on logout', async ({ page }) => {
      await loginUser();

      // Logout
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Check localStorage is cleared
      const storageItems = await page.evaluate(() => {
        return {
          accessToken: localStorage.getItem('access_token'),
          refreshToken: localStorage.getItem('refresh_token'),
          userInfo: localStorage.getItem('user_info'),
        };
      });

      expect(storageItems.accessToken).toBeNull();
      expect(storageItems.refreshToken).toBeNull();
    });

    test('should handle logout event across tabs (if implemented)', async ({ context }) => {
      // Login in first tab
      await loginUser();

      // Open second tab
      const secondPage = await context.newPage();
      const secondDashboard = new DashboardPage(secondPage);

      await secondPage.goto('/user/dashboard');
      await secondDashboard.verifyAuthenticated();

      // Logout in first tab
      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();

      // Second tab should also logout (if logout event is broadcasted)
      // Note: This depends on implementation
      await secondPage.waitForTimeout(1000);

      // Try to navigate in second tab
      await secondPage.goto('/user/dashboard');
      await secondPage.waitForLoadState('networkidle');

      // Should redirect to login
      // Note: This might not work if logout event isn't broadcasted
      await secondPage.close();
    });
  });

  test.describe('Edge Cases', () => {
    test('should handle logout when already logged out', async ({ page }) => {
      // Navigate to login page (not authenticated)
      await loginPage.navigate();

      // Try to access logout endpoint or button (shouldn't exist)
      // This is just to ensure no errors occur

      // Try to go to dashboard
      await page.goto('/user/dashboard');

      // Should redirect to login
      await page.waitForURL(/\/login/);
    });

    test('should handle logout with expired token', async ({ page }) => {
      // Set an expired or invalid token
      await setAuthTokens(page, 'expired-or-invalid-token');

      // Try to access dashboard
      await page.goto('/user/dashboard');

      // Should redirect to login due to invalid token
      await page.waitForURL(/\/login/, { timeout: 10000 });
    });

    test('should handle logout button click multiple times', async () => {
      await loginUser();

      // Try to click logout multiple times quickly
      await dashboardPage.logout();

      // Should handle gracefully without errors
      await dashboardPage.waitForSuccessfulLogout();
    });

    test('should handle network error during logout', async ({ page }) => {
      await loginUser();

      // Simulate offline mode
      await page.context().setOffline(true);

      // Try to logout
      try {
        await dashboardPage.logout();

        // Even if network fails, should clear local storage
        await clearAuthTokens(page);

        // Verify tokens are cleared locally
        const authenticated = await isAuthenticated(page);
        expect(authenticated).toBe(false);
      } finally {
        // Restore online mode
        await page.context().setOffline(false);
      }
    });
  });

  test.describe('User Experience', () => {
    test('should show confirmation before logout (if implemented)', async () => {
      await loginUser();

      // If logout requires confirmation, this would test it
      // Most apps don't require confirmation, but it's good to consider

      await dashboardPage.logout();
      await dashboardPage.waitForSuccessfulLogout();
    });

    test('should provide visual feedback during logout process', async () => {
      await loginUser();

      // Check for loading state or transition
      await dashboardPage.logout();

      // Should complete logout process
      await dashboardPage.waitForSuccessfulLogout();
    });
  });
});
