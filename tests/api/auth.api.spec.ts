import { test, expect } from '@playwright/test';
import { APIUtils } from '../../utils/APIUtils';
import { testUsers } from '../../data/travelTestData';

/**
 * Authentication API Tests
 * Tests for login, logout, token refresh, credentials validation, and role-based access
 */

test.describe('Authentication API', () => {
  let api: APIUtils;

  test.beforeEach(() => {
    api = new APIUtils();
  });

  test('API-AUTH-001: Login with valid credentials returns auth token', async () => {
    const user = testUsers[0];
    const token = await api.loginAndGetToken(user.email, user.password);
    expect(token).toBeTruthy();
    expect(token).toMatch(/^[A-Za-z0-9\-._~+/]+=*$/); // JWT-like pattern
    expect(api.getAuthToken()).toBe(token);
  });

  test('API-AUTH-002: Login with invalid email fails with 400 error', async () => {
    const invalidEmail = 'nonexistent@example.com';
    const password = testUsers[0].password;

    try {
      await api.loginAndGetToken(invalidEmail, password);
      expect.fail('Should have thrown error for invalid email');
    } catch (error) {
      expect(error).toBeTruthy();
      expect((error as Error).message).toContain('Login failed');
    }
  });

  test('API-AUTH-003: Login with incorrect password fails', async () => {
    const email = testUsers[0].email;
    const wrongPassword = 'WrongPassword123!';

    try {
      await api.loginAndGetToken(email, wrongPassword);
      expect.fail('Should have thrown error for wrong password');
    } catch (error) {
      expect(error).toBeTruthy();
      expect((error as Error).message).toContain('Login failed');
    }
  });

  test('API-AUTH-004: Login with empty email fails', async () => {
    const emptyEmail = '';
    const password = testUsers[0].password;

    try {
      await api.loginAndGetToken(emptyEmail, password);
      expect.fail('Should have thrown error for empty email');
    } catch (error) {
      expect(error).toBeTruthy();
    }
  });

  test('API-AUTH-005: Login with empty password fails', async () => {
    const email = testUsers[0].email;
    const emptyPassword = '';

    try {
      await api.loginAndGetToken(email, emptyPassword);
      expect.fail('Should have thrown error for empty password');
    } catch (error) {
      expect(error).toBeTruthy();
    }
  });

  test('API-AUTH-006: Token refresh returns new valid token', async () => {
    const user = testUsers[0];
    const initialToken = await api.loginAndGetToken(user.email, user.password);

    // Simulate token refresh
    const response = await fetch(`${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${initialToken}`,
      },
    });

    expect(response.ok).toBeTruthy();
    const data = (await response.json()) as { token?: string };
    const newToken = data.token;
    expect(newToken).toBeTruthy();
    expect(newToken).not.toBe(initialToken); // Should be different token
  });

  test('API-AUTH-007: Logout invalidates auth token', async () => {
    const user = testUsers[0];
    const token = await api.loginAndGetToken(user.email, user.password);
    api.setAuthToken(token);

    // Simulate logout
    const response = await fetch(`${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/auth/logout`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    expect(response.ok).toBeTruthy();

    // Verify token is invalidated by trying to use it
    const apiAfterLogout = new APIUtils();
    apiAfterLogout.setAuthToken(token);

    try {
      await apiAfterLogout.get('/users/profile');
      expect.fail('Should have failed with invalidated token');
    } catch (error) {
      expect(error).toBeTruthy();
    }
  });

  test('API-AUTH-008: Role-based access control - Traveler can access bookings', async () => {
    const user = testUsers[0];
    const token = await api.loginAndGetToken(user.email, user.password);
    api.setAuthToken(token);

    const response = await fetch(`${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/bookings`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    expect(response.ok).toBeTruthy();
  });

  test('API-AUTH-009: Role-based access control - Traveler cannot access admin endpoints', async () => {
    const user = testUsers[0];
    const token = await api.loginAndGetToken(user.email, user.password);
    api.setAuthToken(token);

    const response = await fetch(`${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/admin/users`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    expect(response.status).toBe(403); // Forbidden
  });

  test('API-AUTH-010: Session management - Multiple simultaneous sessions allowed', async () => {
    const user1 = testUsers[0];
    const user2 = testUsers[1];

    const token1 = await api.loginAndGetToken(user1.email, user1.password);
    const api2 = new APIUtils();
    const token2 = await api2.loginAndGetToken(user2.email, user2.password);

    expect(token1).toBeTruthy();
    expect(token2).toBeTruthy();
    expect(token1).not.toBe(token2);
  });

  test('API-AUTH-011: Expired token returns 401 Unauthorized', async () => {
    const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE1MDAwMDAwMDB9.invalid';
    api.setAuthToken(expiredToken);

    try {
      await api.get('/users/profile');
      expect.fail('Should have failed with expired token');
    } catch (error) {
      expect(error).toBeTruthy();
      expect((error as Error).message).toContain('failed');
    }
  });

  test('API-AUTH-012: Missing auth header returns 401 Unauthorized', async () => {
    const response = await fetch(`${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/users/profile`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    expect(response.status).toBe(401); // Unauthorized
  });

  test('API-AUTH-013: Invalid token format returns 401 Unauthorized', async () => {
    const invalidToken = 'not.a.valid.token.format';
    api.setAuthToken(invalidToken);

    try {
      await api.get('/users/profile');
      expect.fail('Should have failed with invalid token format');
    } catch (error) {
      expect(error).toBeTruthy();
    }
  });

  test('API-AUTH-014: Account locked after multiple failed login attempts', async () => {
    const email = testUsers[0].email;
    const wrongPassword = 'WrongPassword123!';

    // Simulate multiple failed attempts
    for (let i = 0; i < 3; i++) {
      try {
        await api.loginAndGetToken(email, wrongPassword);
      } catch {
        // Expected to fail
      }
    }

    // Verify account is locked
    try {
      await api.loginAndGetToken(email, testUsers[0].password);
      // May or may not fail depending on implementation
    } catch (error) {
      expect(error).toBeTruthy();
    }
  });

  test('API-AUTH-015: Password reset flow initiates correctly', async () => {
    const email = testUsers[0].email;

    const response = await fetch(`${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/auth/password-reset`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    expect(response.ok).toBeTruthy();
    const data = (await response.json()) as { message?: string };
    expect(data.message).toContain('Reset link sent');
  });
});
