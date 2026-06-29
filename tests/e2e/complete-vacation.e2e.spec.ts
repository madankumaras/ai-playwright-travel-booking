import { test, expect } from '../../fixtures/index';
import { testUsers, searchCriteria, testTravelers } from '../../data/travelTestData';

/**
 * End-to-End Complete Vacation Package Tests
 * Tests bundled flight + hotel bookings, combined itineraries, and component modifications
 */

test.describe('Complete Vacation Booking E2E', () => {
  const user = testUsers[0];

  test.beforeEach(async ({ pages }) => {
    await pages.home.navigate();
  });

  test('E2E-VACATION-001: Book complete vacation package - flight + hotel', async ({ pages }) => {
    // Step 1: Login
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    // Step 2: Search for package deal
    await pages.home.navigate();
    await pages.home.selectPackageSearch();

    // Step 3: Enter flight details
    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectReturnDate(searchCriteria.flight.returnDate);
    await pages.flightSearch.selectPassengers(searchCriteria.flight.passengers);

    // Step 4: Enter hotel details
    await pages.hotelSearch.selectLocation(searchCriteria.flight.destination); // Same as flight destination
    await pages.hotelSearch.selectCheckInDate(searchCriteria.flight.departureDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.flight.returnDate);
    await pages.hotelSearch.selectGuests(searchCriteria.flight.passengers);
    await pages.hotelSearch.selectRooms(1);

    // Step 5: Search package
    await pages.home.searchPackage();

    // Step 6: Verify package results
    const packageVisible = await pages.flightResults.isVisible();
    expect(packageVisible).toBeTruthy();

    // Step 7: Select flight
    await pages.flightResults.selectFirstFlight();

    // Step 8: Select hotel
    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

    // Step 9: Add passenger/guest details
    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);
    await pages.booking.fillPassengerPhone(testTravelers[0].phone);

    // Step 10: Select flight seat
    await pages.booking.selectSeat('12A');

    // Step 11: Review complete itinerary
    const itineraryVisible = await pages.booking.isItineraryVisible();
    expect(itineraryVisible).toBeTruthy();

    const itinerary = await pages.booking.getItinerarySummary();
    expect(itinerary).toContain(searchCriteria.flight.origin);
    expect(itinerary).toContain(searchCriteria.flight.destination);

    // Step 12: Proceed to payment
    await pages.booking.proceedToPayment();

    // Step 13: Complete payment
    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    // Step 14: Verify package confirmation
    const confirmationVisible = await pages.booking.isConfirmationVisible();
    expect(confirmationVisible).toBeTruthy();

    const bookingReference = await pages.booking.getBookingReference();
    expect(bookingReference).toBeTruthy();

    // Step 15: View complete itinerary in My Trips
    await pages.myTrips.navigate();
    const packageBooked = await pages.myTrips.isBookingVisible(bookingReference);
    expect(packageBooked).toBeTruthy();

    const fullItinerary = await pages.myTrips.getFullItinerary(bookingReference);
    expect(fullItinerary).toContain('Flight');
    expect(fullItinerary).toContain('Hotel');
  });

  test('E2E-VACATION-002: Modify flight in vacation package', async ({ pages }) => {
    // Create initial package booking
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.home.navigate();
    await pages.home.selectPackageSearch();

    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectReturnDate(searchCriteria.flight.returnDate);
    await pages.flightSearch.selectPassengers(searchCriteria.flight.passengers);

    await pages.hotelSearch.selectLocation(searchCriteria.flight.destination);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.flight.departureDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.flight.returnDate);
    await pages.hotelSearch.selectGuests(searchCriteria.flight.passengers);
    await pages.hotelSearch.selectRooms(1);

    await pages.home.searchPackage();

    await pages.flightResults.selectFirstFlight();
    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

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

    // Now modify the flight
    await pages.myTrips.navigate();
    await pages.myTrips.clickModifyBooking(bookingReference);
    await pages.myTrips.selectComponentToModify('Flight');

    // Search for different flight
    await pages.flightResults.filterByAirline('United Airlines');
    await pages.flightResults.selectFirstFlight();

    await pages.booking.proceedToPayment();
    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-VACATION-003: Modify hotel in vacation package', async ({ pages }) => {
    // Create initial package booking
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.home.navigate();
    await pages.home.selectPackageSearch();

    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectReturnDate(searchCriteria.flight.returnDate);
    await pages.flightSearch.selectPassengers(searchCriteria.flight.passengers);

    await pages.hotelSearch.selectLocation(searchCriteria.flight.destination);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.flight.departureDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.flight.returnDate);
    await pages.hotelSearch.selectGuests(searchCriteria.flight.passengers);
    await pages.hotelSearch.selectRooms(1);

    await pages.home.searchPackage();

    await pages.flightResults.selectFirstFlight();
    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Standard Double');

    await pages.booking.fillPassengerDetails(testTravelers[0].firstName, testTravelers[0].lastName);
    await pages.booking.fillPassengerEmail(testTravelers[0].email);
    await pages.booking.proceedToPayment();

    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    const bookingReference = await pages.booking.getBookingReference();

    // Modify hotel
    await pages.myTrips.navigate();
    await pages.myTrips.clickModifyBooking(bookingReference);
    await pages.myTrips.selectComponentToModify('Hotel');

    // Search for different hotel
    await pages.hotelResults.filterByStarRating(5);
    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

    await pages.booking.proceedToPayment();
    await pages.payment.fillCardNumber('4532015112830366');
    await pages.payment.fillExpiryDate('12/25');
    await pages.payment.fillCVV('123');
    await pages.payment.fillCardholderName(user.firstName);
    await pages.payment.completePayment();

    expect(await pages.booking.isConfirmationVisible()).toBeTruthy();
  });

  test('E2E-VACATION-004: Cancel flight component, keep hotel', async ({ pages }) => {
    // Create initial package booking
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.home.navigate();
    await pages.home.selectPackageSearch();

    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectReturnDate(searchCriteria.flight.returnDate);
    await pages.flightSearch.selectPassengers(searchCriteria.flight.passengers);

    await pages.hotelSearch.selectLocation(searchCriteria.flight.destination);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.flight.departureDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.flight.returnDate);
    await pages.hotelSearch.selectGuests(searchCriteria.flight.passengers);
    await pages.hotelSearch.selectRooms(1);

    await pages.home.searchPackage();

    await pages.flightResults.selectFirstFlight();
    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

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

    // Cancel flight only
    await pages.myTrips.navigate();
    await pages.myTrips.clickManageBooking(bookingReference);
    await pages.myTrips.cancelComponent('Flight');
    await pages.myTrips.confirmCancellation();

    // Verify hotel is still active
    const hotelStatus = await pages.myTrips.getComponentStatus(bookingReference, 'Hotel');
    expect(hotelStatus).toMatch(/active|confirmed/i);

    // Verify flight is cancelled
    const flightStatus = await pages.myTrips.getComponentStatus(bookingReference, 'Flight');
    expect(flightStatus).toMatch(/cancelled/i);
  });

  test('E2E-VACATION-005: Cancel hotel component, keep flight', async ({ pages }) => {
    // Create initial package booking
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.home.navigate();
    await pages.home.selectPackageSearch();

    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectReturnDate(searchCriteria.flight.returnDate);
    await pages.flightSearch.selectPassengers(searchCriteria.flight.passengers);

    await pages.hotelSearch.selectLocation(searchCriteria.flight.destination);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.flight.departureDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.flight.returnDate);
    await pages.hotelSearch.selectGuests(searchCriteria.flight.passengers);
    await pages.hotelSearch.selectRooms(1);

    await pages.home.searchPackage();

    await pages.flightResults.selectFirstFlight();
    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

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

    // Cancel hotel only
    await pages.myTrips.navigate();
    await pages.myTrips.clickManageBooking(bookingReference);
    await pages.myTrips.cancelComponent('Hotel');
    await pages.myTrips.confirmCancellation();

    // Verify flight is still active
    const flightStatus = await pages.myTrips.getComponentStatus(bookingReference, 'Flight');
    expect(flightStatus).toMatch(/active|confirmed/i);

    // Verify hotel is cancelled
    const hotelStatus = await pages.myTrips.getComponentStatus(bookingReference, 'Hotel');
    expect(hotelStatus).toMatch(/cancelled/i);
  });

  test('E2E-VACATION-006: View complete vacation itinerary with all details', async ({ pages }) => {
    // Create package booking
    await pages.login.navigate();
    await pages.login.login(user.email, user.password);

    await pages.home.navigate();
    await pages.home.selectPackageSearch();

    await pages.flightSearch.selectOrigin(searchCriteria.flight.origin);
    await pages.flightSearch.selectDestination(searchCriteria.flight.destination);
    await pages.flightSearch.selectDepartureDate(searchCriteria.flight.departureDate);
    await pages.flightSearch.selectReturnDate(searchCriteria.flight.returnDate);
    await pages.flightSearch.selectPassengers(searchCriteria.flight.passengers);

    await pages.hotelSearch.selectLocation(searchCriteria.flight.destination);
    await pages.hotelSearch.selectCheckInDate(searchCriteria.flight.departureDate);
    await pages.hotelSearch.selectCheckOutDate(searchCriteria.flight.returnDate);
    await pages.hotelSearch.selectGuests(searchCriteria.flight.passengers);
    await pages.hotelSearch.selectRooms(1);

    await pages.home.searchPackage();

    await pages.flightResults.selectFirstFlight();
    await pages.hotelResults.selectFirstHotel();
    await pages.hotelResults.selectRoomType('Deluxe Double');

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

    // View complete itinerary
    await pages.myTrips.navigate();
    await pages.myTrips.clickViewItinerary(bookingReference);

    // Verify all details present
    const itinerary = await pages.myTrips.getCompleteItineraryDetails();
    expect(itinerary.flightDeparture).toBeTruthy();
    expect(itinerary.flightArrival).toBeTruthy();
    expect(itinerary.hotelCheckIn).toBeTruthy();
    expect(itinerary.hotelCheckOut).toBeTruthy();
    expect(itinerary.totalCost).toBeTruthy();
    expect(itinerary.passengers).toBeTruthy();
    expect(itinerary.guests).toBeTruthy();
  });
});
