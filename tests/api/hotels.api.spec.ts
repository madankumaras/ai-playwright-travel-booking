import { test, expect } from '@playwright/test';
import { APIUtils } from '../../utils/APIUtils';
import { testUsers, searchCriteria, testHotels, filterOptions } from '../../data/travelTestData';

/**
 * Hotel API Tests
 * Tests for hotel search, booking, availability, amenities filtering, and pricing
 */

test.describe('Hotel API', () => {
  let api: APIUtils;

  test.beforeEach(async () => {
    api = new APIUtils();
    const user = testUsers[0];
    await api.loginAndGetToken(user.email, user.password);
  });

  test('API-HOTEL-001: Search hotels with location, check-in, and check-out dates', async () => {
    const criteria = searchCriteria.hotel;
    const results = await api.searchHotels({
      location: criteria.location,
      checkInDate: criteria.checkInDate,
      checkOutDate: criteria.checkOutDate,
      guests: criteria.guests,
    });

    expect(results).toBeTruthy();
    expect(Array.isArray(results)).toBeTruthy();
    expect((results as unknown[]).length).toBeGreaterThan(0);
  });

  test('API-HOTEL-002: Search hotels with multiple guests', async () => {
    const criteria = searchCriteria.hotel;
    const results = await api.searchHotels({
      location: criteria.location,
      checkInDate: criteria.checkInDate,
      checkOutDate: criteria.checkOutDate,
      guests: 4,
      rooms: 2,
    });

    expect(results).toBeTruthy();
    expect(Array.isArray(results)).toBeTruthy();
  });

  test('API-HOTEL-003: Search hotels with specific room requirements', async () => {
    const criteria = searchCriteria.hotel;
    const results = await api.searchHotels({
      location: criteria.location,
      checkInDate: criteria.checkInDate,
      checkOutDate: criteria.checkOutDate,
      guests: 2,
      rooms: 1,
    });

    expect(results).toBeTruthy();
    const hotels = results as Array<{ rooms?: number }>;
    hotels.forEach((hotel) => {
      expect(hotel.rooms || 1).toBeGreaterThanOrEqual(1);
    });
  });

  test('API-HOTEL-004: Search hotels with invalid location returns error', async () => {
    try {
      await api.searchHotels({
        location: 'InvalidCityXYZ123',
        checkInDate: searchCriteria.hotel.checkInDate,
        checkOutDate: searchCriteria.hotel.checkOutDate,
      });
      expect.fail('Should have thrown error for invalid location');
    } catch (error) {
      expect(error).toBeTruthy();
      expect((error as Error).message).toContain('failed');
    }
  });

  test('API-HOTEL-005: Search hotels with check-out before check-in returns error', async () => {
    const criteria = searchCriteria.hotel;

    try {
      await api.searchHotels({
        location: criteria.location,
        checkInDate: criteria.checkOutDate,
        checkOutDate: criteria.checkInDate, // Reversed
        guests: criteria.guests,
      });
      expect.fail('Should have thrown error for invalid dates');
    } catch (error) {
      expect(error).toBeTruthy();
    }
  });

  test('API-HOTEL-006: Get hotel details includes all information', async () => {
    const hotelId = testHotels[0].id;
    const details = await api.getHotelDetails(hotelId);

    expect(details).toBeTruthy();
    const hotel = details as Record<string, unknown>;
    expect(hotel.name).toBeTruthy();
    expect(hotel.location).toBeTruthy();
    expect(hotel.starRating).toBeTruthy();
    expect(hotel.guestRating).toBeTruthy();
    expect(hotel.amenities).toBeTruthy();
  });

  test('API-HOTEL-007: Book hotel with guest details', async () => {
    const bookingData = {
      hotelId: testHotels[0].id,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: [
        {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phone: '+1 (555) 123-4567',
        },
      ],
      rooms: 1,
      totalPrice: testHotels[0].price * 3, // 3 nights
    };

    const booking = await api.createBooking(bookingData);
    expect(booking).toBeTruthy();
    expect((booking as Record<string, unknown>).hotelId).toBe(testHotels[0].id);
    expect((booking as Record<string, unknown>).bookingId).toBeTruthy();
  });

  test('API-HOTEL-008: Get hotel booking details by ID', async () => {
    const bookingData = {
      hotelId: testHotels[1].id,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: [
        {
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
          phone: '+1 (555) 234-5678',
        },
      ],
      rooms: 1,
      totalPrice: testHotels[1].price * 3,
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const details = await api.getBookingDetails(bookingId);
    expect(details).toBeTruthy();
    expect((details as Record<string, unknown>).bookingId).toBe(bookingId);
    expect((details as Record<string, unknown>).hotelId).toBe(testHotels[1].id);
  });

  test('API-HOTEL-009: Cancel hotel booking initiates refund', async () => {
    const bookingData = {
      hotelId: testHotels[2].id,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: [
        {
          firstName: 'Michael',
          lastName: 'Johnson',
          email: 'michael@example.com',
          phone: '+1 (555) 345-6789',
        },
      ],
      rooms: 1,
      totalPrice: testHotels[2].price * 3,
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const cancelResult = await api.cancelBooking(bookingId);
    expect(cancelResult).toBeTruthy();
    expect((cancelResult as Record<string, unknown>).status).toMatch(/cancelled|refunded/i);
  });

  test('API-HOTEL-010: Filter hotels by star rating', async () => {
    const criteria = searchCriteria.hotel;
    const results = (await api.searchHotels({
      location: criteria.location,
      checkInDate: criteria.checkInDate,
      checkOutDate: criteria.checkOutDate,
    })) as Array<{ starRating?: number }>;

    const fiveStarHotels = results.filter((h) => h.starRating === 5);
    expect(fiveStarHotels.length).toBeGreaterThan(0);
  });

  test('API-HOTEL-011: Filter hotels by amenities', async () => {
    const criteria = searchCriteria.hotel;
    const results = (await api.searchHotels({
      location: criteria.location,
      checkInDate: criteria.checkInDate,
      checkOutDate: criteria.checkOutDate,
    })) as Array<{ amenities?: string[] }>;

    const hotelWithWifi = results.filter((h) => h.amenities?.includes('WiFi'));
    expect(hotelWithWifi.length).toBeGreaterThan(0);
  });

  test('API-HOTEL-012: Filter hotels by price range', async () => {
    const criteria = searchCriteria.hotel;
    const results = (await api.searchHotels({
      location: criteria.location,
      checkInDate: criteria.checkInDate,
      checkOutDate: criteria.checkOutDate,
    })) as Array<{ price?: number }>;

    const minPrice = 50;
    const maxPrice = 300;
    const hotelInRange = results.filter((h) => (h.price ?? 0) >= minPrice && (h.price ?? 0) <= maxPrice);
    expect(hotelInRange.length).toBeGreaterThan(0);
  });

  test('API-HOTEL-013: Get available rooms for hotel', async () => {
    const hotelId = testHotels[0].id;
    const checkInDate = searchCriteria.hotel.checkInDate;
    const checkOutDate = searchCriteria.hotel.checkOutDate;

    const rooms = await api.getAvailableRooms(hotelId, checkInDate, checkOutDate);
    expect(rooms).toBeTruthy();
    expect(Array.isArray(rooms)).toBeTruthy();
    const roomArray = rooms as Array<{ roomNumber?: string; available?: boolean }>;
    roomArray.forEach((room) => {
      expect(room.roomNumber).toBeTruthy();
      expect(typeof room.available).toBe('boolean');
    });
  });

  test('API-HOTEL-014: Book specific room number', async () => {
    const bookingData = {
      hotelId: testHotels[0].id,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: [
        {
          firstName: 'Sarah',
          lastName: 'Connor',
          email: 'sarah@example.com',
          phone: '+1 (555) 456-7890',
        },
      ],
      selectedRoom: '501', // Specific room
      rooms: 1,
      totalPrice: testHotels[0].price * 3,
    };

    const booking = await api.createBooking(bookingData);
    expect(booking).toBeTruthy();
    expect((booking as Record<string, unknown>).selectedRoom).toBe('501');
  });

  test('API-HOTEL-015: Filter hotels by guest rating', async () => {
    const criteria = searchCriteria.hotel;
    const results = (await api.searchHotels({
      location: criteria.location,
      checkInDate: criteria.checkInDate,
      checkOutDate: criteria.checkOutDate,
    })) as Array<{ guestRating?: number }>;

    const highRatedHotels = results.filter((h) => (h.guestRating ?? 0) >= 4.0);
    expect(highRatedHotels.length).toBeGreaterThan(0);
  });

  test('API-HOTEL-016: Modify booking extends check-out date', async () => {
    const bookingData = {
      hotelId: testHotels[1].id,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: [
        {
          firstName: 'Robert',
          lastName: 'Williams',
          email: 'robert@example.com',
          phone: '+1 (555) 567-8901',
        },
      ],
      rooms: 1,
      totalPrice: testHotels[1].price * 3,
    };

    const booking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = booking.bookingId as string;

    const extendedCheckOut = new Date(searchCriteria.hotel.checkOutDate);
    extendedCheckOut.setDate(extendedCheckOut.getDate() + 2);

    const updatedData = {
      checkOutDate: extendedCheckOut.toISOString().split('T')[0],
      totalPrice: testHotels[1].price * 5, // 5 nights now
    };

    const updated = await api.updateBooking(bookingId, updatedData);
    expect((updated as Record<string, unknown>).checkOutDate).toBeTruthy();
  });
});
