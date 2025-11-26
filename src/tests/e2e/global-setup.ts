/**
 * Global Setup for Playwright Tests
 * Runs once before all tests to prepare the test environment
 */

import { FullConfig } from '@playwright/test';
import { seedTestUsers, waitForBackend } from './utils/api-helper';
import { TEST_USERS } from './utils/test-data';

async function globalSetup(config: FullConfig) {
  console.log('\n🔧 Running global setup for E2E tests...\n');

  // 1. Wait for backend to be ready
  console.log('⏳ Waiting for backend API to be ready...');
  const backendReady = await waitForBackend(30000, 2000);

  if (!backendReady) {
    console.error('❌ Backend API is not ready. Tests may fail.');
    console.error('   Make sure your backend server is running at:', process.env.VITE_API_BASE_URL || 'http://localhost:8386');
    return;
  }

  console.log('✓ Backend API is ready\n');

  // 2. Seed test users
  console.log('👤 Seeding test users...');

  const usersToSeed = [
    {
      email: TEST_USERS.VALID.email,
      password: TEST_USERS.VALID.password,
      username: TEST_USERS.VALID.username,
      fullName: 'Valid Test User',
    },
    // Add more test users as needed
  ];

  const success = await seedTestUsers(usersToSeed);

  if (success) {
    console.log('\n✅ Global setup completed successfully!\n');
  } else {
    console.warn('\n⚠️  Global setup completed with warnings. Some tests may fail.\n');
  }
}

export default globalSetup;
