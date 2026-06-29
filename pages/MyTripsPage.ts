import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * MyTripsPage — Manage user bookings and trips
 */
export class MyTripsPage extends BasePage {
  // Selectors
  private readonly tripCard = '[data-test="trip-card"]';
  private readonly viewDetailsBtn = 'button:has-text("View Details")';
  private readonly cancelTripBtn = 'button:has-text("Cancel Trip")';
  private readonly editTripBtn = 'button:has-text("Edit")';
  private readonly modifyDatesBtn = 'button:has-text("Modify Dates")';
  private readonly downloadReceiptBtn = 'button:has-text("Download Receipt")';
  private readonly tripStatusBadge = '[data-test="trip-status"]';
  private readonly noTripsMessage = '[data-test="no-trips"]';
  private readonly tripCount = '[data-test="trip-count"]';
  private readonly filterTabs = '[data-test="filter-tab"]';
  private readonly upcomingTab = '[data-test="upcoming-tab"]';
  private readonly completedTab = '[data-test="completed-tab"]';
  private readonly cancelledTab = '[data-test="cancelled-tab"]';
  private readonly searchInput = 'input[data-test="search-input"]';
  private readonly sortDropdown = 'select[data-test="sort-by"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to my trips page
   */
  async navigate(): Promise<void> {
    await this.navigateTo('/my-trips');
    await this.waitForPageLoad();
  }

  /**
   * Get trip count
   */
  async getTripCount(): Promise<number> {
    return this.getElementCount(this.tripCard);
  }

  /**
   * View trip details by index
   */
  async viewTripDetails(index: number): Promise<void> {
    const trips = this.page.locator(this.tripCard);
    await trips.nth(index).locator('xpath=ancestor::*').locator(this.viewDetailsBtn).click();
  }

  /**
   * Cancel trip by index
   */
  async cancelTrip(index: number): Promise<void> {
    const trips = this.page.locator(this.tripCard);
    await trips.nth(index).locator('xpath=ancestor::*').locator(this.cancelTripBtn).click();
  }

  /**
   * Edit trip by index
   */
  async editTrip(index: number): Promise<void> {
    const trips = this.page.locator(this.tripCard);
    await trips.nth(index).locator('xpath=ancestor::*').locator(this.editTripBtn).click();
  }

  /**
   * Modify trip dates by index
   */
  async modifyTripDates(index: number): Promise<void> {
    const trips = this.page.locator(this.tripCard);
    await trips.nth(index).locator('xpath=ancestor::*').locator(this.modifyDatesBtn).click();
  }

  /**
   * Download receipt by index
   */
  async downloadReceipt(index: number): Promise<void> {
    const trips = this.page.locator(this.tripCard);
    await trips.nth(index).locator('xpath=ancestor::*').locator(this.downloadReceiptBtn).click();
  }

  /**
   * Check if no trips message is displayed
   */
  async isNoTripsDisplayed(): Promise<boolean> {
    return this.isVisible(this.noTripsMessage);
  }

  /**
   * Get no trips message
   */
  async getNoTripsMessage(): Promise<string> {
    return this.getText(this.noTripsMessage);
  }

  /**
   * Get trip status by index
   */
  async getTripStatus(index: number): Promise<string> {
    const trips = this.page.locator(this.tripCard);
    return trips.nth(index).locator(this.tripStatusBadge).textContent() || '';
  }

  /**
   * Click upcoming trips tab
   */
  async clickUpcomingTab(): Promise<void> {
    await this.click(this.upcomingTab);
  }

  /**
   * Click completed trips tab
   */
  async clickCompletedTab(): Promise<void> {
    await this.click(this.completedTab);
  }

  /**
   * Click cancelled trips tab
   */
  async clickCancelledTab(): Promise<void> {
    await this.click(this.cancelledTab);
  }

  /**
   * Search trips by keyword
   */
  async searchTrips(keyword: string): Promise<void> {
    await this.fillText(this.searchInput, keyword);
    await this.page.waitForTimeout(1000);
  }

  /**
   * Sort trips
   */
  async sortTrips(sortBy: string): Promise<void> {
    await this.selectOption(this.sortDropdown, sortBy);
  }

  /**
   * Get all trip details
   */
  async getAllTripDetails(): Promise<Array<{ status: string; details: string }>> {
    const trips = await this.page.locator(this.tripCard).count();
    const details = [];

    for (let i = 0; i < trips; i++) {
      const trip = this.page.locator(this.tripCard).nth(i);
      const status = await trip.locator(this.tripStatusBadge).textContent();
      const detailText = await trip.textContent();
      details.push({
        status: status || 'Unknown',
        details: detailText || '',
      });
    }

    return details;
  }
}
