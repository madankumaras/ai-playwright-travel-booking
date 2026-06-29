import { test, expect } from '../../fixtures/index';
import { searchCriteria, testUsers } from '../../data/travelTestData';

/**
 * Performance Tests
 * Tests for response times, page load performance, and API response times
 */

test.describe('Performance - Search and Load Times', () => {
  test.beforeEach(async ({ pages }) => {
    await pages.home.navigate();
  });

  test('PERF-001: Flight search responds within 3 seconds', async ({ page, pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectPassengers(searchCriteria.flight.passengers);

    // Measure search time
    const startTime = Date.now();
    await pages.flightSearch.search();
    const endTime = Date.now();
    const searchTime = endTime - startTime;

    expect(searchTime).toBeLessThan(3000); // 3 seconds
    console.log(`Flight search completed in ${searchTime}ms`);
  });

  test('PERF-002: Hotel search responds within 3 seconds', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(searchCriteria.hotel.guests);

    // Measure search time
    const startTime = Date.now();
    await pages.hotelSearch.search();
    const endTime = Date.now();
    const searchTime = endTime - startTime;

    expect(searchTime).toBeLessThan(3000); // 3 seconds
    console.log(`Hotel search completed in ${searchTime}ms`);
  });

  test('PERF-003: Homepage loads within 2 seconds', async ({ page }) => {
    const startTime = Date.now();
    await page.goto(process.env.BASE_URL || 'https://demo-travel.example.com', {
      waitUntil: 'networkidle',
    });
    const endTime = Date.now();
    const loadTime = endTime - startTime;

    expect(loadTime).toBeLessThan(2000); // 2 seconds
    console.log(`Homepage loaded in ${loadTime}ms`);
  });

  test('PERF-004: Payment page loads within 2 seconds', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();
    await pages.booking.fillPassengerDetails('John', 'Doe');
    await pages.booking.fillPassengerEmail('john@example.com');
    await pages.booking.selectSeat('12A');

    // Measure payment page load time
    const startTime = Date.now();
    await pages.booking.proceedToPayment();
    const endTime = Date.now();
    const loadTime = endTime - startTime;

    expect(loadTime).toBeLessThan(2000); // 2 seconds
    console.log(`Payment page loaded in ${loadTime}ms`);
  });

  test('PERF-005: Flight results pagination loads quickly', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    // Measure pagination load time
    const startTime = Date.now();
    await pages.flightResults.goToNextPage();
    const endTime = Date.now();
    const loadTime = endTime - startTime;

    expect(loadTime).toBeLessThan(2000); // 2 seconds for pagination
    console.log(`Pagination loaded in ${loadTime}ms`);
  });

  test('PERF-006: API - Flight search response time < 1 second', async ({ api }) => {
    const startTime = Date.now();
    await api.searchFlights({
      origin: searchCriteria.flight.origin,
      destination: searchCriteria.flight.destination,
      departureDate: searchCriteria.flight.departureDate,
      passengers: searchCriteria.flight.passengers,
    });
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    expect(responseTime).toBeLessThan(1000); // 1 second API response
    console.log(`API flight search responded in ${responseTime}ms`);
  });

  test('PERF-007: API - Hotel search response time < 1 second', async ({ api }) => {
    const startTime = Date.now();
    await api.searchHotels({
      location: searchCriteria.hotel.location,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: searchCriteria.hotel.guests,
    });
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    expect(responseTime).toBeLessThan(1000); // 1 second API response
    console.log(`API hotel search responded in ${responseTime}ms`);
  });

  test('PERF-008: Flight results initial render time', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    // Measure time for first result item to be visible
    const startTime = Date.now();
    await pages.flightResults.waitForFirstResult(3000);
    const endTime = Date.now();
    const renderTime = endTime - startTime;

    expect(renderTime).toBeLessThan(2000); // 2 seconds to first render
    console.log(`First result rendered in ${renderTime}ms`);
  });

  test('PERF-009: Filter application performance', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    // Measure filter application time
    const startTime = Date.now();
    await pages.flightResults.filterByPriceRange(100, 500);
    const endTime = Date.now();
    const filterTime = endTime - startTime;

    expect(filterTime).toBeLessThan(1500); // 1.5 seconds for filter application
    console.log(`Filter applied in ${filterTime}ms`);
  });

  test('PERF-010: Sort functionality performance', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    // Measure sort time
    const startTime = Date.now();
    await pages.flightResults.sortBy('price_asc');
    const endTime = Date.now();
    const sortTime = endTime - startTime;

    expect(sortTime).toBeLessThan(1500); // 1.5 seconds for sort
    console.log(`Sort applied in ${sortTime}ms`);
  });

  test('PERF-011: Hotel filter and sort performance', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.search();

    // Measure combined filter and sort time
    const startTime = Date.now();
    await pages.hotelResults.filterByStarRating(4);
    await pages.hotelResults.sortBy('rating_desc');
    const endTime = Date.now();
    const time = endTime - startTime;

    expect(time).toBeLessThan(2000); // 2 seconds for filter + sort
    console.log(`Hotel filter and sort completed in ${time}ms`);
  });

  test('PERF-012: Booking confirmation page load time', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(testUsers[0].email, testUsers[0].password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();
    await pages.booking.fillPassengerDetails('John', 'Doe');
    await pages.booking.fillPassengerEmail('john@example.com');
    await pages.booking.selectSeat('12A');
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName('John Doe');

    // Measure confirmation page time
    const startTime = Date.now();
    await pages.payment.completePayment();
    const endTime = Date.now();
    const confirmTime = endTime - startTime;

    expect(confirmTime).toBeLessThan(3000); // 3 seconds for confirmation
    console.log(`Booking confirmation completed in ${confirmTime}ms`);
  });
});
