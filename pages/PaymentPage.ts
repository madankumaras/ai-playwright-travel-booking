import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * PaymentPage — Payment processing and methods
 */
export class PaymentPage extends BasePage {
  // Selectors
  private readonly creditCardRadio = 'input[data-test="payment-credit-card"]';
  private readonly debitCardRadio = 'input[data-test="payment-debit-card"]';
  private readonly digitalWalletRadio = 'input[data-test="payment-digital-wallet"]';
  private readonly achTransferRadio = 'input[data-test="payment-ach"]';
  private readonly cardNumberInput = 'input[data-test="card-number"]';
  private readonly expiryInput = 'input[data-test="expiry"]';
  private readonly cvvInput = 'input[data-test="cvv"]';
  private readonly cardholderInput = 'input[data-test="cardholder"]';
  private readonly billingAddressInput = 'input[data-test="billing-address"]';
  private readonly billingCityInput = 'input[data-test="billing-city"]';
  private readonly billingZipInput = 'input[data-test="billing-zip"]';
  private readonly walletSelect = 'select[data-test="wallet"]';
  private readonly bankSelect = 'select[data-test="bank"]';
  private readonly payButton = 'button[data-test="pay-btn"]';
  private readonly orderSummary = '[data-test="order-summary"]';
  private readonly totalAmount = '[data-test="total-amount"]';
  private readonly errorMessage = '[data-test="error-message"]';
  private readonly successMessage = '[data-test="success-message"]';
  private readonly fraudWarning = '[data-test="fraud-warning"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Wait for payment page to load
   */
  async waitForPageLoad(): Promise<void> {
    await super.waitForPageLoad();
    await this.waitForVisible(this.payButton);
  }

  /**
   * Select credit card payment
   */
  async selectCreditCard(): Promise<void> {
    await this.check(this.creditCardRadio);
  }

  /**
   * Select debit card payment
   */
  async selectDebitCard(): Promise<void> {
    await this.check(this.debitCardRadio);
  }

  /**
   * Select digital wallet payment
   */
  async selectDigitalWallet(): Promise<void> {
    await this.check(this.digitalWalletRadio);
  }

  /**
   * Select ACH transfer payment
   */
  async selectAchTransfer(): Promise<void> {
    await this.check(this.achTransferRadio);
  }

  /**
   * Fill card details
   */
  async fillCardDetails(
    cardNumber: string,
    expiry: string,
    cvv: string,
    cardholder: string
  ): Promise<void> {
    await this.fillText(this.cardNumberInput, cardNumber);
    await this.fillText(this.expiryInput, expiry);
    await this.fillText(this.cvvInput, cvv);
    await this.fillText(this.cardholderInput, cardholder);
  }

  /**
   * Fill billing address
   */
  async fillBillingAddress(
    address: string,
    city: string,
    zip: string
  ): Promise<void> {
    await this.fillText(this.billingAddressInput, address);
    await this.fillText(this.billingCityInput, city);
    await this.fillText(this.billingZipInput, zip);
  }

  /**
   * Select digital wallet
   */
  async selectWallet(walletName: string): Promise<void> {
    await this.selectOption(this.walletSelect, walletName);
  }

  /**
   * Select bank for ACH
   */
  async selectBank(bankName: string): Promise<void> {
    await this.selectOption(this.bankSelect, bankName);
  }

  /**
   * Click pay button
   */
  async clickPay(): Promise<void> {
    await this.click(this.payButton);
    await this.waitForPageLoad();
  }

  /**
   * Get total amount
   */
  async getTotalAmount(): Promise<number> {
    const text = await this.getText(this.totalAmount);
    return parseFloat(text.replace(/[^\d.]/g, ''));
  }

  /**
   * Check if payment error is displayed
   */
  async isErrorDisplayed(): Promise<boolean> {
    return this.isVisible(this.errorMessage);
  }

  /**
   * Get error message
   */
  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage);
  }

  /**
   * Check if success message is displayed
   */
  async isSuccessDisplayed(): Promise<boolean> {
    return this.isVisible(this.successMessage);
  }

  /**
   * Check if fraud warning is displayed
   */
  async isFraudWarningDisplayed(): Promise<boolean> {
    return this.isVisible(this.fraudWarning);
  }

  /**
   * Check if pay button is enabled
   */
  async isPayButtonEnabled(): Promise<boolean> {
    return this.isEnabled(this.payButton);
  }

  /**
   * Get order summary items
   */
  async getOrderSummaryItems(): Promise<string[]> {
    return this.getAllTexts(`${this.orderSummary} [data-test="item"]`);
  }

  /**
   * Get order summary total
   */
  async getOrderSummaryTotal(): Promise<number> {
    const text = await this.getText(`${this.orderSummary} [data-test="total"]`);
    return parseFloat(text.replace(/[^\d.]/g, ''));
  }
}
