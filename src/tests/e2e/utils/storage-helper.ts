import { Page } from '@playwright/test';

/**
 * Storage Helper Utilities
 * Provides utilities for managing localStorage and sessionStorage in tests
 */

/**
 * Storage keys used in the application
 * Should match the STORAGE_KEYS from the application
 */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_INFO: 'user_info',
} as const;

/**
 * Sets an item in localStorage
 * @param page - Playwright page object
 * @param key - Storage key
 * @param value - Value to store
 */
export async function setLocalStorage(
  page: Page,
  key: string,
  value: string
): Promise<void> {
  try {
    await page.evaluate(
      ({ key, value }) => {
        localStorage.setItem(key, value);
      },
      { key, value }
    );
  } catch (error) {
    // Ignore if localStorage is not accessible
  }
}

/**
 * Gets an item from localStorage
 * @param page - Playwright page object
 * @param key - Storage key
 * @returns The stored value or null
 */
export async function getLocalStorage(
  page: Page,
  key: string
): Promise<string | null> {
  try {
    return await page.evaluate(
      (key) => {
        return localStorage.getItem(key);
      },
      key
    );
  } catch (error) {
    // Return null if localStorage is not accessible
    return null;
  }
}

/**
 * Removes an item from localStorage
 * @param page - Playwright page object
 * @param key - Storage key
 */
export async function removeLocalStorage(
  page: Page,
  key: string
): Promise<void> {
  try {
    await page.evaluate(
      (key) => {
        localStorage.removeItem(key);
      },
      key
    );
  } catch (error) {
    // Ignore if localStorage is not accessible
  }
}

/**
 * Clears all localStorage
 * @param page - Playwright page object
 */
export async function clearLocalStorage(page: Page): Promise<void> {
  try {
    await page.evaluate(() => {
      localStorage.clear();
    });
  } catch (error) {
    // Ignore errors if localStorage is not accessible yet (e.g., on about:blank)
    // This can happen before the page navigates to the actual URL
  }
}

/**
 * Sets authentication tokens in localStorage
 * @param page - Playwright page object
 * @param accessToken - Access token
 * @param refreshToken - Optional refresh token
 */
export async function setAuthTokens(
  page: Page,
  accessToken: string,
  refreshToken?: string
): Promise<void> {
  await setLocalStorage(page, STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  if (refreshToken) {
    await setLocalStorage(page, STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }
}

/**
 * Gets authentication tokens from localStorage
 * @param page - Playwright page object
 * @returns Object with access and refresh tokens
 */
export async function getAuthTokens(page: Page): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
}> {
  const accessToken = await getLocalStorage(page, STORAGE_KEYS.ACCESS_TOKEN);
  const refreshToken = await getLocalStorage(page, STORAGE_KEYS.REFRESH_TOKEN);
  return { accessToken, refreshToken };
}

/**
 * Clears authentication tokens from localStorage
 * @param page - Playwright page object
 */
export async function clearAuthTokens(page: Page): Promise<void> {
  await removeLocalStorage(page, STORAGE_KEYS.ACCESS_TOKEN);
  await removeLocalStorage(page, STORAGE_KEYS.REFRESH_TOKEN);
  await removeLocalStorage(page, STORAGE_KEYS.USER_INFO);
}

/**
 * Checks if user is authenticated (has valid tokens)
 * @param page - Playwright page object
 * @returns true if authenticated
 */
export async function isAuthenticated(page: Page): Promise<boolean> {
  const { accessToken } = await getAuthTokens(page);
  return accessToken !== null && accessToken !== '';
}

/**
 * Sets user info in localStorage
 * @param page - Playwright page object
 * @param userInfo - User information object
 */
export async function setUserInfo(
  page: Page,
  userInfo: Record<string, unknown>
): Promise<void> {
  await setLocalStorage(page, STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
}

/**
 * Gets user info from localStorage
 * @param page - Playwright page object
 * @returns Parsed user info object or null
 */
export async function getUserInfo(
  page: Page
): Promise<Record<string, unknown> | null> {
  const userInfoStr = await getLocalStorage(page, STORAGE_KEYS.USER_INFO);
  if (!userInfoStr) return null;

  try {
    return JSON.parse(userInfoStr);
  } catch {
    return null;
  }
}
