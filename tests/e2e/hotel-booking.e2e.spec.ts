import { test, expect } from '../../fixtures/index';
import { testUsers, searchCriteria, testHotels } from '../../data/travelTestData';

/**
 * End-to-End Hotel Booking Tests
 * Tests complete hotel booking workflow: login → search → filter → select → details → payment → confirmation
 */

test.describe('Hotel Booking E2E', () => {
  const user = testUsers[0];

  test.beforeEach(async ({ pages }) => {
    await pages.home.navigate();
  });

  test('E2E-HOTEL-001: Complete hotel booking with room selection', async ({ pages }) => {
    // Step 1: Login
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    // Step 2: Navigate to hotel search
    await pages.home.navigate();
    await pages.hotelSearch.navigate();

    // Step 3: Search hotels
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(searchCriteria.hotel.guests);
    await pages.hotelSearch.selectRooms(searchCriteria.hotel.rooms);
    await pages.hotelSearch.search();

    // Step 4: Verify search results
    const resultsVisible = await pages.hotelResults.isVisible();
    expect(resultsVisible).toBeTruthy();

    // Step 5: Select first available hotel
    await pages.hotelResults.selectFirstHotel();

    // Step 6: Select room type
    await pages.hotelResults.selectRoomType('Deluxe Double');

    // Step 7: Add guest details
    await pages.booking.fillGuestFirstName(user.firstName);
    await pages.booking.fillGuestLastName(user.lastName);
    await pages.booking.fillGuestEmail(user.email);
    await pages.booking.fillGuestPhone('+1 (555) 123-4567');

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

    // Step 14: View in My Trips
    await pages.myTrips.navigate();
    const bookingInTrips = await pages.myTrips.isBookingVisible(bookingReference);
    expect(bookingInTrips).toBeTruthy();
  });

  test('E2E-HOTEL-002: Hotel booking with multiple rooms', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(4);
    await pages.hotelSearch.selectRooms(2);
    await pages.hotelSearch.search();

    expect(await pages.hotelResults.isVisible()).toBeTruthy();
    await pages.hotelResults.selectFirstHotel();

    // Select rooms for 2 guests each
    await pages.hotelResults.selectRoomType('Standard Double');
    await pages.hotelResults.selectAdditionalRoom();

    await pages.booking.fillGuestFirstName(user.firstName);
    await pages.booking.fillGuestLastName(user.lastName);
    await pages.booking.fillGuestEmail(user.email);
    await pages.booking.fillGuestPhone('+1 (555) 123-4567');

    await pages.booking.proceedToPayment();
    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-HOTEL-003: Hotel booking filtered by star rating', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(searchCriteria.hotel.guests);
    await pages.hotelSearch.search();

    expect(await pages.hotelResults.isVisible()).toBeTruthy();

    // Filter by 5-star hotels
    await pages.hotelResults.filterByStarRating(5);

    // Verify all results are 5-star
    const starRatings = await pages.hotelResults.getAllStarRatings();
    starRatings.forEach((rating) => {
      expect(rating).toBe(5);
    });

    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

    await pages.booking.fillGuestFirstName(user.firstName);
    await pages.booking.fillGuestLastName(user.lastName);
    await pages.booking.fillGuestEmail(user.email);
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-HOTEL-004: Hotel booking filtered by amenities', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(searchCriteria.hotel.guests);
    await pages.hotelSearch.search();

    expect(await pages.hotelResults.isVisible()).toBeTruthy();

    // Filter by amenities
    await pages.hotelResults.filterByAmenity('WiFi');
    await pages.hotelResults.filterByAmenity('Pool');
    await pages.hotelResults.filterByAmenity('Gym');

    // Verify results have selected amenities
    const hotelsWithAmenities = await pages.hotelResults.getHotelsWithAllAmenities(['WiFi', 'Pool', 'Gym']);
    expect(hotelsWithAmenities.length).toBeGreaterThan(0);

    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

    await pages.booking.fillGuestFirstName(user.firstName);
    await pages.booking.fillGuestLastName(user.lastName);
    await pages.booking.fillGuestEmail(user.email);
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-HOTEL-005: Hotel booking with price range filter', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(searchCriteria.hotel.guests);
    await pages.hotelSearch.search();

    expect(await pages.hotelResults.isVisible()).toBeTruthy();

    // Filter by price range
    await pages.hotelResults.filterByPriceRange(50, 200);

    // Verify prices are within range
    const prices = await pages.hotelResults.getAllHotelPrices();
    prices.forEach((price) => {
      expect(price).toBeGreaterThanOrEqual(50);
      expect(price).toBeLessThanOrEqual(200);
    });

    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Standard Double');

    await pages.booking.fillGuestFirstName(user.firstName);
    await pages.booking.fillGuestLastName(user.lastName);
    await pages.booking.fillGuestEmail(user.email);
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-HOTEL-006: Hotel booking with guest rating filter', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(searchCriteria.hotel.guests);
    await pages.hotelSearch.search();

    expect(await pages.hotelResults.isVisible()).toBeTruthy();

    // Filter by guest rating
    await pages.hotelResults.filterByGuestRating('4+ stars');

    // Verify ratings
    const ratings = await pages.hotelResults.getAllGuestRatings();
    ratings.forEach((rating) => {
      expect(rating).toBeGreaterThanOrEqual(4.0);
    });

    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

    await pages.booking.fillGuestFirstName(user.firstName);
    await pages.booking.fillGuestLastName(user.lastName);
    await pages.booking.fillGuestEmail(user.email);
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-HOTEL-007: Hotel booking modification after confirmation', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(searchCriteria.hotel.guests);
    await pages.hotelSearch.search();

    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Standard Double');

    await pages.booking.fillGuestFirstName(user.firstName);
    await pages.booking.fillGuestLastName(user.lastName);
    await pages.booking.fillGuestEmail(user.email);
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    const bookingReference = await pages.booking.getBookingReference();
    expect(bookingReference).toBeTruthy();

    // Navigate to My Trips and modify booking
    await pages.myTrips.navigate();
    await pages.myTrips.clickModifyBooking(bookingReference);

    // Extend check-out date
    const newCheckOut = new Date(searchCriteria.hotel.checkOutDate);
    newCheckOut.setDate(newCheckOut.getDate() + 2);
    await pages.booking.selectCheckOutDate(newCheckOut.toISOString().split('T')[0]);

    await pages.booking.proceedToPayment();
    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-HOTEL-008: Hotel booking cancellation with refund', async ({ pages }) => {
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.hotelSearch.navigate();
    await pages.hotelSearch.selectLocation(searchCriteria.hotel.location);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.hotel.checkInDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.hotel.checkOutDate);
    await pages.hotelSearch.selectGuests(searchCriteria.hotel.guests);
    await pages.hotelSearch.search();

    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

    await pages.booking.fillGuestFirstName(user.firstName);
    await pages.booking.fillGuestLastName(user.lastName);
    await pages.booking.fillGuestEmail(user.email);
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    const bookingReference = await pages.booking.getBookingReference();

    // Cancel from My Trips
    await pages.myTrips.navigate();
    await pages.myTrips.clickCancelBooking(bookingReference);
    await pages.myTrips.confirmCancellation();

    const status = await pages.myTrips.getBookingStatus(bookingReference);
    expect(status).toMatch(/cancelled|refunded/i);

    // Verify refund information
    const refundInfo = await pages.myTrips.getRefundInfo(bookingReference);
    expect(refundInfo).toBeTruthy();
  });
});
