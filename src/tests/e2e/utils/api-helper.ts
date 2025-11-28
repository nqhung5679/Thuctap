import { TestUser } from './test-data';

const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8386';

interface ApiResponse<T = unknown> {
  data?: T;
  error?: {
    message: string;
    [key: string]: unknown;
  };
}

async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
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
    }

    const errorData = await response.json().catch(() => ({
      error: { message: `HTTP ${response.status}: ${response.statusText}` },
    }));
    return errorData;
  } catch (error) {
    console.error('API Request failed:', error);
    return {
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
}

export async function registerTestUser(
  user: Partial<TestUser> & { email: string; password: string }
): Promise<ApiResponse> {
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

export async function loginTestUser(
  email: string,
  password: string
): Promise<ApiResponse> {
  return apiRequest('/api/users/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function deleteTestUser(
  userId: string,
  token: string
): Promise<ApiResponse> {
  return apiRequest(`/api/users/${userId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function seedTestUser(user: {
  email: string;
  password: string;
  username?: string;
  fullName?: string;
}): Promise<boolean> {
  const loginResponse = await loginTestUser(user.email, user.password);

  if (loginResponse.data) {
    console.log(`✓ Test user already exists: ${user.email}`);
    return true;
  }

  const registerResponse = await registerTestUser(user);

  if (registerResponse.data) {
    console.log(`✓ Test user registered: ${user.email}`);
    return true;
  }

  const errorMessage = registerResponse.error?.message?.toLowerCase() || '';
  const isEmailTaken =
    errorMessage.includes('email') ||
    errorMessage.includes('exist') ||
    errorMessage.includes('taken');

  if (isEmailTaken) {
    console.warn(`⚠ User exists but password mismatch: ${user.email}`);
    console.warn(
      '  This might cause test failures. Consider using a unique test user or resetting the password.'
    );
    return false;
  }

  console.error(`✗ Failed to seed test user: ${user.email}`, registerResponse.error);
  return false;
}

export async function seedTestUsers(
  users: Array<{
    email: string;
    password: string;
    username?: string;
    fullName?: string;
  }>
): Promise<boolean> {
  const results = await Promise.all(users.map(seedTestUser));
  return results.every((result) => result === true);
}

export async function isBackendReady(): Promise<boolean> {
  try {
    const response = await fetch(API_BASE_URL, { method: 'HEAD' });
    return response.ok || response.status === 404;
  } catch {
    return false;
  }
}

export async function waitForBackend(
  timeoutMs: number = 30000,
  checkIntervalMs: number = 1000
): Promise<boolean> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeoutMs) {
    if (await isBackendReady()) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, checkIntervalMs));
  }

  return false;
}
