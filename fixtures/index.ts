import { test as base, Page } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { FlightSearchPage } from '../pages/FlightSearchPage';
import { FlightResultsPage } from '../pages/FlightResultsPage';
import { HotelSearchPage } from '../pages/HotelSearchPage';
import { HotelResultsPage } from '../pages/HotelResultsPage';
import { BookingPage } from '../pages/BookingPage';
import { PaymentPage } from '../pages/PaymentPage';
import { MyTripsPage } from '../pages/MyTripsPage';
import { AdminPage } from '../pages/AdminPage';
import { APIUtils } from '../utils/APIUtils';
import { TestDataGenerator } from '../utils/TestDataGenerator';
import { SlackReporter } from '../utils/SlackReporter';
import { FailureAnalyzer } from '../utils/FailureAnalyzer';

/**
 * Extended test fixture with page objects and utilities
 */
export type TestFixtures = {
  pages: {
    home: HomePage;
    login: LoginPage;
    flightSearch: FlightSearchPage;
    flightResults: FlightResultsPage;
    hotelSearch: HotelSearchPage;
    hotelResults: HotelResultsPage;
    booking: BookingPage;
    payment: PaymentPage;
    myTrips: MyTripsPage;
    admin: AdminPage;
  };
  api: APIUtils;
  testData: typeof TestDataGenerator;
  reporter: SlackReporter;
  analyzer: FailureAnalyzer;
};

/**
 * Create extended test with fixtures
 */
export const test = base.extend<TestFixtures>({
  pages: async ({ page }, use) => {
    const pages = {
      home: new HomePage(page),
      login: new LoginPage(page),
      flightSearch: new FlightSearchPage(page),
      flightResults: new FlightResultsPage(page),
      hotelSearch: new HotelSearchPage(page),
      hotelResults: new HotelResultsPage(page),
      booking: new BookingPage(page),
      payment: new PaymentPage(page),
      myTrips: new MyTripsPage(page),
      admin: new AdminPage(page),
    };
    await use(pages);
  },

  api: async ({}, use) => {
    const api = new APIUtils();
    await use(api);
  },

  testData: async ({}, use) => {
    await use(TestDataGenerator);
  },

  reporter: async ({}, use) => {
    const reporter = new SlackReporter();
    await use(reporter);
  },

  analyzer: async ({}, use) => {
    const analyzer = new FailureAnalyzer();
    await use(analyzer);
  },
});

export { expect } from '@playwright/test';
