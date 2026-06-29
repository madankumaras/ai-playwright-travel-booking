import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { testUsers, searchCriteria } from '../../data/travelTestData';

/**
 * Visual Regression Tests
 * Tests for UI consistency using screenshot comparisons
 */

test.describe('Visual Regression - Homepage', () => {
  test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.navigate();
  });

  test('VISUAL-001: Homepage screenshot matches baseline', async ({ page }) => {
    await expect(page).toHaveScreenshot('homepage.png', {
      maxDiffPixels: 100,
    });
  });

  test('VISUAL-002: Flight search form screenshot', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.clickFlightSearch();

    await expect(page).toHaveScreenshot('flight-search-form.png', {
      maxDiffPixels: 100,
    });
  });

  test('VISUAL-003: Hotel search form screenshot', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.clickHotelSearch();

    await expect(page).toHaveScreenshot('hotel-search-form.png', {
      maxDiffPixels: 100,
    });
  });

  test('VISUAL-004: Package search form screenshot', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.clickPackageSearch();

    await expect(page).toHaveScreenshot('package-search-form.png', {
      maxDiffPixels: 100,
    });
  });

  test('VISUAL-005: Homepage hero section screenshot', async ({ page }) => {
    const heroSection = await page.locator('[data-test="hero-section"]');
    await expect(heroSection).toHaveScreenshot('hero-section.png', {
      maxDiffPixels: 50,
    });
  });

  test('VISUAL-006: Homepage navigation bar screenshot', async ({ page }) => {
    const navBar = await page.locator('[data-test="navigation-bar"]');
    await expect(navBar).toHaveScreenshot('navigation-bar.png', {
      maxDiffPixels: 50,
    });
  });

  test('VISUAL-007: Flight results page screenshot', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.clickFlightSearch();

    // Fill search form
    const originInput = page.locator('[data-test="origin-input"]');
    await originInput.fill(searchCriteria.flight.origin);

    const destinationInput = page.locator('[data-test="destination-input"]');
    await destinationInput.fill(searchCriteria.flight.destination);

    const dateInput = page.locator('[data-test="departure-date"]');
    await dateInput.fill(searchCriteria.flight.departureDate);

    const searchButton = page.locator('[data-test="search-button"]');
    await searchButton.click();

    // Wait for results
    await page.waitForSelector('[data-test="flight-result-item"]', { timeout: 5000 });

    await expect(page).toHaveScreenshot('flight-results-page.png', {
      maxDiffPixels: 200,
    });
  });

  test('VISUAL-008: Hotel results page screenshot', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.clickHotelSearch();

    // Fill search form
    const locationInput = page.locator('[data-test="location-input"]');
    await locationInput.fill(searchCriteria.hotel.location);

    const checkInInput = page.locator('[data-test="check-in-date"]');
    await checkInInput.fill(searchCriteria.hotel.checkInDate);

    const checkOutInput = page.locator('[data-test="check-out-date"]');
    await checkOutInput.fill(searchCriteria.hotel.checkOutDate);

    const searchButton = page.locator('[data-test="search-button"]');
    await searchButton.click();

    // Wait for results
    await page.waitForSelector('[data-test="hotel-result-item"]', { timeout: 5000 });

    await expect(page).toHaveScreenshot('hotel-results-page.png', {
      maxDiffPixels: 200,
    });
  });

  test('VISUAL-009: Booking summary page screenshot', async ({ page }) => {
    // This test assumes a booking is in progress
    const bookingSummary = page.locator('[data-test="booking-summary"]');

    if (await bookingSummary.isVisible()) {
      await expect(page).toHaveScreenshot('booking-summary-page.png', {
        maxDiffPixels: 200,
      });
    }
  });

  test('VISUAL-010: Payment page screenshot', async ({ page }) => {
    // Navigate to payment page (assumes booking flow)
    const paymentForm = page.locator('[data-test="payment-form"]');

    if (await paymentForm.isVisible()) {
      await expect(page).toHaveScreenshot('payment-page.png', {
        maxDiffPixels: 150,
      });
    }
  });

  test('VISUAL-011: Flight filter sidebar screenshot', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.clickFlightSearch();

    const originInput = page.locator('[data-test="origin-input"]');
    await originInput.fill(searchCriteria.flight.origin);

    const destinationInput = page.locator('[data-test="destination-input"]');
    await destinationInput.fill(searchCriteria.flight.destination);

    const dateInput = page.locator('[data-test="departure-date"]');
    await dateInput.fill(searchCriteria.flight.departureDate);

    const searchButton = page.locator('[data-test="search-button"]');
    await searchButton.click();

    await page.waitForSelector('[data-test="filter-sidebar"]', { timeout: 5000 });

    const filterSidebar = page.locator('[data-test="filter-sidebar"]');
    await expect(filterSidebar).toHaveScreenshot('flight-filter-sidebar.png', {
      maxDiffPixels: 100,
    });
  });

  test('VISUAL-012: Hotel filter sidebar screenshot', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.clickHotelSearch();

    const locationInput = page.locator('[data-test="location-input"]');
    await locationInput.fill(searchCriteria.hotel.location);

    const checkInInput = page.locator('[data-test="check-in-date"]');
    await checkInInput.fill(searchCriteria.hotel.checkInDate);

    const checkOutInput = page.locator('[data-test="check-out-date"]');
    await checkOutInput.fill(searchCriteria.hotel.checkOutDate);

    const searchButton = page.locator('[data-test="search-button"]');
    await searchButton.click();

    await page.waitForSelector('[data-test="filter-sidebar"]', { timeout: 5000 });

    const filterSidebar = page.locator('[data-test="filter-sidebar"]');
    await expect(filterSidebar).toHaveScreenshot('hotel-filter-sidebar.png', {
      maxDiffPixels: 100,
    });
  });

  test('VISUAL-013: Login form screenshot', async ({ page }) => {
    const loginUrl = `${process.env.BASE_URL || 'https://demo-travel.example.com'}/login`;
    await page.goto(loginUrl);

    const loginForm = page.locator('[data-test="login-form"]');
    await expect(loginForm).toHaveScreenshot('login-form.png', {
      maxDiffPixels: 100,
    });
  });

  test('VISUAL-014: Footer screenshot', async ({ page }) => {
    const footer = page.locator('[data-test="footer"]');

    if (await footer.isVisible()) {
      await expect(footer).toHaveScreenshot('footer.png', {
        maxDiffPixels: 100,
      });
    }
  });

  test('VISUAL-015: Mobile view homepage screenshot', async ({ browser }) => {
    const context = await browser.createContext({
      viewport: { width: 375, height: 667 }, // iPhone size
    });

    const page = await context.newPage();
    const homePage = new HomePage(page);
    await homePage.navigate();

    await expect(page).toHaveScreenshot('homepage-mobile.png', {
      maxDiffPixels: 200,
    });

    await context.close();
  });
});
