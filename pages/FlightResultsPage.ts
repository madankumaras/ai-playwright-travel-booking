import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * FlightResultsPage — Flight search results and filtering
 */
export class FlightResultsPage extends BasePage {
  // Selectors
  private readonly flightCard = '[data-test="flight-card"]';
  private readonly selectFlightBtn = 'button:has-text("Select")';
  private readonly priceFilterMin = 'input[data-test="price-min"]';
  private readonly priceFilterMax = 'input[data-test="price-max"]';
  private readonly airlineFilter = 'input[data-test="airline-filter"]';
  private readonly durationFilter = 'select[data-test="duration-filter"]';
  private readonly stopsFilter = 'input[data-test="stops-filter"]';
  private readonly sortDropdown = 'select[data-test="sort-by"]';
  private readonly noResultsMessage = '[data-test="no-results"]';
  private readonly loadingSpinner = '[data-test="loading"]';
  private readonly resultCount = '[data-test="result-count"]';
  private readonly paginationNext = 'button[data-test="pagination-next"]';
  private readonly paginationPrev = 'button[data-test="pagination-prev"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Wait for results to load
   */
  async waitForResultsLoad(): Promise<void> {
    await this.waitForHidden(this.loadingSpinner);
    await this.waitForVisible(this.flightCard);
  }

  /**
   * Select flight by index
   */
  async selectFlight(index: number): Promise<void> {
    const flights = this.page.locator(this.flightCard);
    await flights.nth(index).locator('xpath=ancestor::*').locator(this.selectFlightBtn).click();
  }

  /**
   * Get flight count
   */
  async getFlightCount(): Promise<number> {
    return this.getElementCount(this.flightCard);
  }

  /**
   * Filter by price range
   */
  async filterByPrice(min: string, max: string): Promise<void> {
    await this.fillText(this.priceFilterMin, min);
    await this.fillText(this.priceFilterMax, max);
    await this.page.waitForTimeout(1000); // Wait for filter to apply
  }

  /**
   * Filter by airline
   */
  async filterByAirline(airline: string): Promise<void> {
    const checkbox = this.page.locator(`${this.airlineFilter}:has-text("${airline}")`);
    await checkbox.check();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Filter by duration
   */
  async filterByDuration(duration: string): Promise<void> {
    await this.selectOption(this.durationFilter, duration);
    await this.page.waitForTimeout(1000);
  }

  /**
   * Filter by stops
   */
  async filterByStops(stops: string): Promise<void> {
    const checkbox = this.page.locator(`${this.stopsFilter}:has-text("${stops}")`);
    await checkbox.check();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Sort results
   */
  async sortResults(sortBy: string): Promise<void> {
    await this.selectOption(this.sortDropdown, sortBy);
    await this.page.waitForTimeout(1000);
  }

  /**
   * Check if no results message is displayed
   */
  async isNoResultsDisplayed(): Promise<boolean> {
    return this.isVisible(this.noResultsMessage);
  }

  /**
   * Get no results message
   */
  async getNoResultsMessage(): Promise<string> {
    return this.getText(this.noResultsMessage);
  }

  /**
   * Get result count text
   */
  async getResultCount(): Promise<string> {
    return this.getText(this.resultCount);
  }

  /**
   * Click next page
   */
  async goToNextPage(): Promise<void> {
    await this.click(this.paginationNext);
    await this.waitForResultsLoad();
  }

  /**
   * Click previous page
   */
  async goToPreviousPage(): Promise<void> {
    await this.click(this.paginationPrev);
    await this.waitForResultsLoad();
  }

  /**
   * Check if next button is enabled
   */
  async isNextButtonEnabled(): Promise<boolean> {
    return this.isEnabled(this.paginationNext);
  }

  /**
   * Check if previous button is enabled
   */
  async isPreviousButtonEnabled(): Promise<boolean> {
    return this.isEnabled(this.paginationPrev);
  }

  /**
   * Get first flight price
   */
  async getFirstFlightPrice(): Promise<string> {
    return this.getText(`${this.flightCard}:first-child [data-test="price"]`);
  }

  /**
   * Get first flight duration
   */
  async getFirstFlightDuration(): Promise<string> {
    return this.getText(`${this.flightCard}:first-child [data-test="duration"]`);
  }
}
