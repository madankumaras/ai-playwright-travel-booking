import { faker } from '@faker-js/faker';

/**
 * TestDataGenerator — Generate random test data for travel booking tests
 */
export class TestDataGenerator {
  /**
   * Generate random traveler information
   * @returns Traveler object with name, DOB, email, phone, passport
   */
  static generateTraveler(): Record<string, string> {
    const gender = faker.person.sexType();
    return {
      firstName: faker.person.firstName(gender),
      lastName: faker.person.lastName(gender),
      email: faker.internet.email(),
      phone: faker.phone.number('+1 (###) ###-####'),
      dob: faker.date.birthdate({ min: 18, max: 70 }).toISOString().split('T')[0],
      passport: faker.string.alphanumeric(8).toUpperCase(),
    };
  }

  /**
   * Generate random flight search parameters
   * @returns Flight search object
   */
  static generateFlightSearch(): Record<string, string> {
    const origins = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'];
    const destinations = ['Miami', 'San Francisco', 'Boston', 'Seattle', 'Denver'];

    return {
      origin: origins[Math.floor(Math.random() * origins.length)],
      destination: destinations[Math.floor(Math.random() * destinations.length)],
      departureDate: this.getFutureDate(7),
      returnDate: this.getFutureDate(14),
      passengers: String(Math.floor(Math.random() * 4) + 1),
      cabinClass: ['Economy', 'Premium Economy', 'Business', 'First'][
        Math.floor(Math.random() * 4)
      ],
    };
  }

  /**
   * Generate random hotel search parameters
   * @returns Hotel search object
   */
  static generateHotelSearch(): Record<string, string> {
    const locations = [
      'Paris',
      'London',
      'Tokyo',
      'Sydney',
      'Dubai',
      'New York',
      'Bangkok',
      'Barcelona',
    ];

    return {
      location: locations[Math.floor(Math.random() * locations.length)],
      checkInDate: this.getFutureDate(3),
      checkOutDate: this.getFutureDate(7),
      guests: String(Math.floor(Math.random() * 6) + 1),
      rooms: String(Math.floor(Math.random() * 3) + 1),
    };
  }

  /**
   * Generate payment card information
   * @returns Card object with number, expiry, CVV, cardholder
   */
  static generatePaymentCard(): Record<string, string> {
    return {
      cardNumber: faker.finance.creditCardNumber('visa'),
      expiry: this.generateCardExpiry(),
      cvv: faker.string.numeric(3),
      cardholder: faker.person.fullName(),
    };
  }

  /**
   * Generate card expiry date
   * @returns Expiry date in MM/YY format
   */
  static generateCardExpiry(): string {
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const year = String(new Date().getFullYear() + Math.floor(Math.random() * 5) + 1).slice(
      2
    );
    return `${month}/${year}`;
  }

  /**
   * Generate billing address
   * @returns Address object
   */
  static generateBillingAddress(): Record<string, string> {
    return {
      address: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      zip: faker.location.zipCode(),
      country: faker.location.country(),
    };
  }

  /**
   * Generate user account information
   * @returns User object
   */
  static generateUserAccount(): Record<string, string> {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    return {
      firstName,
      lastName,
      email: faker.internet.email({ firstName, lastName }),
      password: this.generateStrongPassword(),
      phone: faker.phone.number('+1 (###) ###-####'),
    };
  }

  /**
   * Generate strong password meeting typical requirements
   * @returns Strong password string
   */
  static generateStrongPassword(): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    // Ensure it has uppercase, lowercase, number, and special char
    return (
      'P' +
      password.slice(1, 4) +
      '1' +
      password.slice(5, 9) +
      '@' +
      password.slice(10)
    );
  }

  /**
   * Generate future date string (YYYY-MM-DD)
   * @param daysFromNow Number of days in future
   * @returns Date string
   */
  static getFutureDate(daysFromNow: number): string {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0];
  }

  /**
   * Generate past date string (YYYY-MM-DD)
   * @param daysAgo Number of days in past
   * @returns Date string
   */
  static getPastDate(daysAgo: number): string {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().split('T')[0];
  }

  /**
   * Generate promo code
   * @returns Promo code string
   */
  static generatePromoCode(): string {
    return 'PROMO' + faker.string.alphanumeric(6).toUpperCase();
  }

  /**
   * Generate random price between min and max
   * @param min Minimum price
   * @param max Maximum price
   * @returns Random price
   */
  static generateRandomPrice(min = 100, max = 5000): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Generate booking reference number
   * @returns Booking reference
   */
  static generateBookingReference(): string {
    return 'BK' + faker.string.alphanumeric(8).toUpperCase();
  }

  /**
   * Generate confirmation number
   * @returns Confirmation number
   */
  static generateConfirmationNumber(): string {
    return 'CONF' + Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(8, '0');
  }

  /**
   * Generate airline name
   * @returns Airline name
   */
  static generateAirline(): string {
    const airlines = [
      'United Airlines',
      'American Airlines',
      'Delta Air Lines',
      'Southwest Airlines',
      'Alaska Airlines',
      'JetBlue Airways',
      'Spirit Airlines',
      'Frontier Airlines',
    ];
    return airlines[Math.floor(Math.random() * airlines.length)];
  }

  /**
   * Generate hotel chain name
   * @returns Hotel chain name
   */
  static generateHotelChain(): string {
    const chains = [
      'Marriott',
      'Hilton',
      'Hyatt',
      'Accor',
      'IHG',
      'Choice Hotels',
      'Best Western',
      'Wyndham',
    ];
    return chains[Math.floor(Math.random() * chains.length)];
  }

  /**
   * Generate star rating (1-5)
   * @returns Star rating
   */
  static generateStarRating(): number {
    return Math.floor(Math.random() * 5) + 1;
  }

  /**
   * Generate guest review score (1-10)
   * @returns Review score
   */
  static generateReviewScore(): number {
    return parseFloat((Math.random() * 5 + 5).toFixed(1));
  }
}
