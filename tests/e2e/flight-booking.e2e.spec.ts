import { test, expect } from '../../fixtures/index';
import { testUsers, searchCriteria, testTravelers } from '../../data/travelTestData';

/**
 * End-to-End Flight Booking Tests
 * Tests complete flight booking workflow: login → search → select → details → seat → payment → confirmation
 */

test.describe('Flight Booking E2E', () => {
  const user = testUsers[0];

  test.beforeEach(async ({ pages }) => {
    await pages.home.navigate();
  });

  test('E2E-FLIGHT-001: Complete one-way flight booking', async ({ pages }) => {
    // Step 1: Login
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    // Step 2: Navigate to flight search
    await pages.home.navigate();
    await pages.flightSearch.navigate();

    // Step 3: Search one-way flight
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectPassengers(searchCriteria.flight.passengers);
    await pages.flightSearch.toggleRoundTrip(false);
    await pages.flightSearch.search();

    // Step 4: Verify search results
    const resultsVisible = await pages.flightResults.isVisible();
    expect(resultsVisible).toBeTruthy();

    // Step 5: Select first available flight
    await pages.flightResults.selectFirstFlight();

    // Step 6: Add passenger details
    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);
    await pages.booking.fillPassengerPhone(testTravelers[0].phone);

    // Step 7: Select seat
    await pages.booking.selectSeat('12A');

    // Step 8: Review booking
    const bookingSummaryVisible = await pages.booking.isVisible();
    expect(bookingSummaryVisible).toBeTruthy();

    // Step 9: Proceed to payment
    await pages.booking.proceedToPayment();

    // Step 10: Fill payment details
    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);

    // Step 11: Complete payment
    await pages.payment.completePayment();

    // Step 12: Verify booking confirmation
    const confirmationVisible = await pages.booking.isConfirmationVisible();
    expect(confirmationVisible).toBeTruthy();

    // Step 13: Get booking reference
    const bookingReference = await pages.booking.getBookingReference();
    expect(bookingReference).toBeTruthy();
    expect(bookingReference).toMatch(/^[A-Z0-9]{6,}$/);

    // Step 14: View in My Trips
    await pages.myTrips.navigate();
    const bookingInTrips = await pages.myTrips.isBookingVisible(bookingReference);
    expect(bookingInTrips).toBeTruthy();
  });

  test('E2E-FLIGHT-002: Round-trip flight booking with return date', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.toggleRoundTrip(true);
    await pages.flightSearch.selectReturnDate(searchCriteria.flight.returnDate);
    await pages.flightSearch.search();

    expect(await pages.flightResults.isVisible()).toBeTruthy();

    await pages.flightResults.selectFirstOutboundFlight();
    await pages.flightResults.selectFirstReturnFlight();

    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);
    await pages.booking.selectSeat('12A');
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-FLIGHT-003: Multiple passenger flight booking', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectPassengers(3);
    await pages.flightSearch.search();

    expect(await pages.flightResults.isVisible()).toBeTruthy();
    await pages.flightResults.selectFirstFlight();

    // Add details for passenger 1
    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);

    // Add details for passenger 2
    await pages.booking.goToNextPassenger();
    await pages.booking.fillPassengerDetails(testTravelers[1].firstName, testTravelers[1].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[1].email);

    // Add details for passenger 3
    await pages.booking.goToNextPassenger();
    await pages.booking.fillPassengerDetails(testTravelers[2].firstName, testTravelers[2].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[2].email);

    await pages.booking.proceedToPayment();
    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-FLIGHT-004: Flight booking with cabin class selection', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectCabinClass('Business');
    await pages.flightSearch.search();

    expect(await pages.flightResults.isVisible()).toBeTruthy();

    // Verify results show business class
    const cabinClass = await pages.flightResults.getCabinClass();
    expect(cabinClass).toContain('Business');

    await pages.flightResults.selectFirstFlight();
    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);
    await pages.booking.selectSeat('1A'); // Premium seat for business
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-FLIGHT-005: Flight booking with promo code', async ({ pages, api }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    expect(await pages.flightResults.isVisible()).toBeTruthy();
    await pages.flightResults.selectFirstFlight();

    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);
    await pages.booking.selectSeat('12A');

    // Apply promo code
    const promoValid = await api.applyPromoCode('SAVE20');
    expect(promoValid).toBeTruthy();

    await pages.booking.applyPromoCode('SAVE20');

    // Verify discount applied
    const discountedPrice = await pages.booking.getTotalPrice();
    expect(discountedPrice).toBeTruthy();

    await pages.booking.proceedToPayment();
    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-FLIGHT-006: Flight booking cancellation from My Trips', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();
    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);
    await pages.booking.selectSeat('12A');
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    const bookingReference = await pages.booking.getBookingReference();
    expect(bookingReference).toBeTruthy();

    // View in My Trips and cancel
    await pages.myTrips.navigate();
    await pages.myTrips.clickCancelBooking(bookingReference);
    await pages.myTrips.confirmCancellation();

    // Verify cancellation
    const status = await pages.myTrips.getBookingStatus(bookingReference);
    expect(status).toMatch(/cancelled|refunded/i);
  });

  test('E2E-FLIGHT-007: Flight search with filters and sorting', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    expect(await pages.flightResults.isVisible()).toBeTruthy();

    // Apply filters
    await pages.flightResults.filterByPriceRange(100, 500);
    await pages.flightResults.filterByDuration('Under 6 hours');
    await pages.flightResults.sortBy('price_asc');

    // Verify filters applied
    const results = await pages.flightResults.getFlightCount();
    expect(results).toBeGreaterThan(0);

    // Verify sorting
    const prices = await pages.flightResults.getAllFlightPrices();
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }
  });

  test('E2E-FLIGHT-008: Flight booking with invalid payment fails gracefully', async ({
    pages,
  }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();
    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);
    await pages.booking.selectSeat('12A');
    await pages.booking.proceedToPayment();

    // Use invalid card
    await pages.payment.fillCardNumber('4000000000000002'); // Decline card
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    // Verify error handling
    const errorVisible = await pages.payment.isErrorMessageVisible();
    expect(errorVisible).toBeTruthy();

    const errorMessage = await pages.payment.getErrorMessage();
    expect(errorMessage).toContain('declined');
  });
});
