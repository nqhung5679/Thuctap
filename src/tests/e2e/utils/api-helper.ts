/**
 * API Helper for E2E Tests
 * Provides utilities to interact with the backend API for test setup and teardown
 */

import { TestUser } from './test-data';

const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8386';

interface ApiResponse<T = any> {
  data?: T;
  error?: {
    message: string;
    [key: string]: any;
  };
}

/**
 * Makes an API request for test purposes
 */
async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (response.ok) {
      if (response.status === 204) {
        return { data: null as T };
      }
      const data = await response.json();
      return { data };
    } else {
      const errorData = await response.json().catch(() => ({
        error: { message: `HTTP ${response.status}: ${response.statusText}` }
      }));
      return errorData;
    }
  } catch (error) {
    console.error('API Request failed:', error);
    return {
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
}

/**
 * Registers a new user via API
 * @param user - User data to register
 * @returns Response with user data or error
 */
export async function registerTestUser(user: Partial<TestUser> & { email: string; password: string }): Promise<ApiResponse> {
  return apiRequest('/api/users/register', {
    method: 'POST',
    body: JSON.stringify({
      email: user.email,
      password: user.password,
      username: user.username || user.email.split('@')[0],
      fullName: user.fullName || `Test User ${Date.now()}`,
    }),
  });
}

/**
 * Logs in a user and returns authentication tokens
 * @param email - User email
 * @param password - User password
 * @returns Response with tokens or error
 */
export async function loginTestUser(email: string, password: string): Promise<ApiResponse> {
  return apiRequest('/api/users/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Deletes a user account (if the API supports it)
 * @param userId - User ID to delete
 * @param token - Authentication token
 */
export async function deleteTestUser(userId: string, token: string): Promise<ApiResponse> {
  return apiRequest(`/api/users/${userId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
}

/**
 * Seeds a test user: registers if doesn't exist, or verifies login if exists
 * @param user - User credentials to seed
 * @returns true if user is ready to use
 */
export async function seedTestUser(user: { email: string; password: string; username?: string; fullName?: string }): Promise<boolean> {
  // First, try to login (in case user already exists)
  const loginResponse = await loginTestUser(user.email, user.password);

  if (loginResponse.data) {
    console.log(`✓ Test user already exists: ${user.email}`);
    return true;
  }

  // If login fails, try to register
  const registerResponse = await registerTestUser(user);

  if (registerResponse.data) {
    console.log(`✓ Test user registered: ${user.email}`);
    return true;
  }

  // Check if error is "email already taken" - this means user exists but password is wrong
  if (registerResponse.error?.message?.includes('email') ||
      registerResponse.error?.message?.includes('exist') ||
      registerResponse.error?.message?.includes('taken')) {
    console.warn(`⚠ User exists but password mismatch: ${user.email}`);
    console.warn(`  This might cause test failures. Consider using a unique test user or resetting the password.`);
    return false;
  }

  console.error(`✗ Failed to seed test user: ${user.email}`, registerResponse.error);
  return false;
}

/**
 * Seeds multiple test users
 * @param users - Array of users to seed
 * @returns true if all users were seeded successfully
 */
export async function seedTestUsers(users: Array<{ email: string; password: string; username?: string; fullName?: string }>): Promise<boolean> {
  const results = await Promise.all(users.map(seedTestUser));
  return results.every(result => result === true);
}

/**
 * Checks if backend API is reachable
 */
export async function isBackendReady(): Promise<boolean> {
  try {
    const response = await fetch(API_BASE_URL, { method: 'HEAD' });
    return response.ok || response.status === 404; // 404 is ok, means server is running
  } catch {
    return false;
  }
}

/**
 * Waits for backend to be ready with timeout
 * @param timeoutMs - Maximum time to wait in milliseconds
 * @param checkIntervalMs - Interval between checks
 */
export async function waitForBackend(timeoutMs: number = 30000, checkIntervalMs: number = 1000): Promise<boolean> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeoutMs) {
    if (await isBackendReady()) {
      return true;
    }
    await new Promise(resolve => setTimeout(resolve, checkIntervalMs));
  }

  return false;
}
