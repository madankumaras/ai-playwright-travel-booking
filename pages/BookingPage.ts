import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * BookingPage — Booking details and review
 */
export class BookingPage extends BasePage {
  // Selectors
  private readonly firstNameInput = 'input[data-test="first-name"]';
  private readonly lastNameInput = 'input[data-test="last-name"]';
  private readonly dobInput = 'input[data-test="dob"]';
  private readonly passportInput = 'input[data-test="passport"]';
  private readonly emailInput = 'input[data-test="email"]';
  private readonly phoneInput = 'input[data-test="phone"]';
  private readonly totalPrice = '[data-test="total-price"]';
  private readonly priceBreakdown = '[data-test="price-breakdown"]';
  private readonly promoCodeInput = 'input[data-test="promo-code"]';
  private readonly applyPromoBtn = 'button[data-test="apply-promo"]';
  private readonly removePromoBtn = 'button[data-test="remove-promo"]';
  private readonly promoErrorMessage = '[data-test="promo-error"]';
  private readonly promoSuccessMessage = '[data-test="promo-success"]';
  private readonly mealSelectionRadio = 'input[data-test="meal-option"]';
  private readonly baggageAddOnCheckbox = 'input[data-test="baggage-addon"]';
  private readonly insuranceCheckbox = 'input[data-test="insurance"]';
  private readonly continueBtn = 'button[data-test="continue-btn"]';
  private readonly cancelBtn = 'button[data-test="cancel-btn"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Wait for booking page to load
   */
  async waitForPageLoad(): Promise<void> {
    await super.waitForPageLoad();
    await this.waitForVisible(this.totalPrice);
  }

  /**
   * Fill traveler details
   */
  async fillTravelerDetails(
    firstName: string,
    lastName: string,
    dob: string,
    passport: string
  ): Promise<void> {
    await this.fillText(this.firstNameInput, firstName);
    await this.fillText(this.lastNameInput, lastName);
    await this.fillText(this.dobInput, dob);
    await this.fillText(this.passportInput, passport);
  }

  /**
   * Set contact information
   */
  async setContactInfo(email: string, phone: string): Promise<void> {
    await this.fillText(this.emailInput, email);
    await this.fillText(this.phoneInput, phone);
  }

  /**
   * Get total price
   */
  async getTotalPrice(): Promise<number> {
    const priceText = await this.getText(this.totalPrice);
    return parseFloat(priceText.replace(/[^\d.]/g, ''));
  }

  /**
   * Get price breakdown
   */
  async getPriceBreakdown(): Promise<Record<string, number>> {
    const breakdown: Record<string, number> = {};
    const items = await this.page
      .locator(`${this.priceBreakdown} [data-test="breakdown-item"]`)
      .count();

    for (let i = 0; i < items; i++) {
      const label = await this.page
        .locator(`${this.priceBreakdown} [data-test="breakdown-item"]`)
        .nth(i)
        .locator('[data-test="breakdown-label"]')
        .textContent();
      const value = await this.page
        .locator(`${this.priceBreakdown} [data-test="breakdown-item"]`)
        .nth(i)
        .locator('[data-test="breakdown-value"]')
        .textContent();

      if (label && value) {
        breakdown[label.trim()] = parseFloat(value.replace(/[^\d.]/g, ''));
      }
    }

    return breakdown;
  }

  /**
   * Apply promo code
   */
  async applyPromoCode(code: string): Promise<boolean> {
    await this.fillText(this.promoCodeInput, code);
    await this.click(this.applyPromoBtn);
    await this.page.waitForTimeout(1000);

    const hasError = await this.isVisible(this.promoErrorMessage);
    return !hasError;
  }

  /**
   * Remove promo code
   */
  async removePromoCode(): Promise<void> {
    await this.click(this.removePromoBtn);
  }

  /**
   * Get promo error message
   */
  async getPromoErrorMessage(): Promise<string> {
    return this.getText(this.promoErrorMessage);
  }

  /**
   * Check if promo success message is displayed
   */
  async hasPromoSuccess(): Promise<boolean> {
    return this.isVisible(this.promoSuccessMessage);
  }

  /**
   * Select meal option
   */
  async selectMeal(mealOption: string): Promise<void> {
    const mealCheckbox = this.page.locator(
      `${this.mealSelectionRadio}:has-text("${mealOption}")`
    );
    await mealCheckbox.check();
  }

  /**
   * Add baggage
   */
  async addBaggage(): Promise<void> {
    await this.check(this.baggageAddOnCheckbox);
  }

  /**
   * Add travel insurance
   */
  async addInsurance(): Promise<void> {
    await this.check(this.insuranceCheckbox);
  }

  /**
   * Check if baggage is added
   */
  async isBaggageAdded(): Promise<boolean> {
    return this.isChecked(this.baggageAddOnCheckbox);
  }

  /**
   * Check if insurance is added
   */
  async isInsuranceAdded(): Promise<boolean> {
    return this.isChecked(this.insuranceCheckbox);
  }

  /**
   * Click continue button
   */
  async clickContinue(): Promise<void> {
    await this.click(this.continueBtn);
    await this.waitForPageLoad();
  }

  /**
   * Click cancel button
   */
  async clickCancel(): Promise<void> {
    await this.click(this.cancelBtn);
  }

  /**
   * Check if continue button is enabled
   */
  async isContinueButtonEnabled(): Promise<boolean> {
    return this.isEnabled(this.continueBtn);
  }
}
