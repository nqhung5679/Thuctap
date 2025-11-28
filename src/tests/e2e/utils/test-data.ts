export function generateUniqueEmail(prefix: string = 'test'): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}-${timestamp}-${random}@example.com`;
}

export function generateUniqueUsername(prefix: string = 'user'): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}_${timestamp}_${random}`;
}

export function generatePassword(length: number = 12): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const special = '!@#$%^&*';
  const all = uppercase + lowercase + numbers + special;

  const requiredChars = [
    uppercase[Math.floor(Math.random() * uppercase.length)],
    lowercase[Math.floor(Math.random() * lowercase.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    special[Math.floor(Math.random() * special.length)],
  ];

  const remainingLength = Math.max(0, length - requiredChars.length);
  const randomChars = Array.from({ length: remainingLength }, () =>
    all[Math.floor(Math.random() * all.length)]
  );

  const password = [...requiredChars, ...randomChars];
  return password.sort(() => Math.random() - 0.5).join('');
}

export interface TestUser {
  email: string;
  username: string;
  password: string;
  fullName?: string;
}

export function createTestUser(overrides?: Partial<TestUser>): TestUser {
  const defaultUser: TestUser = {
    email: generateUniqueEmail(),
    username: generateUniqueUsername(),
    password: generatePassword(),
    fullName: `Test User ${Date.now()}`,
  };

  return { ...defaultUser, ...overrides };
}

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

export const VALIDATION_DATA = {
  INVALID_EMAILS: ['notanemail', '@example.com', 'user@', 'user @example.com', ''],
  WEAK_PASSWORDS: ['123', 'short', 'nouppercaseordigits', ''],
  INVALID_NAMES: ['', ' ', 'a'],
} as const;

export function randomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from({ length }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join('');
}
