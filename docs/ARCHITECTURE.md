# System Architecture - Travel Booking Test Suite

**Comprehensive design documentation for the Playwright test automation framework**

---

## Design Principles

### 1. Separation of Concerns
Each layer has a single responsibility:
- **Test layer**: Define what to test (scenarios, assertions)
- **Page layer**: How to interact with pages (selectors, methods)
- **Utility layer**: Reusable logic (API calls, data generation, reporting)
- **Configuration layer**: Environment setup (browsers, timeouts, reporters)

Tests don't know selectors. Pages don't know API endpoints. Utilities don't depend on test specifics.

### 2. Maintainability Through Abstraction
Abstract common patterns into reusable components:
- **BasePage**: Common methods all pages need (navigate, click, fillText, wait)
- **APIUtils**: Single client for all API interactions
- **Fixtures**: Inject dependencies into tests (pages, API, utilities)

One change fixes multiple tests.

### 3. Reliability Through Determinism
Tests succeed/fail predictably:
- **Smart waits**: Playwright waits for elements, not arbitrary sleeps
- **Data-test selectors**: Use `data-test` attributes, immune to CSS changes
- **Isolated tests**: No shared state, tests can run in any order
- **Fixture cleanup**: Each test gets fresh context

No flaky tests due to timing or environmental factors.

---

## Data Flow Diagram

```
┌────────────────────────────────────────────────────────────────────┐
│                     TEST EXECUTION LAYER                          │
│  api/ | ui/ | e2e/ | hybrid/ | network/ | visual/ | performance/ │
└────────────────────┬───────────────────────────────────────────────┘
                     │
       ┌─────────────▼──────────────┐
       │ FIXTURE INJECTION LAYER    │
       │ (fixtures/index.ts)        │
       │ - pages (11 PO classes)   │
       │ - api (APIUtils)          │
       │ - testData (generator)    │
       │ - reporter (Slack)        │
       │ - analyzer (AI)           │
       └──────────┬────────────────┘
                  │
    ┌─────────────┴──────────────────┐
    │                                │
┌───▼──────────────────┐   ┌────────▼──────────┐
│  PAGE OBJECT LAYER   │   │  UTILITY LAYER   │
│  (pages/)            │   │  (utils/)        │
│                      │   │                  │
│ - BasePage           │   │ APIUtils         │
│ - LoginPage          │   │ TestDataGenerator│
│ - HomePage           │   │ SlackReporter    │
│ - FlightSearchPage   │   │ FailureAnalyzer  │
│ - FlightResultsPage  │   │ AIQualityEngine  │
│ - HotelSearchPage    │   │                  │
│ - HotelResultsPage   │   │ TestData         │
│ - BookingPage        │   │ (travelTestData) │
│ - PaymentPage        │   │                  │
│ - MyTripsPage        │   │                  │
│ - AdminPage          │   │                  │
└───┬──────────────────┘   └────────┬─────────┘
    │                                │
    └────────────────┬───────────────┘
                     │
       ┌─────────────▼──────────────────┐
       │  PLAYWRIGHT CORE LAYER         │
       │                                │
       │ Page | Context | Browser      │
       │ Locator | Expect | Route      │
       └──────────┬───────────────────┘
                  │
    ┌─────────────┴──────────────────┐
    │                                │
┌───▼──────────────────┐   ┌────────▼──────────┐
│  BROWSER LAYER       │   │  API SERVER       │
│                      │   │                   │
│ Chromium             │   │ /auth/login       │
│ Firefox              │   │ /flights/search   │
│ WebKit               │   │ /hotels/search    │
│ Mobile Chrome        │   │ /bookings         │
└──────────────────────┘   │ /payments         │
                           └───────────────────┘
```

---

## Layer Descriptions

### 1. Test Execution Layer
**Responsibility**: Define test scenarios and assertions

```typescript
// tests/e2e/flight-booking.e2e.spec.ts
test('E2E-FLIGHT-001: Complete one-way flight booking', async ({ pages, api }) => {
  // Arrange: Setup
  await pages.login.login('john@example.com', 'password');

  // Act: Execute user journey
  await pages.flightSearch.selectOrigin('NYC');
  await pages.flightSearch.selectDestination('LAX');
  await pages.flightSearch.search();
  await pages.flightResults.selectFirstFlight();

  // Assert: Validate outcome
  const confirmation = await pages.booking.getBookingReference();
  expect(confirmation).toMatch(/^[A-Z0-9]{6,}$/);
});
```

**Characteristics**:
- Business logic focused (what to test, not how)
- Uses page objects (`pages.flightSearch.selectOrigin()`)
- Uses API utilities (`api.createBooking()`)
- Assertions validate outcomes

---

### 2. Fixture Injection Layer
**Responsibility**: Provide dependencies to tests

```typescript
// fixtures/index.ts
export const test = base.extend<TestFixtures>({
  pages: async ({ page }, use) => {
    const pages = {
      home: new HomePage(page),
      login: new LoginPage(page),
      flightSearch: new FlightSearchPage(page),
      // ... 8 more page objects
    };
    await use(pages); // Inject into test
  },

  api: async ({}, use) => {
    const api = new APIUtils();
    await use(api); // Inject into test
  }
});
```

**Characteristics**:
- Each test automatically receives `pages`, `api`, `testData`, `reporter`, `analyzer`
- Instances created fresh per test (isolation)
- No boilerplate in individual tests

---

### 3. Page Object Layer
**Responsibility**: Encapsulate page interactions

```typescript
// pages/FlightSearchPage.ts
export class FlightSearchPage extends BasePage {
  private readonly originInput = 'input[data-test="origin"]';
  private readonly destinationInput = 'input[data-test="destination"]';
  private readonly departureDate = 'input[data-test="departure-date"]';
  private readonly searchBtn = 'button[data-test="search-btn"]';

  async selectOrigin(origin: string): Promise<void> {
    await this.fillText(this.originInput, origin);
  }

  async selectDestination(destination: string): Promise<void> {
    await this.fillText(this.destinationInput, destination);
  }

  async search(): Promise<void> {
    await this.click(this.searchBtn);
    await this.waitForPageLoad();
  }
}
```

**Characteristics**:
- Encapsulates selectors (not exposed to tests)
- Methods use domain language (selectOrigin, not fillInput)
- Reuses BasePage methods (click, fillText, waitForPageLoad)
- One class per page/feature

---

### 4. Utility Layer
**Responsibility**: Reusable cross-cutting logic

#### APIUtils
```typescript
class APIUtils {
  async loginAndGetToken(email: string, password: string): Promise<string> {
    // Handle authentication
  }

  async searchFlights(params: SearchParams): Promise<Flight[]> {
    // GET /flights/search with params
  }

  async createBooking(data: BookingData): Promise<Booking> {
    // POST /bookings
  }
}
```

#### TestDataGenerator
```typescript
class TestDataGenerator {
  static generateFakeUser() {
    return {
      firstName: faker.name.firstName(),
      email: faker.internet.email(),
      phone: faker.phone.number('+1 (###) ###-####')
    };
  }
}
```

#### SlackReporter
```typescript
class SlackReporter {
  async reportResults(summary: TestSummary): Promise<void> {
    // Send formatted message to Slack webhook
    // Includes: pass count, fail count, failed test names
  }
}
```

#### FailureAnalyzer
```typescript
class FailureAnalyzer {
  async analyzeFailure(error: Error, screenshot: Buffer): Promise<Analysis> {
    // Parse error message
    // Analyze screenshot
    // Suggest root cause
    return {
      cause: 'Element not visible',
      suggestion: 'Check if element loads after navigation'
    };
  }
}
```

---

### 5. Playwright Core Layer
**Responsibility**: Browser automation

Tests use Playwright's:
- `page.goto()` - Navigate
- `page.locator()` - Find elements
- `await page.locator(selector).click()` - Interact
- `page.route()` - Mock network requests
- `page.screenshot()` - Capture visuals
- `expect(locator).toBeVisible()` - Assert

---

### 6. Browser & Server Layer
**Responsibility**: Execute tests

**Browsers**:
- Chromium (V8 engine, Chrome compatibility)
- Firefox (SpiderMonkey engine, Firefox compatibility)
- WebKit (JavaScriptCore engine, Safari compatibility)
- Mobile Chrome (Pixel device emulation)

**Servers**:
- Travel app: `https://demo-travel.example.com`
- API: `https://api.demo-travel.example.com`

---

## Isolation Strategy

### Test Isolation
Each test has:
- Fresh browser context (no shared cookies/storage)
- Fresh page instance
- Independent API authentication
- Unique test data (if using Faker)

```typescript
test.beforeEach(async ({ page }) => {
  // Fresh page per test
  const homePage = new HomePage(page);
  await homePage.navigate();
});

// Each test runs in isolation
test('Test 1', async ({ pages }) => { /* ... */ });
test('Test 2', async ({ pages }) => { /* ... */ }); // Different page instance
```

### Data Isolation
- Static data in `travelTestData.ts` (shared read-only)
- Generated data unique per test (using Faker)
- API-created data cleaned up in `test.afterEach()`

### No Shared State
- Tests don't depend on execution order
- Tests can run in parallel
- Failure in one test doesn't affect others

---

## Naming Conventions

### Test Files
```
[category]/[feature].[type].spec.ts

examples:
  api/auth.api.spec.ts
  e2e/flight-booking.e2e.spec.ts
  tests/visual/homepage.visual.spec.ts
  tests/performance/search-performance.spec.ts
```

### Test Names
```
[CATEGORY-TEST-NUMBER]: [User Action] [Expected Result]

examples:
  API-AUTH-001: Login with valid credentials returns auth token
  E2E-FLIGHT-001: Complete one-way flight booking
  HYBRID-001: Create flight booking via API, verify in UI
  NETWORK-001: Mock flight search results
  VISUAL-001: Homepage screenshot matches baseline
  PERF-001: Flight search responds within 3 seconds
```

### Selectors
```
[data-test="identifier"]

examples:
  [data-test="email-input"]
  [data-test="search-button"]
  [data-test="flight-result-item"]
  [data-test="payment-form"]
```

Never use:
- `#id` (can change)
- `.class-name` (affected by CSS changes)
- XPath (brittle)

---

## Test Category Purposes

| Category | Purpose | Count | Duration | Tools |
|----------|---------|-------|----------|-------|
| API | Validate backend logic | 48 | ~30s | APIUtils, fetch |
| UI | Validate user interactions | 5 suites | ~60s | Page objects |
| E2E | Complete user journeys | 22 | ~300s | Pages + API |
| Hybrid | API + UI consistency | 8 | ~120s | Pages + API |
| Network | Error handling | 12 | ~150s | page.route() |
| Visual | UI consistency | 15 | ~180s | screenshot |
| Performance | Load time SLAs | 12 | ~120s | Date.now() |

---

## Configuration Flow

```
playwright.config.ts
  ├── testDir: './tests'
  ├── timeout: 30000
  ├── expect.timeout: 5000
  ├── retries: 2 (CI)
  ├── workers: 4 (local) / 1 (CI)
  ├── reporters: [html, json, junit, list]
  ├── globalSetup: global-setup.ts
  └── projects: [chromium, firefox, webkit, mobile]
        │
        └─► Each project runs all tests
              (100+ tests × 4 projects = 400+ runs per CI)
```

**Environment variables**:
```
BASE_URL             → https://demo-travel.example.com
API_BASE_URL         → https://api.demo-travel.example.com
ADMIN_EMAIL          → admin@example.com (from secrets)
ADMIN_PASSWORD       → password (from secrets)
SLACK_WEBHOOK        → https://hooks.slack.com/... (from secrets)
```

---

## Test Execution Flow

```
1. GitHub Push/PR
   └─► GitHub Actions triggered

2. Setup
   └─► checkout code
   └─► setup Node 18
   └─► npm ci (clean install)
   └─► npx playwright install --with-deps

3. Parallel Matrix (3 browsers)
   ├─► Chromium job
   │   └─► npm run test:api
   │   └─► npm run test:ui -- --project=chromium
   │   └─► npm run test:e2e -- --project=chromium
   │   └─► ... (all 7 categories)
   │
   ├─► Firefox job
   │   └─► Same tests with Firefox
   │
   └─► WebKit job
       └─► Same tests with WebKit

4. Results Aggregation
   ├─► Upload artifacts (reports, screenshots, videos)
   ├─► Publish test results to GitHub
   └─► Send Slack notification

5. Summary
   └─► All browsers passed → ✅
   └─► Any browser failed → ❌ + notification
```

---

## Extension Points

How to add new features:

### Add New Page Object
```typescript
// pages/SearchSettingsPage.ts
export class SearchSettingsPage extends BasePage {
  async navigate(): Promise<void> {
    await this.navigateTo('/settings');
  }
  // ... page-specific methods
}

// Add to fixtures/index.ts
pages: {
  // ... existing pages
  searchSettings: new SearchSettingsPage(page)
}
```

### Add New Test Category
```
tests/accessibility/
  ├── homepage.a11y.spec.ts
  ├── forms.a11y.spec.ts
  └── navigation.a11y.spec.ts

// Update package.json
"test:a11y": "playwright test tests/accessibility/"
```

### Add New Utility
```typescript
// utils/AccessibilityValidator.ts
export class AccessibilityValidator {
  async checkContrast(page: Page): Promise<Violation[]> {
    // Check color contrast ratios
  }
}

// Add to fixtures/index.ts
validator: async ({}, use) => {
  await use(new AccessibilityValidator());
}
```

---

## Performance Considerations

### Test Speed
- API tests: 1-5 seconds (no browser overhead)
- UI tests: 10-45 seconds (browser interaction)
- Parallel workers: 4 local / 1 CI (avoid resource contention)
- Fail fast: `--bail` flag stops on first failure

### Memory Usage
- Each worker spawns browser instance (~200MB)
- 4 workers = ~800MB + Node runtime
- CI: 1 worker to avoid OOM in Docker

### Network
- Mock responses for speed and reliability
- Real API calls only for integration tests
- Parallel tests may hit rate limits (use backoff)

---

## Monitoring & Observability

### Test Reporting
- **HTML report**: `playwright show-report`
- **JSON report**: `test-results/results.json`
- **JUnit report**: `test-results/results.xml` (CI integration)
- **Console output**: `[PASS/FAIL]` with timing

### Logging
- Pino structured logging
- Screenshots on failure
- Video recording on failure
- Trace files (browser dev tools replay)

### Alerting
- Slack notifications (pass/fail)
- GitHub Actions status checks
- Performance degradation alerts

---

## Security Considerations

### Secrets Management
- Store in GitHub Secrets, not code
- Use environment variables
- `.env.example` shows structure, no values
- Secrets never logged to console

### Test Data
- Predefined test users for auth
- No PII in version control
- API-created test data cleaned up
- Mock payment cards (Stripe test tokens)

### Browser Security
- Headless mode in CI
- No `--disable-web-security` flags
- Same origin restrictions respected

---

**This architecture enables rapid test development, reliable execution, and easy maintenance as the codebase grows.**
