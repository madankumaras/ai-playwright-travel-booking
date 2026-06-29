import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * AdminPage — Admin functions and management
 */
export class AdminPage extends BasePage {
  // Selectors
  private readonly usersTab = '[data-test="users-tab"]';
  private readonly bookingsTab = '[data-test="bookings-tab"]';
  private readonly paymentsTab = '[data-test="payments-tab"]';
  private readonly reportsTab = '[data-test="reports-tab"]';
  private readonly settingsTab = '[data-test="settings-tab"]';
  private readonly usersList = '[data-test="users-list"]';
  private readonly userCard = '[data-test="user-card"]';
  private readonly bookingsList = '[data-test="bookings-list"]';
  private readonly bookingCard = '[data-test="booking-card"]';
  private readonly paymentsList = '[data-test="payments-list"]';
  private readonly paymentCard = '[data-test="payment-card"]';
  private readonly reportsList = '[data-test="reports-list"]';
  private readonly reportCard = '[data-test="report-card"]';
  private readonly searchInput = 'input[data-test="search"]';
  private readonly filterDropdown = 'select[data-test="filter"]';
  private readonly sortDropdown = 'select[data-test="sort"]';
  private readonly viewDetailsBtn = 'button:has-text("View Details")';
  private readonly editBtn = 'button:has-text("Edit")';
  private readonly deleteBtn = 'button:has-text("Delete")';
  private readonly confirmDialogBtn = 'button:has-text("Confirm")';
  private readonly cancelDialogBtn = 'button:has-text("Cancel")';
  private readonly noDataMessage = '[data-test="no-data"]';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to admin page
   */
  async navigate(): Promise<void> {
    await this.navigateTo('/admin');
    await this.waitForPageLoad();
  }

  /**
   * Click users tab
   */
  async clickUsersTab(): Promise<void> {
    await this.click(this.usersTab);
  }

  /**
   * Click bookings tab
   */
  async clickBookingsTab(): Promise<void> {
    await this.click(this.bookingsTab);
  }

  /**
   * Click payments tab
   */
  async clickPaymentsTab(): Promise<void> {
    await this.click(this.paymentsTab);
  }

  /**
   * Click reports tab
   */
  async clickReportsTab(): Promise<void> {
    await this.click(this.reportsTab);
  }

  /**
   * Click settings tab
   */
  async clickSettingsTab(): Promise<void> {
    await this.click(this.settingsTab);
  }

  /**
   * Get users count
   */
  async getUsersCount(): Promise<number> {
    return this.getElementCount(this.userCard);
  }

  /**
   * Get bookings count
   */
  async getBookingsCount(): Promise<number> {
    return this.getElementCount(this.bookingCard);
  }

  /**
   * Get payments count
   */
  async getPaymentsCount(): Promise<number> {
    return this.getElementCount(this.paymentCard);
  }

  /**
   * Get reports count
   */
  async getReportsCount(): Promise<number> {
    return this.getElementCount(this.reportCard);
  }

  /**
   * Search in admin panel
   */
  async search(query: string): Promise<void> {
    await this.fillText(this.searchInput, query);
    await this.page.waitForTimeout(1000);
  }

  /**
   * Filter results
   */
  async filter(filterValue: string): Promise<void> {
    await this.selectOption(this.filterDropdown, filterValue);
  }

  /**
   * Sort results
   */
  async sort(sortValue: string): Promise<void> {
    await this.selectOption(this.sortDropdown, sortValue);
  }

  /**
   * View details of item by index
   */
  async viewDetails(index: number): Promise<void> {
    const items = this.page.locator('[data-test*="-card"]');
    await items.nth(index).locator('xpath=ancestor::*').locator(this.viewDetailsBtn).click();
  }

  /**
   * Edit item by index
   */
  async editItem(index: number): Promise<void> {
    const items = this.page.locator('[data-test*="-card"]');
    await items.nth(index).locator('xpath=ancestor::*').locator(this.editBtn).click();
  }

  /**
   * Delete item by index
   */
  async deleteItem(index: number): Promise<void> {
    const items = this.page.locator('[data-test*="-card"]');
    await items.nth(index).locator('xpath=ancestor::*').locator(this.deleteBtn).click();
  }

  /**
   * Confirm deletion dialog
   */
  async confirmDelete(): Promise<void> {
    await this.click(this.confirmDialogBtn);
  }

  /**
   * Cancel deletion dialog
   */
  async cancelDelete(): Promise<void> {
    await this.click(this.cancelDialogBtn);
  }

  /**
   * Check if no data message is displayed
   */
  async isNoDataDisplayed(): Promise<boolean> {
    return this.isVisible(this.noDataMessage);
  }

  /**
   * Get no data message
   */
  async getNoDataMessage(): Promise<string> {
    return this.getText(this.noDataMessage);
  }

  /**
   * Refresh data
   */
  async refreshData(): Promise<void> {
    await this.page.reload();
    await this.waitForPageLoad();
  }
}
