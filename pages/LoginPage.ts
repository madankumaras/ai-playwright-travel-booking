import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * LoginPage — User authentication and login
 */
export class LoginPage extends BasePage {
  // Selectors
  private readonly emailInput = 'input[data-test="email"]';
  private readonly passwordInput = 'input[data-test="password"]';
  private readonly loginBtn = 'button[data-test="login-btn"]';
  private readonly rememberMeCheckbox = 'input[data-test="remember-me"]';
  private readonly forgotPasswordLink = 'a:has-text("Forgot Password")';
  private readonly signupLink = 'a:has-text("Sign Up")';
  private readonly errorMessage = '[data-test="error-message"]';
  private readonly successMessage = '[data-test="success-message"]';
  private readonly accountLockedMessage = '[data-test="account-locked"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to login page
   */
  async navigate(): Promise<void> {
    await this.navigateTo('/login');
    await this.waitForPageLoad();
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<void> {
    await this.fillText(this.emailInput, email);
    await this.fillText(this.passwordInput, password);
    await this.click(this.loginBtn);
    await this.waitForPageLoad();
  }

  /**
   * Login with remember me
   */
  async loginWithRememberMe(email: string, password: string): Promise<void> {
    await this.fillText(this.emailInput, email);
    await this.fillText(this.passwordInput, password);
    await this.check(this.rememberMeCheckbox);
    await this.click(this.loginBtn);
    await this.waitForPageLoad();
  }

  /**
   * Get error message
   */
  async getErrorMessage(): Promise<string> {
    await this.waitForVisible(this.errorMessage);
    return this.getText(this.errorMessage);
  }

  /**
   * Check if error message is displayed
   */
  async isErrorDisplayed(): Promise<boolean> {
    return this.isVisible(this.errorMessage);
  }

  /**
   * Check if account locked message is displayed
   */
  async isAccountLockedMessageDisplayed(): Promise<boolean> {
    return this.isVisible(this.accountLockedMessage);
  }

  /**
   * Click Forgot Password link
   */
  async clickForgotPassword(): Promise<void> {
    await this.click(this.forgotPasswordLink);
  }

  /**
   * Click Sign Up link
   */
  async clickSignup(): Promise<void> {
    await this.click(this.signupLink);
  }

  /**
   * Check if remember me is checked
   */
  async isRememberMeChecked(): Promise<boolean> {
    return this.isChecked(this.rememberMeCheckbox);
  }

  /**
   * Get login button state
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    return this.isEnabled(this.loginBtn);
  }

  /**
   * Check if page has success message
   */
  async hasSuccessMessage(): Promise<boolean> {
    return this.isVisible(this.successMessage);
  }
}
