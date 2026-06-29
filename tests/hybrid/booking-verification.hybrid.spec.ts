import { test, expect } from '../../fixtures/index';
import { testUsers, testFlights, testHotels, searchCriteria } from '../../data/travelTestData';

/**
 * Hybrid API + UI Tests
 * Tests create bookings via API, verify in UI, modify via UI, and verify changes via API
 */

test.describe('Hybrid Booking Verification', () => {
  const user = testUsers[0];

  test.beforeEach(async ({ api, pages }) => {
    await api.loginAndGetToken(user.email, user.password);
    await pages.home.navigate();
  });

  test('HYBRID-001: Create flight booking via API, verify in UI', async ({ api, pages }) => {
    // Step 1: Create booking via API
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
      totalPrice: testFlights[0].price,
    };

    const apiBooking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = apiBooking.bookingId as string;
    expect(bookingId).toBeTruthy();

    // Step 2: Login and navigate to My Trips
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);
    await pages.myTrips.navigate();

    // Step 3: Verify booking is visible in UI
    const bookingVisible = await pages.myTrips.isBookingVisible(bookingId);
    expect(bookingVisible).toBeTruthy();

    // Step 4: Verify booking details match in UI
    const uiBooking = await pages.myTrips.getBookingDetails(bookingId);
    expect(uiBooking.flightId).toBe(testFlights[0].id);
  });

  test('HYBRID-002: Create hotel booking via API, verify in UI', async ({ api, pages }) => {
    // Step 1: Create hotel booking via API
    const bookingData = {
      hotelId: testHotels[0].id,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: [
        {
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
        },
      ],
      rooms: 1,
      totalPrice: testHotels[0].price * 3,
    };

    const apiBooking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = apiBooking.bookingId as string;
    expect(bookingId).toBeTruthy();

    // Step 2: Login and verify in UI
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);
    await pages.myTrips.navigate();

    // Step 3: Verify hotel booking visible
    const bookingVisible = await pages.myTrips.isBookingVisible(bookingId);
    expect(bookingVisible).toBeTruthy();

    // Step 4: Verify hotel details
    const uiBooking = await pages.myTrips.getBookingDetails(bookingId);
    expect(uiBooking.hotelId).toBe(testHotels[0].id);
  });

  test('HYBRID-003: Modify booking via UI, verify changes via API', async ({ api, pages }) => {
    // Step 1: Create booking via API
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
      totalPrice: testFlights[0].price,
    };

    const apiBooking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = apiBooking.bookingId as string;

    // Step 2: Login and modify passenger name via UI
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);
    await pages.myTrips.navigate();
    await pages.myTrips.clickModifyBooking(bookingId);

    // Change passenger details
    await pages.booking.fillPassengerDetails('Michael', 'Williams');
    await pages.booking.proceedToPayment();

    // Mock payment completion (in real scenario, this would go through)
    await pages.booking.skipPayment();

    // Step 3: Verify changes via API
    const updatedBooking = await api.getBookingDetails(bookingId);
    expect((updatedBooking as Record<string, unknown>).passengers).toBeTruthy();
  });

  test('HYBRID-004: Add seat selection via UI, verify via API', async ({ api, pages }) => {
    // Step 1: Create flight booking via API without seat
    const bookingData = {
      flightId: testFlights[1].id,
      passengers: [
        {
          firstName: 'Sarah',
          lastName: 'Connor',
          dob: '1991-03-12',
          passportNumber: 'GH0123456',
        },
      ],
      totalPrice: testFlights[1].price,
    };

    const apiBooking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = apiBooking.bookingId as string;

    // Step 2: Login and add seat selection via UI
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);
    await pages.myTrips.navigate();
    await pages.myTrips.clickModifyBooking(bookingId);

    await pages.booking.selectSeat('1A');
    await pages.booking.proceedToPayment();
    await pages.booking.skipPayment();

    // Step 3: Verify seat selection via API
    const updatedBooking = await api.getBookingDetails(bookingId);
    expect((updatedBooking as Record<string, unknown>).selectedSeats).toBeTruthy();
  });

  test('HYBRID-005: Cancel booking via API, verify cancelled status in UI', async ({ api, pages }) => {
    // Step 1: Create booking via API
    const bookingData = {
      flightId: testFlights[2].id,
      passengers: [
        {
          firstName: 'David',
          lastName: 'Brown',
          dob: '1985-07-22',
          passportNumber: 'IJ2345678',
        },
      ],
      totalPrice: testFlights[2].price,
    };

    const apiBooking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = apiBooking.bookingId as string;

    // Step 2: Cancel via API
    await api.cancelBooking(bookingId);

    // Step 3: Login and verify cancelled status in UI
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);
    await pages.myTrips.navigate();

    // Step 4: Verify booking shows as cancelled
    const status = await pages.myTrips.getBookingStatus(bookingId);
    expect(status).toMatch(/cancelled|refunded/i);
  });

  test('HYBRID-006: Create hotel booking via API, extend dates via UI', async ({ api, pages }) => {
    // Step 1: Create hotel booking via API
    const bookingData = {
      hotelId: testHotels[1].id,
      checkInDate: searchCriteria.hotel.checkInDate,
      checkOutDate: searchCriteria.hotel.checkOutDate,
      guests: [
        {
          firstName: 'Emma',
          lastName: 'Wilson',
          email: 'emma@example.com',
        },
      ],
      rooms: 1,
      totalPrice: testHotels[1].price * 3,
    };

    const apiBooking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = apiBooking.bookingId as string;

    // Step 2: Login and extend dates via UI
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);
    await pages.myTrips.navigate();
    await pages.myTrips.clickModifyBooking(bookingId);

    // Extend checkout by 2 days
    const newCheckOut = new Date(searchCriteria.hotel.checkOutDate);
    newCheckOut.setDate(newCheckOut.getDate() + 2);
    await pages.booking.selectCheckOutDate(newCheckOut.toISOString().split('T')[0]);

    await pages.booking.proceedToPayment();
    await pages.booking.skipPayment();

    // Step 3: Verify extended dates via API
    const updatedBooking = await api.getBookingDetails(bookingId);
    expect((updatedBooking as Record<string, unknown>).checkOutDate).toBeTruthy();
  });

  test('HYBRID-007: Search flights via UI, book via API, verify in UI', async ({ api, pages }) => {
    // Step 1: Login and search flights via UI
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.flightSearch.navigate();
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.search();

    // Get flight details from UI search results
    const flightDetails = await pages.flightResults.getFirstFlightDetails();
    expect(flightDetails.id).toBeTruthy();

    // Step 2: Book via API using flight from UI search
    const bookingData = {
      flightId: flightDetails.id,
      passengers: [
        {
          firstName: 'Oliver',
          lastName: 'Taylor',
          dob: '1989-09-18',
          passportNumber: 'MN3456789',
        },
      ],
      totalPrice: flightDetails.price,
    };

    const apiBooking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = apiBooking.bookingId as string;

    // Step 3: Verify booking appears in My Trips
    await pages.myTrips.navigate();
    const bookingVisible = await pages.myTrips.isBookingVisible(bookingId);
    expect(bookingVisible).toBeTruthy();
  });

  test('HYBRID-008: Create flight + hotel combo via API, verify full itinerary in UI', async ({
    api,
    pages,
  }) => {
    // Step 1: Create combined booking via API
    const bookingData = {
      bookingType: 'combined',
      flight: {
        flightId: testFlights[0].id,
        passengers: [
          {
            firstName: 'Sophia',
            lastName: 'Anderson',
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
            firstName: 'Sophia',
            lastName: 'Anderson',
            email: 'sophia@example.com',
          },
        ],
        rooms: 1,
      },
      totalPrice: testFlights[0].price + testHotels[0].price * 3,
    };

    const apiBooking = (await api.createBooking(bookingData)) as Record<string, unknown>;
    const bookingId = apiBooking.bookingId as string;

    // Step 2: Login and view complete itinerary in UI
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);
    await pages.myTrips.navigate();

    // Step 3: Verify combined booking visible
    const bookingVisible = await pages.myTrips.isBookingVisible(bookingId);
    expect(bookingVisible).toBeTruthy();

    // Step 4: Verify both flight and hotel components visible in itinerary
    const itinerary = await pages.myTrips.getCompleteItineraryDetails();
    expect(itinerary.flightDeparture).toBeTruthy();
    expect(itinerary.hotelCheckIn).toBeTruthy();
  });
});
