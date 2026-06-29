import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * HotelResultsPage — Hotel search results and filtering
 */
export class HotelResultsPage extends BasePage {
  // Selectors
  private readonly hotelCard = '[data-test="hotel-card"]';
  private readonly selectHotelBtn = 'button:has-text("Select")';
  private readonly priceFilterMin = 'input[data-test="price-min"]';
  private readonly priceFilterMax = 'input[data-test="price-max"]';
  private readonly starRatingFilter = 'input[data-test="star-rating"]';
  private readonly amenitiesFilter = 'input[data-test="amenities"]';
  private readonly guestRatingFilter = 'select[data-test="guest-rating"]';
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
    await this.waitForVisible(this.hotelCard);
  }

  /**
   * Select hotel by index
   */
  async selectHotel(index: number): Promise<void> {
    const hotels = this.page.locator(this.hotelCard);
    await hotels.nth(index).locator('xpath=ancestor::*').locator(this.selectHotelBtn).click();
  }

  /**
   * Get hotel count
   */
  async getHotelCount(): Promise<number> {
    return this.getElementCount(this.hotelCard);
  }

  /**
   * Filter by price range
   */
  async filterByPrice(min: string, max: string): Promise<void> {
    await this.fillText(this.priceFilterMin, min);
    await this.fillText(this.priceFilterMax, max);
    await this.page.waitForTimeout(1000);
  }

  /**
   * Filter by star rating
   */
  async filterByStarRating(rating: string): Promise<void> {
    const checkbox = this.page.locator(`${this.starRatingFilter}:has-text("${rating}")`);
    await checkbox.check();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Filter by amenities
   */
  async filterByAmenities(amenity: string): Promise<void> {
    const checkbox = this.page.locator(`${this.amenitiesFilter}:has-text("${amenity}")`);
    await checkbox.check();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Filter by guest rating
   */
  async filterByGuestRating(rating: string): Promise<void> {
    await this.selectOption(this.guestRatingFilter, rating);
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
   * Get first hotel price
   */
  async getFirstHotelPrice(): Promise<string> {
    return this.getText(`${this.hotelCard}:first-child [data-test="price"]`);
  }

  /**
   * Get first hotel name
   */
  async getFirstHotelName(): Promise<string> {
    return this.getText(`${this.hotelCard}:first-child [data-test="hotel-name"]`);
  }

  /**
   * Get first hotel rating
   */
  async getFirstHotelRating(): Promise<string> {
    return this.getText(`${this.hotelCard}:first-child [data-test="rating"]`);
  }
}
