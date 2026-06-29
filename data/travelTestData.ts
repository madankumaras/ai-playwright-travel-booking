/**
 * Travel Booking Test Data
 * Contains test data for flights, hotels, users, and payment information
 */

export const testFlights = [
  {
    id: 'FL001',
    origin: 'New York (JFK)',
    destination: 'Los Angeles (LAX)',
    departureTime: '08:00 AM',
    arrivalTime: '11:30 AM',
    duration: '5h 30m',
    price: 250,
    airline: 'United Airlines',
    stops: 0,
    cabinClass: 'Economy',
  },
  {
    id: 'FL002',
    origin: 'New York (JFK)',
    destination: 'Los Angeles (LAX)',
    departureTime: '02:00 PM',
    arrivalTime: '05:45 PM',
    duration: '5h 45m',
    price: 320,
    airline: 'American Airlines',
    stops: 0,
    cabinClass: 'Premium Economy',
  },
  {
    id: 'FL003',
    origin: 'Chicago (ORD)',
    destination: 'Miami (MIA)',
    departureTime: '06:00 AM',
    arrivalTime: '10:30 AM',
    duration: '3h 30m',
    price: 180,
    airline: 'Southwest Airlines',
    stops: 1,
    cabinClass: 'Economy',
  },
];

export const testHotels = [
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
  {
    id: 'HOT003',
    name: 'Beach Resort Paradise',
    location: 'Miami',
    starRating: 4,
    guestRating: 4.6,
    price: 300,
    amenities: ['Beach Access', 'Pool', 'Spa', 'Restaurant', 'Bar'],
    roomType: 'Ocean View Suite',
    capacity: 2,
  },
];

export const testUsers = [
  {
    id: 'USER001',
    email: 'john.doe@example.com',
    password: 'TestPassword123!',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+1 (555) 123-4567',
    country: 'United States',
  },
  {
    id: 'USER002',
    email: 'jane.smith@example.com',
    password: 'TestPassword456!',
    firstName: 'Jane',
    lastName: 'Smith',
    phone: '+1 (555) 234-5678',
    country: 'United States',
  },
  {
    id: 'USER003',
    email: 'test.user@example.com',
    password: 'TestPassword789!',
    firstName: 'Test',
    lastName: 'User',
    phone: '+1 (555) 345-6789',
    country: 'United States',
  },
];

export const testPaymentMethods = [
  {
    type: 'credit_card',
    cardNumber: '4532015112830366',
    expiryDate: '12/25',
    cvv: '123',
    cardholderName: 'John Doe',
    billingZip: '10001',
  },
  {
    type: 'debit_card',
    cardNumber: '5425233010103442',
    expiryDate: '06/26',
    cvv: '456',
    cardholderName: 'Jane Smith',
    billingZip: '60601',
  },
  {
    type: 'digital_wallet',
    walletType: 'Apple Pay',
    token: 'wallet_token_12345',
  },
];

export const testPromoCodes = [
  {
    code: 'SAVE20',
    discountType: 'percentage',
    discountValue: 20,
    minPurchase: 100,
    maxUses: 100,
    expiryDate: '2025-12-31',
  },
  {
    code: 'FLAT50',
    discountType: 'fixed',
    discountValue: 50,
    minPurchase: 200,
    maxUses: 50,
    expiryDate: '2025-12-31',
  },
  {
    code: 'INVALID123',
    discountType: 'percentage',
    discountValue: 10,
    minPurchase: 0,
    maxUses: 0, // Expired/used up
    expiryDate: '2024-01-01',
  },
];

export const testTravelers = [
  {
    firstName: 'John',
    lastName: 'Doe',
    dob: '1990-05-15',
    passport: 'AB1234567',
    email: 'john@example.com',
    phone: '+1 (555) 123-4567',
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    dob: '1992-08-20',
    passport: 'CD7890123',
    email: 'jane@example.com',
    phone: '+1 (555) 234-5678',
  },
  {
    firstName: 'Michael',
    lastName: 'Johnson',
    dob: '1988-12-10',
    passport: 'EF4567890',
    email: 'michael@example.com',
    phone: '+1 (555) 345-6789',
  },
];

export const testDates = {
  today: new Date().toISOString().split('T')[0],
  tomorrow: new Date(Date.now() + 86400000).toISOString().split('T')[0],
  nextWeek: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
  nextMonth: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
};

export const searchCriteria = {
  flight: {
    origin: 'New York',
    destination: 'Los Angeles',
    departureDate: testDates.nextWeek,
    returnDate: testDates.nextMonth,
    passengers: 2,
    cabinClass: 'Economy',
  },
  hotel: {
    location: 'New York',
    checkInDate: testDates.nextWeek,
    checkOutDate: new Date(Date.now() + 10 * 86400000)
      .toISOString()
      .split('T')[0],
    guests: 2,
    rooms: 1,
  },
};

export const filterOptions = {
  flight: {
    priceRange: { min: 100, max: 500 },
    airlines: ['United Airlines', 'American Airlines', 'Delta Air Lines'],
    duration: 'Under 6 hours',
    stops: 'Non-stop',
  },
  hotel: {
    priceRange: { min: 50, max: 300 },
    starRating: '4-5 stars',
    amenities: ['WiFi', 'Pool', 'Gym'],
    guestRating: '4+ stars',
  },
};

export const invalidInputs = {
  emails: ['invalid-email', 'test@', '@example.com', 'test@@example.com'],
  passwords: ['123', 'password', '12345', 'abc'],
  phoneNumbers: ['123', '(555)', '555-1234'],
  dates: ['2024-13-01', '2024-02-30', 'invalid-date'],
};
