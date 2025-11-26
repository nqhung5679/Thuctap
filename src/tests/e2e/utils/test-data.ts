/**
 * Test Data Generation Utilities
 * Provides functions for creating isolated test data to prevent test interference
 */

/**
 * Generates a unique email address for test isolation
 * @param prefix - Optional prefix for the email (default: 'test')
 * @returns A unique email address with timestamp
 * @example
 * generateUniqueEmail() // returns 'test-1700000000000@example.com'
 * generateUniqueEmail('user') // returns 'user-1700000000000@example.com'
 */
export function generateUniqueEmail(prefix: string = 'test'): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}-${timestamp}-${random}@example.com`;
}

/**
 * Generates a unique username for test isolation
 * @param prefix - Optional prefix for the username (default: 'user')
 * @returns A unique username with timestamp
 */
export function generateUniqueUsername(prefix: string = 'user'): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * Generates a secure password for testing
 * @param length - Password length (default: 12)
 * @returns A randomly generated password
 */
export function generatePassword(length: number = 12): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const special = '!@#$%^&*';
  const all = uppercase + lowercase + numbers + special;

  let password = '';
  // Ensure at least one of each type
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];

  // Fill remaining with random characters
  for (let i = password.length; i < length; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }

  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

/**
 * Test user credentials interface
 */
export interface TestUser {
  email: string;
  username: string;
  password: string;
  fullName?: string;
}

/**
 * Creates a complete test user with all credentials
 * @param overrides - Optional partial user data to override defaults
 * @returns A complete test user object
 */
export function createTestUser(overrides?: Partial<TestUser>): TestUser {
  const defaultUser: TestUser = {
    email: generateUniqueEmail(),
    username: generateUniqueUsername(),
    password: generatePassword(),
    fullName: `Test User ${Date.now()}`,
  };

  return { ...defaultUser, ...overrides };
}

/**
 * Predefined test users for common scenarios
 */
export const TEST_USERS = {
  VALID: {
    email: 'valid.user@example.com',
    password: 'ValidPass123!',
    username: 'validuser',
  },
  INVALID: {
    email: 'invalid@example.com',
    password: 'WrongPassword123!',
    username: 'invaliduser',
  },
} as const;

/**
 * Test data for validation scenarios
 */
export const VALIDATION_DATA = {
  INVALID_EMAILS: [
    'notanemail',
    '@example.com',
    'user@',
    'user @example.com',
    '',
  ],
  WEAK_PASSWORDS: [
    '123',
    'short',
    'nouppercaseordigits',
    '',
  ],
  INVALID_NAMES: [
    '',
    ' ',
    'a',
  ],
} as const;

/**
 * Wait for a specified duration (useful for debugging)
 * @param ms - Milliseconds to wait
 */
export async function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Generates a random string of specified length
 * @param length - Length of the string
 * @returns Random alphanumeric string
 */
export function randomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
