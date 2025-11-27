import { Page } from '@playwright/test';

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_INFO: 'user_info',
} as const;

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
  } catch {
    // Ignore if localStorage is not accessible
  }
}

export async function getLocalStorage(
  page: Page,
  key: string
): Promise<string | null> {
  try {
    return await page.evaluate((key) => localStorage.getItem(key), key);
  } catch {
    return null;
  }
}

export async function removeLocalStorage(page: Page, key: string): Promise<void> {
  try {
    await page.evaluate((key) => localStorage.removeItem(key), key);
  } catch {
    // Ignore if localStorage is not accessible
  }
}

export async function clearLocalStorage(page: Page): Promise<void> {
  try {
    await page.evaluate(() => localStorage.clear());
  } catch {
    // Ignore if localStorage is not accessible
  }
}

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

export async function getAuthTokens(page: Page): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
}> {
  const accessToken = await getLocalStorage(page, STORAGE_KEYS.ACCESS_TOKEN);
  const refreshToken = await getLocalStorage(page, STORAGE_KEYS.REFRESH_TOKEN);
  return { accessToken, refreshToken };
}

export async function clearAuthTokens(page: Page): Promise<void> {
  await Promise.all([
    removeLocalStorage(page, STORAGE_KEYS.ACCESS_TOKEN),
    removeLocalStorage(page, STORAGE_KEYS.REFRESH_TOKEN),
    removeLocalStorage(page, STORAGE_KEYS.USER_INFO),
  ]);
}

export async function isAuthenticated(page: Page): Promise<boolean> {
  const { accessToken } = await getAuthTokens(page);
  return accessToken !== null && accessToken !== '';
}

export async function setUserInfo(
  page: Page,
  userInfo: Record<string, unknown>
): Promise<void> {
  await setLocalStorage(page, STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
}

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
