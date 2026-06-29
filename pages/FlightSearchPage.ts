import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * FlightSearchPage — Flight search form and filters
 */
export class FlightSearchPage extends BasePage {
  // Selectors
  private readonly originInput = 'input[data-test="origin"]';
  private readonly destinationInput = 'input[data-test="destination"]';
  private readonly departureDateInput = 'input[data-test="departure-date"]';
  private readonly returnDateInput = 'input[data-test="return-date"]';
  private readonly roundTripRadio = 'input[data-test="round-trip"]';
  private readonly oneWayRadio = 'input[data-test="one-way"]';
  private readonly passengersSelect = 'select[data-test="passengers"]';
  private readonly cabinClassSelect = 'select[data-test="cabin-class"]';
  private readonly searchBtn = 'button[data-test="search-btn"]';
  private readonly clearBtn = 'button[data-test="clear-btn"]';
  private readonly suggestionsList = '[data-test="suggestions"]';
  private readonly suggestionItem = '[data-test="suggestion-item"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to flight search page
   */
  async navigate(): Promise<void> {
    await this.navigateTo('/flights');
    await this.waitForPageLoad();
  }

  /**
   * Set origin city
   */
  async setOrigin(city: string): Promise<void> {
    await this.fillText(this.originInput, city);
    await this.page.waitForTimeout(500); // Wait for suggestions
    const suggestion = this.page.locator(this.suggestionItem).first();
    if (await suggestion.isVisible()) {
      await suggestion.click();
    }
  }

  /**
   * Set destination city
   */
  async setDestination(city: string): Promise<void> {
    await this.fillText(this.destinationInput, city);
    await this.page.waitForTimeout(500);
    const suggestion = this.page.locator(this.suggestionItem).first();
    if (await suggestion.isVisible()) {
      await suggestion.click();
    }
  }

  /**
   * Set departure date
   */
  async setDepartureDate(date: string): Promise<void> {
    await this.fillText(this.departureDateInput, date);
  }

  /**
   * Set return date
   */
  async setReturnDate(date: string): Promise<void> {
    await this.fillText(this.returnDateInput, date);
  }

  /**
   * Select round trip
   */
  async selectRoundTrip(): Promise<void> {
    await this.check(this.roundTripRadio);
  }

  /**
   * Select one way
   */
  async selectOneWay(): Promise<void> {
    await this.check(this.oneWayRadio);
  }

  /**
   * Set number of passengers
   */
  async setPassengers(count: string): Promise<void> {
    await this.selectOption(this.passengersSelect, count);
  }

  /**
   * Set cabin class
   */
  async setCabinClass(cabinClass: string): Promise<void> {
    await this.selectOption(this.cabinClassSelect, cabinClass);
  }

  /**
   * Click search button
   */
  async clickSearch(): Promise<void> {
    await this.click(this.searchBtn);
    await this.waitForPageLoad();
  }

  /**
   * Clear search form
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
   * Get origin value
   */
  async getOrigin(): Promise<string> {
    return this.getAttribute(this.originInput, 'value') || '';
  }

  /**
   * Get destination value
   */
  async getDestination(): Promise<string> {
    return this.getAttribute(this.destinationInput, 'value') || '';
  }

  /**
   * Get selected passengers count
   */
  async getPassengersCount(): Promise<string | null> {
    return this.getSelectedOption(this.passengersSelect);
  }

  /**
   * Get selected cabin class
   */
  async getCabinClass(): Promise<string | null> {
    return this.getSelectedOption(this.cabinClassSelect);
  }

  /**
   * Get suggestions count
   */
  async getSuggestionsCount(): Promise<number> {
    return this.getElementCount(this.suggestionItem);
  }
}
