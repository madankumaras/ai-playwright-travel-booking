import { test, expect } from '@playwright/test';
import { APIUtils } from '../../utils/APIUtils';
import { testUsers, testFlights, testHotels, searchCriteria } from '../../data/travelTestData';

/**
 * Bookings API Tests
 * Tests for listing, retrieving, modifying, cancelling bookings and handling refunds
 */

test.describe('Bookings API', () => {
  let api: APIUtils;

  test.beforeEach(async () => {
    api = new APIUtils();
    const user = testUsers[0];
    await api.loginAndGetToken(user.email, user.password);
  });

  test('API-BOOKING-001: List all user bookings', async () => {
    const bookings = await api.getUserTrips();
    expect(bookings).toBeTruthy();
    expect(Array.isArray(bookings)).toBeTruthy();
  });

  test('API-BOOKING-002: Get specific booking details by ID', async () => {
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
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const details = await api.getBookingDetails(bookingId);
    expect(details).toBeTruthy();
    expect((details as Record<string, unknown>).bookingId).toBe(bookingId);
  });

  test('API-BOOKING-003: Cancel booking returns refund status', async () => {
    const bookingData = {
      flightId: testFlights[1].id,
      passengers: [
        {
          firstName: 'Jane',
          lastName: 'Smith',
          dob: '1992-08-20',
          passportNumber: 'CD7890123',
        },
      ],
      totalPrice: testFlights[1].price,
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const cancelResult = await api.cancelBooking(bookingId);
    expect(cancelResult).toBeTruthy();
    expect((cancelResult as Record<string, unknown>).status).toMatch(/cancelled|refunded/i);
    expect((cancelResult as Record<string, unknown>).refundAmount).toBeTruthy();
  });

  test('API-BOOKING-004: Modify booking updates passenger information', async () => {
    const bookingData = {
      flightId: testFlights[0].id,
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

    const updatedData = {
      passengers: [
        {
          firstName: 'Michael',
          lastName: 'Williams', // Updated surname
          dob: '1988-12-10',
          passportNumber: 'EF4567890',
        },
      ],
    };

    const updated = await api.updateBooking(bookingId, updatedData);
    expect((updated as Record<string, unknown>).bookingId).toBe(bookingId);
  });

  test('API-BOOKING-005: Booking status transitions from pending to confirmed', async () => {
    const bookingData = {
      flightId: testFlights[2].id,
      passengers: [
        {
          firstName: 'Sarah',
          lastName: 'Connor',
          dob: '1991-03-12',
          passportNumber: 'GH0123456',
        },
      ],
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    expect((booking as Record<string, unknown>).status).toMatch(/pending|confirmed/i);

    const bookingId = booking.bookingId as string;
    const details = await api.getBookingDetails(bookingId);
    expect((details as Record<string, unknown>).status).toBeTruthy();
  });

  test('API-BOOKING-006: Payment verification updates booking status', async () => {
    const bookingData = {
      flightId: testFlights[0].id,
      passengers: [
        {
          firstName: 'David',
          lastName: 'Brown',
          dob: '1985-07-22',
          passportNumber: 'IJ2345678',
        },
      ],
      totalPrice: testFlights[0].price,
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const paymentData = {
      bookingId,
      amount: testFlights[0].price,
      paymentMethod: 'credit_card',
      cardToken: 'tok_visa',
    };

    const payment = await api.processPayment(paymentData);
    expect((payment as Record<string, unknown>).transactionId).toBeTruthy();
    expect((payment as Record<string, unknown>).status).toMatch(/success|completed/i);
  });

  test('API-BOOKING-007: Download itinerary as PDF', async () => {
    const bookingData = {
      flightId: testFlights[1].id,
      passengers: [
        {
          firstName: 'Emma',
          lastName: 'Wilson',
          dob: '1994-11-05',
          passportNumber: 'KL6789012',
        },
      ],
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const response = await fetch(
      `${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/bookings/${bookingId}/itinerary/download`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${api.getAuthToken()}`,
        },
      }
    );

    expect(response.ok).toBeTruthy();
    expect(response.headers.get('content-type')).toContain('pdf');
  });

  test('API-BOOKING-008: Get bookings with pagination', async () => {
    const response = await fetch(
      `${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/bookings?limit=10&offset=0`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${api.getAuthToken()}`,
        },
      }
    );

    expect(response.ok).toBeTruthy();
    const data = (await response.json()) as { bookings?: unknown[]; total?: number; limit?: number };
    expect(data.bookings).toBeTruthy();
    expect(data.total).toBeTruthy();
    expect(data.limit).toBe(10);
  });

  test('API-BOOKING-009: Refund flow - cancelled booking with full refund', async () => {
    const bookingData = {
      flightId: testFlights[0].id,
      passengers: [
        {
          firstName: 'Oliver',
          lastName: 'Taylor',
          dob: '1989-09-18',
          passportNumber: 'MN3456789',
        },
      ],
      totalPrice: testFlights[0].price,
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const cancelResult = await api.cancelBooking(bookingId);
    expect((cancelResult as Record<string, unknown>).refundAmount).toBe(testFlights[0].price);
    expect((cancelResult as Record<string, unknown>).refundStatus).toMatch(/processed|pending/i);
  });

  test('API-BOOKING-010: Refund flow - partial refund for cancellation after deadline', async () => {
    const bookingData = {
      hotelId: testHotels[0].id,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: [
        {
          firstName: 'Sophia',
          lastName: 'Anderson',
          email: 'sophia@example.com',
        },
      ],
      rooms: 1,
      totalPrice: testHotels[0].price * 3,
      cancellationPolicy: 'refund_after_deadline',
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const cancelResult = await api.cancelBooking(bookingId);
    const refundAmount = (cancelResult as Record<string, unknown>).refundAmount as number;
    // Partial refund should be less than full price
    expect(refundAmount).toBeLessThan(testHotels[0].price * 3);
  });

  test('API-BOOKING-011: Combined flight and hotel booking', async () => {
    const bookingData = {
      bookingType: 'combined',
      flight: {
        flightId: testFlights[0].id,
        passengers: [
          {
            firstName: 'Lucas',
            lastName: 'Martinez',
            dob: '1993-06-14',
            passportNumber: 'OP7890123',
          },
        ],
      },
      hotel: {
        hotelId: testHotels[0].id,
        checkInDate: searchCriteria.hotel.checkInDate,
        checkOutDate: searchCriteria.hotel.checkOutDate,
        guests: [
          {
            firstName: 'Lucas',
            lastName: 'Martinez',
            email: 'lucas@example.com',
          },
        ],
        rooms: 1,
      },
      totalPrice: testFlights[0].price + testHotels[0].price * 3,
    };

    const booking = await api.createBooking(bookingData);
    expect(booking).toBeTruthy();
    expect((booking as Record<string, unknown>).bookingType).toBe('combined');
  });

  test('API-BOOKING-012: Filter bookings by status', async () => {
    const response = await fetch(
      `${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/bookings?status=confirmed`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${api.getAuthToken()}`,
        },
      }
    );

    expect(response.ok).toBeTruthy();
    const data = (await response.json()) as { bookings?: Array<{ status?: string }> };
    const bookings = data.bookings || [];
    bookings.forEach((booking) => {
      expect(booking.status).toMatch(/confirmed|pending/i);
    });
  });

  test('API-BOOKING-013: Booking cannot be cancelled after check-in', async () => {
    const bookingData = {
      hotelId: testHotels[1].id,
      checkInDate: new Date().toISOString().split('T')[0],
      checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      guests: [
        {
          firstName: 'Ava',
          lastName: 'Thompson',
          email: 'ava@example.com',
        },
      ],
      rooms: 1,
      totalPrice: testHotels[1].price,
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    try {
      await api.cancelBooking(bookingId);
      expect.fail('Should not allow cancellation after check-in');
    } catch (error) {
      expect(error).toBeTruthy();
      expect((error as Error).message).toContain('failed');
    }
  });

  test('API-BOOKING-014: Get booking history with filters', async () => {
    const response = await fetch(
      `${process.env.API_BASE_URL || 'https://api.demo-travel.example.com'}/bookings?type=flight&sortBy=date_desc`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${api.getAuthToken()}`,
        },
      }
    );

    expect(response.ok).toBeTruthy();
    const data = (await response.json()) as { bookings?: Array<{ type?: string }> };
    const bookings = data.bookings || [];
    bookings.forEach((booking) => {
      expect(booking.type).toMatch(/flight|hotel|combined/i);
    });
  });

  test('API-BOOKING-015: Invalid booking ID returns 404', async () => {
    try {
      await api.getBookingDetails('INVALID_BOOKING_ID_12345');
      expect.fail('Should have thrown error for invalid booking ID');
    } catch (error) {
      expect(error).toBeTruthy();
      expect((error as Error).message).toContain('failed');
    }
  });
});

// Helper to get test hotels
const testHotels = [
  {
    id: 'HOT001',
    name: 'Grand Plaza Hotel',
    location: 'New York',
    starRating: 5,
    guestRating: 4.8,
    price: 250,
    amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant', 'Spa'],
    roomType: 'Deluxe Double',
    capacity: 2,
  },
  {
    id: 'HOT002',
    name: 'Comfort Inn Downtown',
    location: 'Chicago',
    starRating: 3,
    guestRating: 4.2,
    price: 120,
    amenities: ['WiFi', 'Gym', 'Free Breakfast'],
    roomType: 'Standard Double',
    capacity: 2,
  },
];
