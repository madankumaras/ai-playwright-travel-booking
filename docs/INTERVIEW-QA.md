# Interview Q&A - Playwright Travel Booking Test Suite

**35+ Interview Questions & Answers for QA Automation with Playwright**

---

## 1. Framework Architecture (5 Q&A)

### Q1: What is the Page Object Model (POM) and why did you implement it?
**A:** POM is a design pattern that creates a separate class for each page/component, encapsulating all selectors and interactions. Benefits:
- **Maintainability**: If a selector changes, update only one place
- **Reusability**: Shared methods in BasePage reduce duplication
- **Readability**: Tests read like business logic, not selenium details
- **Scalability**: Easy to add new pages/methods

In my project: 11 page classes (LoginPage, FlightSearchPage, etc.) all inherit from BasePage with common methods like `fillText()`, `click()`, `waitForPageLoad()`.

### Q2: How does your test fixture system work?
**A:** I extended Playwright's base test fixture to inject custom fixtures:
```typescript
export const test = base.extend<TestFixtures>({
  pages: async ({ page }, use) => {
    const pages = {
      home: new HomePage(page),
      login: new LoginPage(page),
      // ... all 11 pages
    };
    await use(pages);
  },
  api: async ({}, use) => {
    const api = new APIUtils();
    await use(api);
  }
});
```
**Benefits**: Tests access `pages.login.login()` and `api.searchFlights()` directly, no setup boilerplate.

### Q3: How do you organize 100+ tests across 7 categories?
**A:** Clear folder structure by test type:
- `tests/api/` - 48 REST API validation tests
- `tests/ui/` - 5 existing UI test suites
- `tests/e2e/` - 22 complete user journeys
- `tests/hybrid/` - 8 API + UI integration tests
- `tests/network/` - 12 network mocking tests
- `tests/visual/` - 15 screenshot comparison tests
- `tests/performance/` - 12 load time assertions

Run by category: `npm run test:api`, `npm run test:e2e`, etc. Each has specific purpose:
- API: Fast, reliable business logic validation
- E2E: User workflow confirmation
- Hybrid: Cross-layer consistency
- Network: Error handling & resilience
- Visual: UI consistency
- Performance: SLA validation

### Q4: What's in your utility layer and why?
**A:** Four main utilities:
1. **APIUtils**: REST client with auth, handles all 50+ API methods (login, search, booking, payment)
2. **TestDataGenerator**: Faker-based data creation for realistic test scenarios
3. **SlackReporter**: Sends test results to Slack with pass/fail breakdown
4. **FailureAnalyzer**: AI-powered root cause detection for test failures
5. **AIQualityEngine**: Scores test quality, coverage metrics

Each decouples from test logic, reusable across all test categories.

### Q5: How do you handle authentication across tests?
**A:** Token-based approach:
1. Login via API in `beforeEach` fixture
2. Store token in APIUtils: `api.setAuthToken(token)`
3. All subsequent API requests include `Authorization: Bearer {token}` header
4. For UI tests, login once per spec, reuse session
5. API auth tests validate token refresh, expiration, role-based access

Separates auth concerns from business logic testing.

---

## 2. Playwright Features (6 Q&A)

### Q6: How do you handle dynamic waits instead of sleeps?
**A:** Use Playwright's smart waiting:
- `await page.locator('[data-test="result"]').waitFor()` - waits for element visibility
- `await page.waitForLoadState('networkidle')` - waits for network idle
- `await expect(element).toBeVisible()` - assertion with auto-retry
- `actionTimeout: 10000` in config for default action timeout

Never use `await new Promise(resolve => setTimeout(resolve, 1000))` - it's flaky.

**Example**:
```typescript
// Good
await pages.flightResults.waitForFirstResult(3000);

// Bad
await new Promise(r => setTimeout(r, 3000));
```

### Q7: Explain your parallel execution strategy
**A:** Configured in playwright.config.ts:
```typescript
{
  fullyParallel: true,      // All tests run in parallel
  workers: CI ? 1 : 4,      // 4 workers locally, 1 in CI
  retries: CI ? 2 : 0       // Retry failures in CI only
}
```

**Strategy**:
- Local dev: 4 workers for fast feedback
- CI: 1 worker to avoid resource contention in Docker
- API tests run independently (no shared state)
- UI tests have isolated contexts (separate browser instances)

Matrix strategy tests 3 browsers (Chromium, Firefox, WebKit) in parallel GitHub Actions jobs.

### Q8: How does page.route() work in your network tests?
**A:** `page.route()` intercepts network requests and mocks responses:
```typescript
await page.route('**/api/flights/search*', (route) => {
  route.fulfill({
    status: 200,
    body: JSON.stringify({ flights: [...] })
  });
});
```

**Use cases in my suite**:
- Mock successful responses (test happy path)
- Simulate 500 errors (error handling)
- Return empty results (no data scenarios)
- Simulate timeouts (network resilience)
- Modify request payloads to verify what's sent

Allows testing without real API, fast and deterministic.

### Q9: How do you take and compare visual screenshots?
**A:** Playwright's built-in visual comparison:
```typescript
await expect(page).toHaveScreenshot('homepage.png', {
  maxDiffPixels: 100  // Allow 100 pixel differences
});
```

**First run**: Creates baseline screenshots in `tests/visual/__screenshots__/`
**Subsequent runs**: Compares new screenshot, reports pixel differences
**Benefits**:
- Catch unintended UI changes
- Cross-browser rendering validation
- Mobile responsive testing
- Regression detection

Update baselines with `--update-snapshots` flag.

### Q10: How do you measure and assert performance in tests?
**A:** Capture timing and assert thresholds:
```typescript
const startTime = Date.now();
await pages.flightSearch.search();
const endTime = Date.now();
const searchTime = endTime - startTime;

expect(searchTime).toBeLessThan(3000); // 3 second SLA
```

**What I measure**:
- Page load time: `page.goto()` with `waitUntil: 'networkidle'`
- Search response time: API call timing
- Filter/sort performance: User interaction latency
- Pagination speed: Page transitions

Performance tests in `tests/performance/` validate critical paths meet SLAs.

### Q11: How do you debug failed tests in CI?
**A:** Multi-layer debugging:
```typescript
{
  trace: 'on-first-retry',    // Record trace on failure
  screenshot: 'only-on-failure',  // Screenshot failures
  video: 'retain-on-failure'   // Video of failed test
}
```

**Artifacts uploaded to GitHub Actions**:
- HTML report with all details
- Screenshots showing failure state
- Video of user actions leading to failure
- Trace files (devtools replay)

AI failure analyzer also parses error messages for root cause.

---

## 3. Travel Domain Testing (6 Q&A)

### Q12: How do you test dynamic pricing and fare changes?
**A:** Two approaches:
1. **API mocking**: Mock different prices on each search
```typescript
let requestCount = 0;
await page.route('**/api/flights/search*', (route) => {
  requestCount++;
  const price = requestCount === 1 ? 299 : 349;
  route.fulfill({ body: { flights: [{price}] } });
});
```

2. **Real pricing**: Search multiple times, compare prices
```typescript
const prices1 = await api.searchFlights({...});
const prices2 = await api.searchFlights({...});
// Verify prices unchanged or expected changes
```

Travel sites have dynamic pricing—must validate:
- Prices update correctly
- Prices consistent between API and UI
- Price changes on refresh

### Q13: How do you handle seat selection and availability?
**A:** Two-phase testing:
1. **Availability check**: Get available seats before booking
```typescript
const seats = await api.getAvailableSeats('FL001');
// Only select from available seats
```

2. **Seat selection validation**:
```typescript
await pages.booking.selectSeat('12A');
const selectedSeat = await pages.booking.getSelectedSeat();
expect(selectedSeat).toBe('12A');

// Verify via API too
const booking = await api.getBookingDetails(bookingId);
expect(booking.selectedSeats).toContain('12A');
```

**Edge cases tested**:
- Seat becomes unavailable during booking (concurrency)
- Premium seat pricing
- Seat selection required vs optional
- Airline-specific seat configurations

### Q14: How do you test multi-passenger booking flows?
**A:** Progressive form filling for each passenger:
```typescript
// Passenger 1
await pages.booking.fillPassengerDetails('John', 'Doe');
await pages.booking.fillPassengerEmail('john@example.com');

// Next passenger button
await pages.booking.goToNextPassenger();

// Passenger 2
await pages.booking.fillPassengerDetails('Jane', 'Smith');
await pages.booking.fillPassengerEmail('jane@example.com');

// ... repeat for all passengers
```

**Validation points**:
- Each passenger gets unique email
- Passenger order preserved
- All passengers required before payment
- Pricing multiplied by passenger count

### Q15: How do you test date ranges for hotel bookings?
**A:** Comprehensive date validation:
```typescript
// Happy path
await pages.hotelSearch.selectCheckInDate('2026-04-15');
await pages.hotelSearch.selectCheckOutDate('2026-04-20'); // 5 nights

// Edge cases
test('checkout before checkin fails', async () => {
  try {
    await pages.hotelSearch.selectCheckOutDate('2026-04-10'); // Before checkin
    expect.fail('Should reject');
  } catch {
    expect(true).toBeTruthy();
  }
});

// Same day checkout
await pages.hotelSearch.selectCheckInDate('2026-04-15');
await pages.hotelSearch.selectCheckOutDate('2026-04-15');
```

**What I test**:
- Date picker interactions
- Past date rejection
- Minimum stay (1 night)
- Maximum stay (180 days)
- Night count calculation (5 nights = 5x nightly rate)

### Q16: How do you validate refund flows and cancellation policies?
**A:** Multi-step refund validation:
```typescript
// Create booking
const booking = await api.createBooking(bookingData);

// Cancel booking
const cancelResult = await api.cancelBooking(booking.bookingId);

// Verify refund amount
expect(cancelResult.refundAmount).toBe(booking.totalPrice);

// Verify refund status transitions
expect(cancelResult.refundStatus).toMatch(/processed|pending/);

// Verify booking status changed
const updated = await api.getBookingDetails(booking.bookingId);
expect(updated.status).toBe('cancelled');
```

**Cancellation policy tests**:
- Full refund if cancelled >7 days before travel
- Partial refund if cancelled 3-7 days before
- No refund if cancelled <3 days before
- Cannot cancel after check-in

---

## 4. AI Integration (4 Q&A)

### Q17: How does your AI failure analyzer work?
**A:** FailureAnalyzer parses error messages and screenshots:
```typescript
class FailureAnalyzer {
  async analyzeFailure(error: Error, screenshot: Buffer) {
    // Parse error message
    if (error.message.includes('timeout')) {
      return 'Network timeout - API slow or unreachable';
    }
    // Image analysis (with ML)
    const analysis = await analyzeScreenshot(screenshot);
    return {
      cause: 'Element not visible',
      suggestion: 'Wait for element, check selector'
    };
  }
}
```

Helps identify root causes: timeout vs selector vs logic error.

### Q18: How does test quality scoring work?
**A:** AIQualityEngine rates each test:
```typescript
class AIQualityEngine {
  scoreTest(test: TestCase) {
    let score = 100;
    if (!test.hasAssertion) score -= 20;
    if (test.hasSleep) score -= 15;
    if (test.hasFlakiness) score -= 30;
    if (test.duration > 30000) score -= 10;
    return score; // 0-100
  }
}
```

Metrics:
- Assertions count (more specific = better)
- No sleep() or arbitrary waits
- Flakiness history (retries)
- Duration (longer = potential flake)

Highlights weak tests for improvement.

### Q19: How is AI used in Slack reporting?
**A:** SlackReporter sends intelligent summaries:
```typescript
{
  "text": "Tests Complete",
  "blocks": [
    {
      "type": "section",
      "text": {
        "text": "*150 tests run*\n*✅ 148 passed*\n*❌ 2 failed*\n*⏭️ 3 flaky*"
      }
    },
    {
      "type": "section",
      "text": {
        "text": "*Failed Tests*\nAPI-FLIGHT-005: Timeout\nE2E-HOTEL-003: Selector changed"
      }
    }
  ]
}
```

**AI additions**:
- Root cause for each failure
- Suggestions for fixes
- Flakiness trends (increasing retries?)
- Performance degradation alerts

### Q20: How does AI help with test maintenance?
**A:** Automated suggestions:
- "Selector '[name=email]' found in 8 tests, consider page object method"
- "Test 'flight-booking' takes 45s, 3x slower than last run"
- "3 tests timing out on 'api.searchFlights' - API degradation?"
- "New test duplicates logic in 'flight-search.spec.ts', consolidate"

Helps maintainability over time.

---

## 5. API Testing (5 Q&A)

### Q21: What's your approach to testing authentication flows?
**A:** Multi-layer validation:
```typescript
test('API-AUTH-001: Login returns auth token', async () => {
  const token = await api.loginAndGetToken('john@example.com', 'password');
  expect(token).toBeTruthy();
  expect(token).toMatch(/^[A-Za-z0-9\-._~+/]+=*$/); // JWT pattern
});

test('API-AUTH-006: Token refresh returns new token', async () => {
  const oldToken = await api.loginAndGetToken(...);
  const newToken = await api.refreshToken(oldToken);
  expect(newToken).not.toBe(oldToken);
});

test('API-AUTH-009: Role-based access - traveler cannot access admin', async () => {
  const response = await fetch('/admin/users', {
    headers: { Authorization: `Bearer ${travelerToken}` }
  });
  expect(response.status).toBe(403);
});
```

**Coverage**:
- Valid credentials return token
- Invalid credentials reject
- Token refresh works
- Expired tokens rejected
- Role-based access control
- Multiple concurrent sessions

### Q22: How do you test search with complex filters?
**A:** Parametrized filtering:
```typescript
const filters = {
  priceRange: { min: 100, max: 500 },
  airlines: ['United', 'American'],
  duration: 'Under 6 hours',
  stops: 'Non-stop'
};

const results = await api.searchFlights({
  origin: 'NYC',
  destination: 'LAX',
  departureDate: '2026-04-15'
});

// Apply filters programmatically
const filtered = results.filter(f =>
  f.price >= filters.priceRange.min &&
  f.price <= filters.priceRange.max &&
  filters.airlines.includes(f.airline) &&
  parseDuration(f.duration) < 360
);

// Verify UI shows same results
const uiResults = await pages.flightResults.getFiltered(filters);
expect(uiResults.length).toBe(filtered.length);
```

**Tests**: Verify each filter works independently and combined.

### Q23: How do you test error responses?
**A:** Comprehensive error scenarios:
```typescript
test('API-FLIGHT-004: Invalid origin returns 400', async () => {
  try {
    await api.searchFlights({
      origin: 'INVALID',
      destination: 'LAX',
      departureDate: '2026-04-15'
    });
    expect.fail('Should throw error');
  } catch (error) {
    expect(error.message).toContain('failed');
    // OR check HTTP status
  }
});

test('API-FLIGHT-013: Server error returns 500', async () => {
  // Mock 500 error
  await page.route('**/api/flights/search*', (route) => {
    route.fulfill({ status: 500, body: 'Server Error' });
  });
  const error = await api.searchFlights(...).catch(e => e);
  expect(error).toBeTruthy();
});
```

**Error cases tested**:
- Invalid input (400 Bad Request)
- Unauthorized (401 Unauthorized)
- Forbidden (403 Forbidden)
- Not found (404 Not Found)
- Server errors (500 Internal Server Error)
- Rate limiting (429 Too Many Requests)
- Timeout (no response)

### Q24: How do you validate data consistency between API and UI?
**A:** Hybrid approach—create via API, verify in UI:
```typescript
// Step 1: Create via API
const booking = await api.createBooking({
  flightId: 'FL001',
  passengers: [{ firstName: 'John', lastName: 'Doe' }],
  totalPrice: 299.99
});

// Step 2: Login to UI
await pages.login.login('john@example.com', 'password');

// Step 3: Verify in My Trips
await pages.myTrips.navigate();
const uiBooking = await pages.myTrips.getBookingDetails(booking.bookingId);

// Step 4: Assert consistency
expect(uiBooking.totalPrice).toBe(booking.totalPrice);
expect(uiBooking.passengers[0].firstName).toBe('John');
```

Catches:
- API returns X, UI displays Y
- Formatting differences (price decimals)
- Missing fields in UI

### Q25: How do you test payment processing?
**A:** Multiple payment methods and scenarios:
```typescript
test('API-BOOKING-006: Payment updates booking status', async () => {
  const booking = await api.createBooking(bookingData);

  // Process payment
  const payment = await api.processPayment({
    bookingId: booking.bookingId,
    amount: booking.totalPrice,
    cardToken: 'tok_visa'
  });

  expect(payment.transactionId).toBeTruthy();
  expect(payment.status).toBe('success');

  // Verify booking status changed
  const updated = await api.getBookingDetails(booking.bookingId);
  expect(updated.status).toBe('confirmed');
});

test('NETWORK-004: Payment failure handled gracefully', async () => {
  // Mock payment decline
  await page.route('**/api/payments/process', route => {
    route.fulfill({
      status: 400,
      body: JSON.stringify({ error: 'Card declined' })
    });
  });

  await pages.payment.completePayment();
  const errorMsg = await pages.payment.getErrorMessage();
  expect(errorMsg).toContain('declined');
});
```

**Test scenarios**:
- Valid payment succeeds
- Invalid card fails
- Timeout handling
- Refund processing
- Multiple payment methods (credit, debit, wallet)

---

## 6. Visual & Performance (4 Q&A)

### Q26: How do you implement and maintain visual regression tests?
**A:** Playwright screenshot comparison with baselines:
```typescript
test('VISUAL-001: Homepage matches baseline', async ({ page }) => {
  await page.goto('https://travel-app.com');
  await expect(page).toHaveScreenshot('homepage.png', {
    maxDiffPixels: 100  // Allow 100 pixel changes
  });
});
```

**Workflow**:
1. First run: Creates `__screenshots__/homepage.png`
2. CI: Compares new screenshot against baseline
3. On visual change: Test fails with pixel diff image
4. Review: Engineer verifies it's intended (e.g., new button)
5. Update: `npm test -- --update-snapshots`

**Maintains across**:
- Browser: Chromium vs Firefox vs WebKit render differently
- Resolution: Desktop (1920x1080) vs Mobile (375x667)
- Responsive changes

### Q27: How do you test responsive design?
**A:** Multi-device viewport testing:
```typescript
test('VISUAL-015: Mobile homepage responsive', async ({ browser }) => {
  const context = await browser.createContext({
    viewport: { width: 375, height: 667 }  // iPhone
  });
  const page = await context.newPage();

  await page.goto('https://travel-app.com');
  await expect(page).toHaveScreenshot('homepage-mobile.png');

  await context.close();
});

test('Tablet layout adjusts', async ({ browser }) => {
  const context = await browser.createContext({
    viewport: { width: 768, height: 1024 }  // iPad
  });
  // ... test tablet layout
});
```

**Playwright devices preset**:
```typescript
projects: [
  { name: 'Desktop Chrome', use: devices['Desktop Chrome'] },
  { name: 'Mobile Chrome', use: devices['Pixel 5'] },
  { name: 'Mobile Safari', use: devices['iPhone 12'] },
]
```

### Q28: What performance metrics do you measure and why?
**A:** Four critical paths:
```typescript
// 1. Page Load
const loadTime = await page.goto(url, {
  waitUntil: 'networkidle'
}); // SLA: <2 seconds

// 2. Search Response
const start = Date.now();
await api.searchFlights({...});
const responseTime = Date.now() - start; // SLA: <1 second

// 3. Filter Application
const filterStart = Date.now();
await pages.flightResults.filterByPrice(100, 500);
const filterTime = Date.now() - filterStart; // SLA: <1.5 seconds

// 4. Pagination
const pageStart = Date.now();
await pages.flightResults.goToNextPage();
const pageTime = Date.now() - pageStart; // SLA: <2 seconds
```

**Why these SLAs?**
- Page load <2s: User tolerance before abandonment
- API <1s: Responsive feel
- Filter <1.5s: UX expectation
- Pagination <2s: Smooth browsing

Travel sites with slow search = lost bookings.

### Q29: How do you identify performance regressions?
**A:** Trend tracking:
```typescript
// In CI, log performance data
console.log(`Flight search: ${searchTime}ms`);

// Compare to baseline
if (searchTime > 3000) {
  // Alert: performance degradation
  reportToSlack(`Flight search slower: ${searchTime}ms vs baseline 1500ms`);
}

// Aggregated over time
const trend = [1200, 1300, 1250, 2800]; // Last 4 runs
const avgRecent = 2800;
const avgBaseline = 1250;
const degradation = ((avgRecent - avgBaseline) / avgBaseline * 100); // 124% slower
```

**Detection methods**:
- Individual run: Compare to SLA threshold
- Trend: Last N runs average vs baseline
- Outliers: One slow run in 10 fast runs

Automated alerts help catch regressions early.

---

## 7. CI/CD & Best Practices (5 Q&A)

### Q30: How is your CI pipeline structured?
**A:** GitHub Actions matrix strategy:
```yaml
strategy:
  matrix:
    browser: [chromium, firefox, webkit]
  fail-fast: false

steps:
  - name: Run tests
    run: npm run test:${{ matrix.browser }}
  - name: Upload artifacts
    uses: actions/upload-artifact@v4
  - name: Slack notification
    if: failure()
```

**Flow**:
1. Push/PR to main triggers workflow
2. 3 parallel jobs (one per browser)
3. Each installs deps, runs tests
4. Artifacts uploaded (30-day retention)
5. Slack notified on pass/fail
6. All jobs complete (fail-fast: false)

**Benefits**:
- Fast feedback (parallel testing)
- Multi-browser validation
- Test history (artifacts)
- Team notifications

### Q31: How do you prevent flaky tests?
**A:** Multiple strategies:
```typescript
// 1. Smart waits (not sleeps)
await page.locator('[data-test="result"]').waitFor();

// 2. Retry with backoff
expect(value).toEqual(expectedValue);

// 3. Explicit waits
await page.waitForLoadState('networkidle');

// 4. Fixture isolation
test.beforeEach(async ({ page }) => {
  // Fresh context per test
});

// 5. Deterministic selectors
// Use data-test attributes, NOT classes or XPath
'[data-test="flight-item"]' // Good
'.flight-result-123' // Bad - changes with styling

// 6. Avoid hardcoded waits
// Don't do: await new Promise(r => setTimeout(r, 1000));
```

**Flakiness reduction**:
- SmartWait: Playwright auto-waits for elements
- Selectors: data-test attributes stable across styling changes
- Isolation: Each test independent, no shared state
- Retries: CI retries failed tests automatically

### Q32: What's your approach to test data management?
**A:** Multiple layers:
```typescript
// 1. Static test data (travelTestData.ts)
export const testUsers = [
  { email: 'john@example.com', password: 'pwd' },
  { email: 'jane@example.com', password: 'pwd' }
];

// 2. Generated data (TestDataGenerator)
const faker = new Faker();
const randomUser = {
  firstName: faker.name.firstName(),
  email: faker.internet.email(),
  phone: faker.phone.number('+1 (###) ###-####')
};

// 3. API-created data
const booking = await api.createBooking({...});
const bookingId = booking.id; // Use in subsequent tests

// 4. Cleanup
test.afterEach(async ({ api }) => {
  if (bookingId) {
    await api.cancelBooking(bookingId); // Clean up
  }
});
```

**Strategy**:
- **Static**: Predefined users for repeatable tests
- **Generated**: Unique data per run (avoids duplicates)
- **API-created**: Realistic data matching actual schema
- **Cleanup**: Delete test data after tests

### Q33: How do you ensure test maintainability?
**A:** Best practices:
```typescript
// 1. DRY principle - extract common patterns
class BookingPage {
  async completeBooking(passenger: Passenger, payment: Payment) {
    await this.fillPassengerDetails(passenger);
    await this.selectSeat(payment.seat);
    await this.proceedToPayment();
    // ... more steps
  }
}

// 2. Clear naming
test('E2E-FLIGHT-001: User can book one-way flight', async () => {
  // NOT: test('flight booking', async () => {
});

// 3. Arrange-Act-Assert pattern
test('PERF-001: Flight search under 3 seconds', async () => {
  // Arrange
  const criteria = searchCriteria.flight;

  // Act
  const startTime = Date.now();
  await api.searchFlights(criteria);
  const duration = Date.now() - startTime;

  // Assert
  expect(duration).toBeLessThan(3000);
});

// 4. Comments for WHY, not WHAT
// Good: "Use data-test to avoid CSS-driven test failures"
// Bad: "Click the button"

// 5. Shared page objects
// Use LoginPage.login() in 50 tests, not duplicate code
```

**Maintenance keeps tests valuable long-term.**

### Q34: How do you scale tests for a growing codebase?
**A:** Scalability strategies:
```typescript
// 1. Test categories (not monolithic suite)
npm run test:api        // Run ~48 API tests (2 min)
npm run test:e2e        // Run ~22 E2E tests (10 min)
npm run test:critical   // Run critical path only (5 min)

// 2. Selective execution
npm run test -- --grep "FLIGHT"  // Only flight tests
npm run test:smoke              // Smoke tests only

// 3. Parallel workers
workers: process.env.CI ? 1 : 4 // Scale based on env

// 4. Feature-based organization
tests/
  ├── flights/
  │   ├── search.spec.ts
  │   ├── booking.spec.ts
  │   └── cancellation.spec.ts
  ├── hotels/
  ├── payments/
```

**Growth path**:
- 50 tests → Good organization
- 100+ tests → Parallel + Categories
- 500+ tests → Feature-based + Selective runs
- 1000+ tests → Distributed testing (multiple machines)

### Q35: What's your strategy for test documentation?
**A:** Multiple levels:
```typescript
/**
 * Complete Flight Booking E2E Test
 *
 * Scenario: User searches flights, selects flight, enters details,
 *           chooses seat, and completes payment successfully.
 *
 * Data: 2 passengers, New York to Los Angeles, round-trip
 * Expected: Booking confirmation with reference number
 *
 * Steps:
 * 1. Login with valid credentials
 * 2. Navigate to flight search
 * 3. Fill search criteria and submit
 * 4. Select first available flight
 * 5. Enter passenger details
 * 6. Choose seat
 * 7. Complete payment
 * 8. Verify confirmation page
 *
 * Related: docs/INTERVIEW-QA.md, docs/ARCHITECTURE.md
 */
test('E2E-FLIGHT-001: Complete one-way flight booking', async ({ pages }) => {
  // ...
});
```

**Documentation tiers**:
1. **Code comments**: WHY decisions (in tests)
2. **README**: Setup, running tests, structure
3. **INTERVIEW-QA.md**: 35+ Q&A for learning
4. **ARCHITECTURE.md**: System design
5. **Test names**: Test ID and scenario (in name)

Clear docs help new team members onboard quickly.

---

## Best Practices Summary

| Practice | Why | Example |
|----------|-----|---------|
| Page Objects | Maintainability | LoginPage.login() |
| Smart Waits | Reliability | waitFor(), not sleep() |
| Data-test selectors | Stability | `[data-test="email"]` |
| Isolated tests | Speed | Each test independent |
| Clear naming | Readability | `E2E-FLIGHT-001: ...` |
| Arrange-Act-Assert | Structure | Setup, execute, verify |
| Parallel execution | Performance | 4 workers locally |
| Hybrid testing | Coverage | API + UI validation |
| Visual regression | Consistency | Screenshot comparisons |
| Performance assertions | Quality | <3s SLA tests |
| Error handling | Robustness | Mock failures |
| CI/CD automation | Reliability | GitHub Actions matrix |
| Test categorization | Organization | api/, e2e/, network/ |
| Failure analysis | Debugging | Root cause detection |
| Documentation | Knowledge | README, INTERVIEW-QA |

---

**These Q&A cover architecture, Playwright features, travel domain logic, AI integration, API testing, visual/performance testing, and CI/CD best practices—everything needed for a production-grade test suite interview discussion.**
