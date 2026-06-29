import { test, expect } from '../../fixtures/index';
import { testFlights, testHotels, searchCriteria, testUsers } from '../../data/travelTestData';

/**
 * Network Mocking Tests
 * Tests using page.route() to mock API responses, simulate failures, and test edge cases
 */

test.describe('API Response Mocking', () => {
  const user = testUsers[0];

  test.beforeEach(async ({ pages }) => {
    await pages.home.navigate();
  });

  test('NETWORK-001: Mock flight search results', async ({ page, pages }) => {
    // Mock the flight search API
    await page.route('**/api/flights/search*', (route) => {
      route.abort();
    });

    // Navigate and search
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);

    // Mock successful response
    await page.route('**/api/flights/search*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          flights: [
            {
              id: 'MOCK001',
              airline: 'Test Airlines',
              departureTime: '08:00 AM',
              arrivalTime: '11:30 AM',
              price: 299,
              stops: 0,
            },
          ],
        }),
      });
    });

    await pages.flightSearch.search();

    // Verify mocked results displayed
    const resultsVisible = await pages.flightResults.isVisible();
    expect(resultsVisible).toBeTruthy();
  });

  test('NETWORK-002: Mock hotel availability response', async ({ page, pages }) => {
    await page.route('**/api/hotels/search*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          hotels: [
            {
              id: 'MOCK_HOTEL_001',
              name: 'Mocked Luxury Hotel',
              location: 'Mock City',
              starRating: 5,
              guestRating: 4.9,
              price: 450,
              amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant'],
              availability: 3,
            },
          ],
        }),
      });
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation('Mock City');
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.search();

    const resultsVisible = await pages.hotelResults.isVisible();
    expect(resultsVisible).toBeTruthy();

    // Verify mocked hotel details
    const hotelName = await pages.hotelResults.getFirstHotelName();
    expect(hotelName).toContain('Luxury');
  });

  test('NETWORK-003: Mock payment gateway success', async ({ page, pages }) => {
    await page.route('**/api/payments/process', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          transactionId: 'TXN_MOCK_SUCCESS_12345',
          status: 'success',
          amount: 299.99,
          message: 'Payment processed successfully',
        }),
      });
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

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
    await pages.payment.completePayment();

    const confirmationVisible = await pages.booking.isConfirmationVisible();
    expect(confirmationVisible).toBeTruthy();
  });

  test('NETWORK-004: Mock payment gateway failure', async ({ page, pages }) => {
    await page.route('**/api/payments/process', (route) => {
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'failed',
          message: 'Card declined - insufficient funds',
          errorCode: 'CARD_DECLINED',
        }),
      });
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();
    await pages.booking.fillPassengerDetails('Jane', 'Smith');
    await pages.booking.fillPassengerEmail('jane@example.com');
    await pages.booking.selectSeat('12B');
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4000000000000002');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName('Jane Smith');
    await pages.payment.completePayment();

    const errorVisible = await pages.payment.isErrorMessageVisible();
    expect(errorVisible).toBeTruthy();

    const errorMessage = await pages.payment.getErrorMessage();
    expect(errorMessage).toContain('declined');
  });

  test('NETWORK-005: Mock booking creation with custom payload', async ({ page, pages }) => {
    const capturedRequests: Record<string, unknown>[] = [];

    await page.route('**/api/bookings', async (route) => {
      const request = route.request();
      if (request.method() === 'POST') {
        const postData = request.postDataJSON();
        capturedRequests.push(postData);

        route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            bookingId: 'MOCK_BOOKING_12345',
            status: 'confirmed',
            totalPrice: (postData as Record<string, unknown>).totalPrice,
          }),
        });
      } else {
        route.continue();
      }
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();
    await pages.booking.fillPassengerDetails('Michael', 'Johnson');
    await pages.booking.fillPassengerEmail('michael@example.com');
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName('Michael Johnson');
    await pages.payment.completePayment();

    // Verify captured request contains expected fields
    expect(capturedRequests.length).toBeGreaterThan(0);
  });

  test('NETWORK-006: Mock fare price changes during search', async ({ page, pages }) => {
    let requestCount = 0;

    await page.route('**/api/flights/search*', (route) => {
      requestCount++;
      const price = requestCount === 1 ? 299 : 349; // Price increases on second search

      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          flights: [
            {
              id: 'MOCK_FL001',
              airline: 'Dynamic Airlines',
              price,
              stops: 0,
            },
          ],
        }),
      });
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    const firstPrice = await pages.flightResults.getFirstFlightPrice();
    expect(firstPrice).toBe(299);

    // Search again
    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    const secondPrice = await pages.flightResults.getFirstFlightPrice();
    expect(secondPrice).toBe(349);
  });

  test('NETWORK-007: Mock seat availability changes', async ({ page, pages }) => {
    let requestCount = 0;

    await page.route('**/api/flights/*/seats', (route) => {
      requestCount++;
      const availableSeats = requestCount === 1 ? 15 : 3; // Seats decrease on second request

      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          flightId: 'MOCK_FL001',
          totalSeats: 180,
          availableSeats,
          seats: Array.from({ length: availableSeats }, (_, i) => ({
            seatNumber: `${i + 1}A`,
            available: true,
          })),
        }),
      });
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();

    // First seat check
    const firstSeatCount = await pages.booking.getAvailableSeatCount();
    expect(firstSeatCount).toBe(15);

    // Simulate second request (e.g., page refresh)
    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();

    const secondSeatCount = await pages.booking.getAvailableSeatCount();
    expect(secondSeatCount).toBe(3);
  });

  test('NETWORK-008: Mock network timeout on payment', async ({ page, pages }) => {
    await page.route('**/api/payments/process', (route) => {
      // Simulate timeout by not responding
      setTimeout(() => {
        route.abort('timedout');
      }, 100);
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    await pages.flightResults.selectFirstFlight();
    await pages.booking.fillPassengerDetails('Sarah', 'Connor');
    await pages.booking.fillPassengerEmail('sarah@example.com');
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName('Sarah Connor');
    await pages.payment.completePayment();

    // Verify timeout error displayed
    const errorVisible = await pages.payment.isErrorMessageVisible();
    expect(errorVisible).toBeTruthy();
  });

  test('NETWORK-009: Mock hotel unavailability response', async ({ page, pages }) => {
    await page.route('**/api/hotels/search*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          hotels: [],
          message: 'No hotels available for selected dates',
        }),
      });
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.search();

    // Verify no results message
    const noResultsMessage = await pages.hotelResults.getNoResultsMessage();
    expect(noResultsMessage).toContain('No hotels available');
  });

  test('NETWORK-010: Mock 500 server error', async ({ page, pages }) => {
    await page.route('**/api/flights/search*', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Internal Server Error',
          message: 'Something went wrong on the server',
        }),
      });
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    // Verify error handling
    const errorVisible = await pages.flightResults.isErrorMessageVisible();
    expect(errorVisible).toBeTruthy();
  });

  test('NETWORK-011: Mock rate limiting response', async ({ page, pages }) => {
    let requestCount = 0;

    await page.route('**/api/**', (route) => {
      requestCount++;
      if (requestCount > 5) {
        // Rate limit after 5 requests
        route.fulfill({
          status: 429,
          contentType: 'application/json',
          body: JSON.stringify({
            error: 'Too Many Requests',
            message: 'Rate limit exceeded. Please try again later.',
            retryAfter: 60,
          }),
        });
      } else {
        route.continue();
      }
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    // Make multiple requests to trigger rate limit
    for (let i = 0; i < 3; i++) {
      await pages.flightSearch.navigate();
      await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
      await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
      await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
      await pages.flightSearch.search();
    }

    // On subsequent requests, should hit rate limit
    await pages.flightSearch.navigate();
    const rateLimitError = await pages.flightResults.isRateLimitError();
    expect(rateLimitError).toBeTruthy();
  });

  test('NETWORK-012: Mock partial response with error field', async ({ page, pages }) => {
    await page.route('**/api/flights/search*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          flights: [
            {
              id: 'MOCK_FL001',
              airline: 'Test Airlines',
              price: 299,
            },
          ],
          warning: 'Some flights unavailable due to schedule changes',
        }),
      });
    });

    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    // Verify results displayed despite warning
    const resultsVisible = await pages.flightResults.isVisible();
    expect(resultsVisible).toBeTruthy();
  });
});
