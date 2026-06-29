import { Page, Locator, expect } from '@playwright/test';
import pino from 'pino';

/**
 * BasePage — Foundation class for all page objects
 * Provides common methods for element interaction, waiting, and utilities
 *
 * @example
 * class MyPage extends BasePage {
 *   constructor(page: Page) { super(page); }
 *   async clickButton() { await this.click('button[data-test="submit"]'); }
 * }
 */
export class BasePage {
  protected page: Page;
  protected logger = pino();

  /**
   * Initialize BasePage with Playwright Page instance
   * @param page Playwright Page object
   */
  constructor(page: Page) {
    this.page = page;
  }

  // ========== Navigation Methods ==========

  /**
   * Navigate to a URL
   * @param url URL or path to navigate
   */
  async navigateTo(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: 'networkidle' });
    this.logger.info(`Navigated to: ${url}`);
  }

  /**
   * Get current URL
   * @returns Current page URL
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Get page title
   * @returns Page title
   */
  async getPageTitle(): Promise<string> {
    return this.page.title();
  }

  /**
   * Wait for page to load
   * @param timeout Maximum time to wait in milliseconds
   */
  async waitForPageLoad(timeout = 30000): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout });
    this.logger.debug('Page loaded successfully');
  }

  // ========== Element Interaction Methods ==========

  /**
   * Get element locator
   * @param selector CSS selector
   * @returns Locator object
   */
  protected getLocator(selector: string): Locator {
    return this.page.locator(selector);
  }

  /**
   * Click on element
   * @param selector CSS selector
   */
  async click(selector: string): Promise<void> {
    try {
      await this.page.locator(selector).click({ timeout: 10000 });
      this.logger.debug(`Clicked: ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to click ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Double-click on element
   * @param selector CSS selector
   */
  async doubleClick(selector: string): Promise<void> {
    try {
      await this.page.locator(selector).dblclick({ timeout: 10000 });
      this.logger.debug(`Double-clicked: ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to double-click ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Right-click on element
   * @param selector CSS selector
   */
  async rightClick(selector: string): Promise<void> {
    try {
      await this.page.locator(selector).click({ button: 'right', timeout: 10000 });
      this.logger.debug(`Right-clicked: ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to right-click ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Fill text in input field
   * @param selector CSS selector
   * @param text Text to enter
   */
  async fillText(selector: string, text: string): Promise<void> {
    try {
      await this.page.locator(selector).fill(text);
      this.logger.debug(`Filled text in ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to fill text in ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Type text slowly (character by character)
   * @param selector CSS selector
   * @param text Text to type
   * @param delay Delay between keystrokes in milliseconds
   */
  async typeText(selector: string, text: string, delay = 50): Promise<void> {
    try {
      await this.page.locator(selector).type(text, { delay });
      this.logger.debug(`Typed text in ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to type text in ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Clear input field
   * @param selector CSS selector
   */
  async clearText(selector: string): Promise<void> {
    try {
      await this.page.locator(selector).clear();
      this.logger.debug(`Cleared text in ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to clear text in ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Get element text
   * @param selector CSS selector
   * @returns Element text content
   */
  async getText(selector: string): Promise<string> {
    try {
      const text = await this.page.locator(selector).textContent();
      this.logger.debug(`Got text from ${selector}: ${text}`);
      return text || '';
    } catch (error) {
      this.logger.error(`Failed to get text from ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Get element attribute value
   * @param selector CSS selector
   * @param attribute Attribute name
   * @returns Attribute value
   */
  async getAttribute(selector: string, attribute: string): Promise<string | null> {
    try {
      const value = await this.page.locator(selector).getAttribute(attribute);
      this.logger.debug(`Got attribute ${attribute} from ${selector}: ${value}`);
      return value;
    } catch (error) {
      this.logger.error(`Failed to get attribute ${attribute}: ${error}`);
      throw error;
    }
  }

  /**
   * Check if element is visible
   * @param selector CSS selector
   * @returns True if element is visible
   */
  async isVisible(selector: string): Promise<boolean> {
    try {
      return await this.page.locator(selector).isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Check if element is enabled
   * @param selector CSS selector
   * @returns True if element is enabled
   */
  async isEnabled(selector: string): Promise<boolean> {
    try {
      return await this.page.locator(selector).isEnabled();
    } catch {
      return false;
    }
  }

  /**
   * Check if element is checked (for checkboxes)
   * @param selector CSS selector
   * @returns True if element is checked
   */
  async isChecked(selector: string): Promise<boolean> {
    try {
      return await this.page.locator(selector).isChecked();
    } catch {
      return false;
    }
  }

  /**
   * Check checkbox
   * @param selector CSS selector
   */
  async check(selector: string): Promise<void> {
    try {
      await this.page.locator(selector).check();
      this.logger.debug(`Checked: ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to check ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Uncheck checkbox
   * @param selector CSS selector
   */
  async uncheck(selector: string): Promise<void> {
    try {
      await this.page.locator(selector).uncheck();
      this.logger.debug(`Unchecked: ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to uncheck ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Select option from dropdown
   * @param selector CSS selector (select element)
   * @param value Option value to select
   */
  async selectOption(selector: string, value: string): Promise<void> {
    try {
      await this.page.locator(selector).selectOption(value);
      this.logger.debug(`Selected option ${value} in ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to select option in ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Get selected option value
   * @param selector CSS selector (select element)
   * @returns Selected option value
   */
  async getSelectedOption(selector: string): Promise<string | null> {
    try {
      return await this.page.locator(selector).inputValue();
    } catch (error) {
      this.logger.error(`Failed to get selected option: ${error}`);
      throw error;
    }
  }

  /**
   * Hover over element
   * @param selector CSS selector
   */
  async hover(selector: string): Promise<void> {
    try {
      await this.page.locator(selector).hover();
      this.logger.debug(`Hovered over: ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to hover over ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Scroll to element
   * @param selector CSS selector
   */
  async scrollToElement(selector: string): Promise<void> {
    try {
      await this.page.locator(selector).scrollIntoViewIfNeeded();
      this.logger.debug(`Scrolled to: ${selector}`);
    } catch (error) {
      this.logger.error(`Failed to scroll to ${selector}: ${error}`);
      throw error;
    }
  }

  /**
   * Scroll page by amount
   * @param direction Direction to scroll ('up', 'down', 'left', 'right')
   * @param amount Amount to scroll in pixels
   */
  async scroll(direction: 'up' | 'down' | 'left' | 'right', amount = 300): Promise<void> {
    const scrollScript = {
      up: `window.scrollBy(0, -${amount})`,
      down: `window.scrollBy(0, ${amount})`,
      left: `window.scrollBy(-${amount}, 0)`,
      right: `window.scrollBy(${amount}, 0)`,
    };
    await this.page.evaluate(scrollScript[direction]);
    this.logger.debug(`Scrolled ${direction} by ${amount}px`);
  }

  // ========== Wait Methods ==========

  /**
   * Wait for element to be visible
   * @param selector CSS selector
   * @param timeout Maximum time to wait in milliseconds
   */
  async waitForVisible(selector: string, timeout = 10000): Promise<void> {
    await this.page.locator(selector).waitFor({ state: 'visible', timeout });
    this.logger.debug(`Element visible: ${selector}`);
  }

  /**
   * Wait for element to be hidden
   * @param selector CSS selector
   * @param timeout Maximum time to wait in milliseconds
   */
  async waitForHidden(selector: string, timeout = 10000): Promise<void> {
    await this.page.locator(selector).waitFor({ state: 'hidden', timeout });
    this.logger.debug(`Element hidden: ${selector}`);
  }

  /**
   * Wait for element to be attached to DOM
   * @param selector CSS selector
   * @param timeout Maximum time to wait in milliseconds
   */
  async waitForAttached(selector: string, timeout = 10000): Promise<void> {
    await this.page.locator(selector).waitFor({ state: 'attached', timeout });
    this.logger.debug(`Element attached: ${selector}`);
  }

  /**
   * Wait for specific text to appear in element
   * @param selector CSS selector
   * @param text Expected text
   * @param timeout Maximum time to wait
   */
  async waitForText(selector: string, text: string, timeout = 10000): Promise<void> {
    await expect(this.page.locator(selector)).toContainText(text, { timeout });
    this.logger.debug(`Text found in ${selector}: ${text}`);
  }

  /**
   * Get element count
   * @param selector CSS selector
   * @returns Number of matching elements
   */
  async getElementCount(selector: string): Promise<number> {
    return await this.page.locator(selector).count();
  }

  /**
   * Get all element texts
   * @param selector CSS selector
   * @returns Array of text contents
   */
  async getAllTexts(selector: string): Promise<string[]> {
    return await this.page.locator(selector).allTextContents();
  }

  // ========== JavaScript Execution Methods ==========

  /**
   * Execute JavaScript code
   * @param script JavaScript code to execute
   * @param args Arguments to pass to script
   * @returns Script result
   */
  async executeScript<T>(script: string, ...args: any[]): Promise<T> {
    try {
      const result = await this.page.evaluate(script, ...args);
      this.logger.debug('JavaScript executed successfully');
      return result as T;
    } catch (error) {
      this.logger.error(`Failed to execute JavaScript: ${error}`);
      throw error;
    }
  }

  /**
   * Get CSS property value
   * @param selector CSS selector
   * @param property CSS property name
   * @returns Property value
   */
  async getCssProperty(selector: string, property: string): Promise<string> {
    try {
      return await this.page.locator(selector).evaluate((el, prop) => {
        return window.getComputedStyle(el).getPropertyValue(prop);
      }, property);
    } catch (error) {
      this.logger.error(`Failed to get CSS property: ${error}`);
      throw error;
    }
  }

  // ========== Alert Methods ==========

  /**
   * Accept alert dialog
   */
  async acceptAlert(): Promise<void> {
    this.page.on('dialog', async (dialog) => {
      await dialog.accept();
    });
    this.logger.debug('Alert accepted');
  }

  /**
   * Dismiss alert dialog
   */
  async dismissAlert(): Promise<void> {
    this.page.on('dialog', async (dialog) => {
      await dialog.dismiss();
    });
    this.logger.debug('Alert dismissed');
  }

  // ========== Screenshot & Video Methods ==========

  /**
   * Take screenshot of the page
   * @param fileName Screenshot file name
   */
  async takeScreenshot(fileName: string): Promise<void> {
    const path = `screenshots/${fileName}-${Date.now()}.png`;
    await this.page.screenshot({ path, fullPage: true });
    this.logger.info(`Screenshot saved: ${path}`);
  }

  /**
   * Take screenshot of specific element
   * @param selector CSS selector
   * @param fileName Screenshot file name
   */
  async takeElementScreenshot(selector: string, fileName: string): Promise<void> {
    const path = `screenshots/${fileName}-${Date.now()}.png`;
    await this.page.locator(selector).screenshot({ path });
    this.logger.info(`Element screenshot saved: ${path}`);
  }

  // ========== Form Methods ==========

  /**
   * Fill form with object data
   * @param formData Object with selector keys and value values
   */
  async fillForm(formData: Record<string, string>): Promise<void> {
    for (const [selector, value] of Object.entries(formData)) {
      await this.fillText(selector, value);
    }
    this.logger.debug('Form filled successfully');
  }

  /**
   * Submit form by selector
   * @param selector Form selector
   */
  async submitForm(selector: string): Promise<void> {
    await this.page.locator(selector).evaluate((form: HTMLFormElement) => form.submit());
    this.logger.debug(`Form submitted: ${selector}`);
  }

  // ========== Table Methods ==========

  /**
   * Get table data as 2D array
   * @param tableSelector Table selector
   * @param rowSelector Row selector (relative to table)
   * @param cellSelector Cell selector (relative to row)
   * @returns 2D array of table data
   */
  async getTableData(
    tableSelector: string,
    rowSelector: string,
    cellSelector: string
  ): Promise<string[][]> {
    try {
      const rows = await this.page.locator(`${tableSelector} ${rowSelector}`).count();
      const tableData: string[][] = [];

      for (let i = 0; i < rows; i++) {
        const cells = await this.page
          .locator(`${tableSelector} ${rowSelector}`)
          .nth(i)
          .locator(cellSelector)
          .allTextContents();
        tableData.push(cells);
      }
      return tableData;
    } catch (error) {
      this.logger.error(`Failed to get table data: ${error}`);
      throw error;
    }
  }

  // ========== Window/Tab Methods ==========

  /**
   * Switch to new tab/window
   */
  async switchToNewTab(): Promise<Page> {
    const newPage = await this.page.context().waitForEvent('page');
    this.logger.debug('Switched to new tab');
    return newPage;
  }

  /**
   * Get all tabs/windows
   */
  async getAllPages(): Promise<Page[]> {
    return this.page.context().pages();
  }

  /**
   * Close current tab
   */
  async closeTab(): Promise<void> {
    await this.page.close();
    this.logger.debug('Tab closed');
  }

  // ========== Assertion Methods ==========

  /**
   * Assert element is visible
   * @param selector CSS selector
   */
  async assertVisible(selector: string): Promise<void> {
    await expect(this.page.locator(selector)).toBeVisible();
    this.logger.debug(`Assertion passed: ${selector} is visible`);
  }

  /**
   * Assert element contains text
   * @param selector CSS selector
   * @param text Expected text
   */
  async assertText(selector: string, text: string): Promise<void> {
    await expect(this.page.locator(selector)).toContainText(text);
    this.logger.debug(`Assertion passed: ${selector} contains text "${text}"`);
  }

  /**
   * Assert element has attribute with value
   * @param selector CSS selector
   * @param attribute Attribute name
   * @param value Expected value
   */
  async assertAttribute(selector: string, attribute: string, value: string): Promise<void> {
    await expect(this.page.locator(selector)).toHaveAttribute(attribute, value);
    this.logger.debug(`Assertion passed: ${selector}[${attribute}] = "${value}"`);
  }

  /**
   * Assert URL contains text
   * @param urlPart Expected URL part
   */
  async assertUrlContains(urlPart: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(urlPart));
    this.logger.debug(`Assertion passed: URL contains "${urlPart}"`);
  }

  /**
   * Assert page title
   * @param title Expected title
   */
  async assertTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(title);
    this.logger.debug(`Assertion passed: Page title is "${title}"`);
  }
}
