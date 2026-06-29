import { chromium, FullConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const baseURL = process.env.BASE_URL || 'https://demo-travel.example.com';

/**
 * Global setup: Store authentication state for reuse across tests
 */
async function globalSetup(config: FullConfig) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ baseURL });

  try {
    // Navigate to login page
    await page.goto('/login');

    // Skip actual login in demo environment
    // In production, implement real login with test credentials
    const testEmail = process.env.TEST_USER_EMAIL || 'testuser@example.com';
    const testPassword = process.env.TEST_USER_PASSWORD || 'TestPassword123!';

    console.log(`Global setup: Initializing test environment at ${baseURL}`);

    // Store auth state (optional, depends on application)
    const authFile = 'auth.json';
    await page.context().storageState({ path: authFile });

    console.log('Global setup completed successfully');
  } catch (error) {
    console.warn('Global setup notice: Could not establish auth state (expected in demo mode)');
  } finally {
    await browser.close();
  }
}

export default globalSetup;
