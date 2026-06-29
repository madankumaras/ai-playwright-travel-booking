import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * HotelSearchPage — Hotel search form and options
 */
export class HotelSearchPage extends BasePage {
  // Selectors
  private readonly locationInput = 'input[data-test="location"]';
  private readonly checkInDateInput = 'input[data-test="check-in-date"]';
  private readonly checkOutDateInput = 'input[data-test="check-out-date"]';
  private readonly guestsSelect = 'select[data-test="guests"]';
  private readonly roomsSelect = 'select[data-test="rooms"]';
  private readonly searchBtn = 'button[data-test="search-btn"]';
  private readonly clearBtn = 'button[data-test="clear-btn"]';
  private readonly suggestionsList = '[data-test="suggestions"]';
  private readonly suggestionItem = '[data-test="suggestion-item"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to hotel search page
   */
  async navigate(): Promise<void> {
    await this.navigateTo('/hotels');
    await this.waitForPageLoad();
  }

  /**
   * Set location
   */
  async setLocation(location: string): Promise<void> {
    await this.fillText(this.locationInput, location);
    await this.page.waitForTimeout(500);
    const suggestion = this.page.locator(this.suggestionItem).first();
    if (await suggestion.isVisible()) {
      await suggestion.click();
    }
  }

  /**
   * Set check-in date
   */
  async setCheckInDate(date: string): Promise<void> {
    await this.fillText(this.checkInDateInput, date);
  }

  /**
   * Set check-out date
   */
  async setCheckOutDate(date: string): Promise<void> {
    await this.fillText(this.checkOutDateInput, date);
  }

  /**
   * Set number of guests
   */
  async setGuests(count: string): Promise<void> {
    await this.selectOption(this.guestsSelect, count);
  }

  /**
   * Set number of rooms
   */
  async setRooms(count: string): Promise<void> {
    await this.selectOption(this.roomsSelect, count);
  }

  /**
   * Click search button
   */
  async clickSearch(): Promise<void> {
    await this.click(this.searchBtn);
    await this.waitForPageLoad();
  }

  /**
   * Clear form
   */
  async clearForm(): Promise<void> {
    await this.click(this.clearBtn);
  }

  /**
   * Check if search button is enabled
   */
  async isSearchButtonEnabled(): Promise<boolean> {
    return this.isEnabled(this.searchBtn);
  }

  /**
   * Get location value
   */
  async getLocation(): Promise<string> {
    return this.getAttribute(this.locationInput, 'value') || '';
  }

  /**
   * Get check-in date value
   */
  async getCheckInDate(): Promise<string> {
    return this.getAttribute(this.checkInDateInput, 'value') || '';
  }

  /**
   * Get check-out date value
   */
  async getCheckOutDate(): Promise<string> {
    return this.getAttribute(this.checkOutDateInput, 'value') || '';
  }

  /**
   * Get suggestions count
   */
  async getSuggestionsCount(): Promise<number> {
    return this.getElementCount(this.suggestionItem);
  }

  /**
   * Get selected guests count
   */
  async getGuestsCount(): Promise<string | null> {
    return this.getSelectedOption(this.guestsSelect);
  }

  /**
   * Get selected rooms count
   */
  async getRoomsCount(): Promise<string | null> {
    return this.getSelectedOption(this.roomsSelect);
  }
}
