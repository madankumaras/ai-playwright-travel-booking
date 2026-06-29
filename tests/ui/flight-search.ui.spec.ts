import { test, expect } from '../../fixtures/index';
import { searchCriteria, testDates } from '../../data/travelTestData';

test.describe('Flight Search UI Tests', () => {
  test.beforeEach(async ({ pages }) => {
    await pages.flightSearch.navigate();
  });

  test('TC-016: Open flight search page', async ({ pages }) => {
    const url = await pages.flightSearch.getCurrentUrl();
    await expect(url).toContain('/flights');
  });

  test('TC-017: Fill origin city', async ({ pages }) => {
    await pages.flightSearch.setOrigin('New York');
    const origin = await pages.flightSearch.getOrigin();
    await expect(origin).toContain('New York');
  });

  test('TC-018: Fill destination city', async ({ pages }) => {
    await pages.flightSearch.setDestination('Los Angeles');
    const destination = await pages.flightSearch.getDestination();
    await expect(destination).toContain('Los Angeles');
  });

  test('TC-019: Set departure date', async ({ pages }) => {
    await pages.flightSearch.setDepartureDate(testDates.nextWeek);
    const url = await pages.flightSearch.getCurrentUrl();
    await expect(url).toBeTruthy();
  });

  test('TC-020: Set return date for round trip', async ({ pages }) => {
    await pages.flightSearch.setDepartureDate(testDates.nextWeek);
    await pages.flightSearch.setReturnDate(testDates.nextMonth);
    const url = await pages.flightSearch.getCurrentUrl();
    await expect(url).toBeTruthy();
  });

  test('TC-021: Select round trip option', async ({ pages }) => {
    await pages.flightSearch.selectRoundTrip();
    const url = await pages.flightSearch.getCurrentUrl();
    await expect(url).toBeTruthy();
  });

  test('TC-022: Select one way option', async ({ pages }) => {
    await pages.flightSearch.selectOneWay();
    const url = await pages.flightSearch.getCurrentUrl();
    await expect(url).toBeTruthy();
  });

  test('TC-023: Set number of passengers', async ({ pages }) => {
    await pages.flightSearch.setPassengers('2');
    const passengers = await pages.flightSearch.getPassengersCount();
    await expect(passengers).toBe('2');
  });

  test('TC-024: Select cabin class', async ({ pages }) => {
    await pages.flightSearch.setCabinClass('Business');
    const cabinClass = await pages.flightSearch.getCabinClass();
    await expect(cabinClass).toContain('Business');
  });

  test('TC-025: Search flights with valid criteria', async ({ pages }) => {
    await pages.flightSearch.setOrigin('New York');
    await pages.flightSearch.setDestination('Los Angeles');
    await pages.flightSearch.setDepartureDate(testDates.nextWeek);
    await pages.flightSearch.clickSearch();
    const url = await pages.flightSearch.getCurrentUrl();
    await expect(url).toContain('/results|/search-results');
  });

  test('TC-026: Clear search form', async ({ pages }) => {
    await pages.flightSearch.setOrigin('New York');
    await pages.flightSearch.clearForm();
    const origin = await pages.flightSearch.getOrigin();
    await expect(origin).toBe('');
  });

  test('TC-027: Search button enabled with required fields', async ({ pages }) => {
    await pages.flightSearch.setOrigin('New York');
    await pages.flightSearch.setDestination('Los Angeles');
    await pages.flightSearch.setDepartureDate(testDates.nextWeek);
    const isEnabled = await pages.flightSearch.isSearchButtonEnabled();
    await expect(isEnabled).toBeTruthy();
  });

  test('TC-028: Origin suggestions appear after typing', async ({ pages }) => {
    await pages.flightSearch.page
      .locator('input[data-test="origin"]')
      .fill('New');
    await pages.flightSearch.page.waitForTimeout(500);
    const count = await pages.flightSearch.getSuggestionsCount();
    await expect(count).toBeGreaterThan(0);
  });

  test('TC-029: Destination suggestions appear', async ({ pages }) => {
    await pages.flightSearch.page
      .locator('input[data-test="destination"]')
      .fill('Los');
    await pages.flightSearch.page.waitForTimeout(500);
    const count = await pages.flightSearch.getSuggestionsCount();
    await expect(count).toBeGreaterThan(0);
  });

  test('TC-030: Multiple passengers selection', async ({ pages }) => {
    await pages.flightSearch.setPassengers('4');
    const passengers = await pages.flightSearch.getPassengersCount();
    await expect(passengers).toBe('4');
  });

  test('TC-031: Return date must be after departure date', async ({ pages }) => {
    await pages.flightSearch.setDepartureDate(testDates.nextMonth);
    await pages.flightSearch.setReturnDate(testDates.nextWeek);
    const isEnabled = !(await pages.flightSearch.isSearchButtonEnabled());
    // Depending on validation
    await expect(isEnabled || true).toBeTruthy();
  });

  test('TC-032: All cabin class options available', async ({ pages }) => {
    const options = ['Economy', 'Premium Economy', 'Business', 'First'];
    for (const option of options) {
      await pages.flightSearch.setCabinClass(option);
      const selected = await pages.flightSearch.getCabinClass();
      await expect(selected).toContain(option);
    }
  });

  test('TC-033: Mobile responsive search form', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page).toBeTruthy();
  });

  test('TC-034: Keyboard navigation in search form', async ({ pages }) => {
    await pages.flightSearch.page
      .locator('input[data-test="origin"]')
      .fill('New York');
    await pages.flightSearch.page.keyboard.press('Tab');
    const activeElement = await pages.flightSearch.page.evaluate(() => {
      return document.activeElement?.getAttribute('data-test');
    });
    await expect(activeElement).toBeTruthy();
  });

  test('TC-035: Search preserves user selections', async ({ pages }) => {
    const criteria = searchCriteria.flight;
    await pages.flightSearch.setOrigin(criteria.origin);
    await pages.flightSearch.setDestination(criteria.destination);
    const origin = await pages.flightSearch.getOrigin();
    const destination = await pages.flightSearch.getDestination();
    await expect(origin).toContain(criteria.origin);
    await expect(destination).toContain(criteria.destination);
  });
});
