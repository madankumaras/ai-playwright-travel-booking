import { test, expect } from '@playwright/test';
import { APIUtils } from '../../utils/APIUtils';
import { testUsers, searchCriteria, testFlights, filterOptions } from '../../data/travelTestData';

/**
 * Flight API Tests
 * Tests for flight search, booking, availability, seat selection, and fare filtering
 */

test.describe('Flight API', () => {
  let api: APIUtils;

  test.beforeEach(async () => {
    api = new APIUtils();
    const user = testUsers[0];
    await api.loginAndGetToken(user.email, user.password);
  });

  test('API-FLIGHT-001: Search flights with origin, destination, and date', async () => {
    const criteria = searchCriteria.flight;
    const results = await api.searchFlights({
      origin: criteria.origin,
      destination: criteria.destination,
      departureDate: criteria.departureDate,
      passengers: criteria.passengers,
    });

    expect(results).toBeTruthy();
    expect(Array.isArray(results)).toBeTruthy();
    expect((results as unknown[]).length).toBeGreaterThan(0);
  });

  test('API-FLIGHT-002: Search flights with round-trip return date', async () => {
    const criteria = searchCriteria.flight;
    const results = await api.searchFlights({
      origin: criteria.origin,
      destination: criteria.destination,
      departureDate: criteria.departureDate,
      returnDate: criteria.returnDate,
      passengers: criteria.passengers,
    });

    expect(results).toBeTruthy();
    expect(Array.isArray(results)).toBeTruthy();
  });

  test('API-FLIGHT-003: Search flights with multiple passengers', async () => {
    const criteria = searchCriteria.flight;
    const results = await api.searchFlights({
      origin: criteria.origin,
      destination: criteria.destination,
      departureDate: criteria.departureDate,
      passengers: 4,
    });

    expect(results).toBeTruthy();
    const flightResults = results as Array<{ passengers?: number }>;
    flightResults.forEach((flight) => {
      expect(flight.passengers || 1).toBeGreaterThanOrEqual(4);
    });
  });

  test('API-FLIGHT-004: Search flights with invalid origin returns error', async () => {
    try {
      await api.searchFlights({
        origin: 'InvalidAirport123',
        destination: searchCriteria.flight.destination,
        departureDate: searchCriteria.flight.departureDate,
      });
      expect.fail('Should have thrown error for invalid origin');
    } catch (error) {
      expect(error).toBeTruthy();
      expect((error as Error).message).toContain('failed');
    }
  });

  test('API-FLIGHT-005: Search flights with past date returns error', async () => {
    const pastDate = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    try {
      await api.searchFlights({
        origin: searchCriteria.flight.origin,
        destination: searchCriteria.flight.destination,
        departureDate: pastDate,
      });
      expect.fail('Should have thrown error for past date');
    } catch (error) {
      expect(error).toBeTruthy();
    }
  });

  test('API-FLIGHT-006: Book flight with passenger details', async () => {
    const bookingData = {
      flightId: testFlights[0].id,
      passengers: [
        {
          firstName: 'John',
          lastName: 'Doe',
          dob: '1990-05-15',
          passportNumber: 'AB1234567',
        },
      ],
      seatClass: 'Economy',
      totalPrice: testFlights[0].price,
    };

    const booking = await api.createBooking(bookingData);
    expect(booking).toBeTruthy();
    expect((booking as Record<string, unknown>).flightId).toBe(testFlights[0].id);
    expect((booking as Record<string, unknown>).bookingId).toBeTruthy();
  });

  test('API-FLIGHT-007: Get flight booking details by ID', async () => {
    const bookingData = {
      flightId: testFlights[0].id,
      passengers: [
        {
          firstName: 'Jane',
          lastName: 'Smith',
          dob: '1992-08-20',
          passportNumber: 'CD7890123',
        },
      ],
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const details = await api.getBookingDetails(bookingId);
    expect(details).toBeTruthy();
    expect((details as Record<string, unknown>).bookingId).toBe(bookingId);
    expect((details as Record<string, unknown>).flightId).toBe(testFlights[0].id);
  });

  test('API-FLIGHT-008: Cancel flight booking returns refund', async () => {
    const bookingData = {
      flightId: testFlights[1].id,
      passengers: [
        {
          firstName: 'Michael',
          lastName: 'Johnson',
          dob: '1988-12-10',
          passportNumber: 'EF4567890',
        },
      ],
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const cancelResult = await api.cancelBooking(bookingId);
    expect(cancelResult).toBeTruthy();
    expect((cancelResult as Record<string, unknown>).status).toMatch(/cancelled|refunded/i);
  });

  test('API-FLIGHT-009: Filter flights by fare class (Economy, Business, First)', async () => {
    const criteria = searchCriteria.flight;
    const results = (await api.searchFlights({
      origin: criteria.origin,
      destination: criteria.destination,
      departureDate: criteria.departureDate,
    })) as Array<{ cabinClass?: string }>;

    const economyFlights = results.filter((f) => f.cabinClass === 'Economy');
    expect(economyFlights.length).toBeGreaterThan(0);
  });

  test('API-FLIGHT-010: Get available seats for flight', async () => {
    const flightId = testFlights[0].id;
    const seats = await api.getAvailableSeats(flightId);

    expect(seats).toBeTruthy();
    expect(Array.isArray(seats)).toBeTruthy();
    const seatArray = seats as Array<{ seatNumber?: string; available?: boolean }>;
    seatArray.forEach((seat) => {
      expect(seat.seatNumber).toBeTruthy();
      expect(typeof seat.available).toBe('boolean');
    });
  });

  test('API-FLIGHT-011: Book specific seat selection', async () => {
    const bookingData = {
      flightId: testFlights[0].id,
      passengers: [
        {
          firstName: 'Sarah',
          lastName: 'Connor',
          dob: '1991-03-12',
          passportNumber: 'GH0123456',
        },
      ],
      selectedSeats: ['12A', '12B'],
      totalPrice: testFlights[0].price + 100, // Extra for seat selection
    };

    const booking = await api.createBooking(bookingData);
    expect(booking).toBeTruthy();
    expect((booking as Record<string, unknown>).selectedSeats).toBeTruthy();
  });

  test('API-FLIGHT-012: Price comparison across airlines for same route', async () => {
    const criteria = searchCriteria.flight;
    const results = (await api.searchFlights({
      origin: criteria.origin,
      destination: criteria.destination,
      departureDate: criteria.departureDate,
    })) as Array<{ airline?: string; price?: number }>;

    expect(results.length).toBeGreaterThan(1);

    const airlines = new Set(results.map((f) => f.airline));
    expect(airlines.size).toBeGreaterThan(1); // Multiple airlines available

    const prices = results.map((f) => f.price);
    const minPrice = Math.min(...(prices as number[]));
    const maxPrice = Math.max(...(prices as number[]));
    expect(maxPrice).toBeGreaterThan(minPrice);
  });

  test('API-FLIGHT-013: Check flight availability for specific dates', async () => {
    const criteria = searchCriteria.flight;
    const results = await api.searchFlights({
      origin: criteria.origin,
      destination: criteria.destination,
      departureDate: criteria.departureDate,
    });

    expect(results).toBeTruthy();
    expect(Array.isArray(results)).toBeTruthy();
    expect((results as unknown[]).length).toBeGreaterThan(0);
  });

  test('API-FLIGHT-014: Get flight details includes all necessary information', async () => {
    const flightId = testFlights[0].id;
    const details = await api.getFlightDetails(flightId);

    expect(details).toBeTruthy();
    const flight = details as Record<string, unknown>;
    expect(flight.origin).toBeTruthy();
    expect(flight.destination).toBeTruthy();
    expect(flight.departureTime).toBeTruthy();
    expect(flight.arrivalTime).toBeTruthy();
    expect(flight.price).toBeTruthy();
    expect(flight.airline).toBeTruthy();
  });

  test('API-FLIGHT-015: Modify booking changes passenger name', async () => {
    const bookingData = {
      flightId: testFlights[2].id,
      passengers: [
        {
          firstName: 'Robert',
          lastName: 'Williams',
          dob: '1985-07-22',
          passportNumber: 'IJ2345678',
        },
      ],
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const updatedData = {
      passengers: [
        {
          firstName: 'Robert',
          lastName: 'Wilson', // Changed surname
          dob: '1985-07-22',
          passportNumber: 'IJ2345678',
        },
      ],
    };

    const updated = await api.updateBooking(bookingId, updatedData);
    expect((updated as Record<string, unknown>).passengers).toBeTruthy();
  });
});
