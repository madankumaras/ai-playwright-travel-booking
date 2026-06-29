import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * HomePage — Travel booking platform home page
 * Manages home page navigation and main features access
 */
export class HomePage extends BasePage {
  // Selectors
  private readonly searchFlightBtn = 'button:has-text("Search Flights")';
  private readonly searchHotelBtn = 'button:has-text("Search Hotels")';
  private readonly searchPackageBtn = 'button:has-text("Search Packages")';
  private readonly loginLink = 'a:has-text("Login")';
  private readonly signupLink = 'a:has-text("Sign Up")';
  private readonly myTripsLink = 'a:has-text("My Trips")';
  private readonly profileDropdown = '[data-test="profile-dropdown"]';
  private readonly logoutBtn = 'button:has-text("Logout")';
  private readonly promotionalBanner = '[data-test="promo-banner"]';
  private readonly featuredFlights = '[data-test="featured-flights"]';
  private readonly trendingDestinations = '[data-test="trending-destinations"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to home page
   */
  async navigate(): Promise<void> {
    await this.navigateTo('/');
    await this.waitForPageLoad();
  }

  /**
   * Click Search Flights button
   */
  async clickSearchFlights(): Promise<void> {
    await this.click(this.searchFlightBtn);
  }

  /**
   * Click Search Hotels button
   */
  async clickSearchHotels(): Promise<void> {
    await this.click(this.searchHotelBtn);
  }

  /**
   * Click Search Packages button
   */
  async clickSearchPackages(): Promise<void> {
    await this.click(this.searchPackageBtn);
  }

  /**
   * Click Login link
   */
  async clickLogin(): Promise<void> {
    await this.click(this.loginLink);
  }

  /**
   * Click Sign Up link
   */
  async clickSignup(): Promise<void> {
    await this.click(this.signupLink);
  }

  /**
   * Click My Trips link
   */
  async clickMyTrips(): Promise<void> {
    await this.click(this.myTripsLink);
  }

  /**
   * Open profile dropdown
   */
  async openProfileDropdown(): Promise<void> {
    await this.click(this.profileDropdown);
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    await this.openProfileDropdown();
    await this.click(this.logoutBtn);
  }

  /**
   * Check if promotional banner is visible
   */
  async isPromoVisible(): Promise<boolean> {
    return this.isVisible(this.promotionalBanner);
  }

  /**
   * Get promotional banner text
   */
  async getPromoText(): Promise<string> {
    return this.getText(this.promotionalBanner);
  }

  /**
   * Check if user is logged in (checks for My Trips link)
   */
  async isLoggedIn(): Promise<boolean> {
    return this.isVisible(this.myTripsLink);
  }

  /**
   * Get featured flights section
   */
  async getFeaturedFlightsCount(): Promise<number> {
    return this.getElementCount(`${this.featuredFlights} [data-test="flight-card"]`);
  }

  /**
   * Get trending destinations
   */
  async getTrendingDestinations(): Promise<string[]> {
    return this.getAllTexts(`${this.trendingDestinations} [data-test="destination-card"]`);
  }
}
