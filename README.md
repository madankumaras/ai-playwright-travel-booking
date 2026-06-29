# ✈️ qa-ai-playwright-travel-booking-test

## Production-Grade Playwright TypeScript Test Automation

**AI-powered comprehensive test suite for travel booking platforms**
Flight search, hotel booking, payment flows, API validation with intelligent failure analysis

<div align="center">

[![Playwright](https://img.shields.io/badge/playwright-v1.48.0-green)](https://playwright.dev)
[![TypeScript](https://img.shields.io/badge/typescript-v5.6.0-blue)](https://www.typescriptlang.org)
[![Node](https://img.shields.io/badge/node-v18+-brightgreen)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-ISC-blue)](LICENSE)

**100+ Test Cases | 11 Page Objects | 7 Test Categories | Multi-Browser CI**

</div>

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    TEST EXECUTION LAYER                         │
│  API Tests | UI Tests | E2E Tests | Hybrid | Network | Visual   │
└────────────┬────────────────────────────────────────────────────┘
             │
┌────────────▼────────────────────────────────────────────────────┐
│                  PAGE OBJECT LAYER (11 Pages)                   │
│  BasePage | LoginPage | HomePage | FlightSearchPage | ... etc   │
└────────────┬────────────────────────────────────────────────────┘
             │
┌────────────▼────────────────────────────────────────────────────┐
│                    UTILITY LAYER                                │
│  APIUtils | TestDataGenerator | SlackReporter | AIQualityEngine │
└────────────┬────────────────────────────────────────────────────┘
             │
┌────────────▼────────────────────────────────────────────────────┐
│               PLAYWRIGHT CORE LAYER                             │
│         Chromium | Firefox | WebKit + Mobile Support            │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

| Feature | Details |
|---------|---------|
| **Multi-Browser** | Chromium, Firefox, WebKit, Mobile Chrome testing |
| **Test Categories** | API, UI, E2E, Hybrid, Network Mocking, Visual, Performance |
| **Page Objects** | 11 reusable page classes for consistent selectors |
| **API Testing** | Complete REST API validation (50+ tests) |
| **Flight Booking** | One-way, round-trip, multi-passenger flows |
| **Hotel Booking** | Room selection, amenities filtering, date management |
| **Vacation Packages** | Combined flight + hotel bundle bookings |
| **Payment Testing** | Card validation, refunds, error handling |
| **Network Mocking** | Simulated failures, timeouts, rate limiting |
| **Visual Testing** | Screenshot comparisons for UI consistency |
| **Performance** | Load time assertions & response time validation |
| **AI-Powered Reporting** | Intelligent failure analysis & Slack notifications |
| **CI/CD Integration** | GitHub Actions with matrix testing |

---

## 📁 Project Structure

```
.
├── .github/workflows/
│   └── ci.yml                          # GitHub Actions CI/CD configuration
├── pages/                              # Page Object Models (11 files)
│   ├── BasePage.ts                     # Base class with common methods
│   ├── LoginPage.ts                    # Authentication & login flows
│   ├── HomePage.ts                     # Homepage & navigation
│   ├── FlightSearchPage.ts             # Flight search form & filters
│   ├── FlightResultsPage.ts            # Flight search results display
│   ├── HotelSearchPage.ts              # Hotel search form & criteria
│   ├── HotelResultsPage.ts             # Hotel results with amenities
│   ├── BookingPage.ts                  # Booking summary & confirmation
│   ├── PaymentPage.ts                  # Payment form & card processing
│   ├── MyTripsPage.ts                  # User bookings & itineraries
│   └── AdminPage.ts                    # Admin dashboard features
├── tests/
│   ├── api/                            # REST API Tests (48 tests)
│   │   ├── auth.api.spec.ts            # Login, tokens, auth (15 tests)
│   │   ├── flights.api.spec.ts         # Flight operations (15 tests)
│   │   ├── hotels.api.spec.ts          # Hotel operations (16 tests)
│   │   └── bookings.api.spec.ts        # Booking management (15 tests)
│   ├── ui/                             # UI Tests (existing)
│   │   ├── login.ui.spec.ts
│   │   ├── flight-search.ui.spec.ts
│   │   ├── hotel-search.ui.spec.ts
│   │   ├── booking.ui.spec.ts
│   │   └── payment.ui.spec.ts
│   ├── e2e/                            # End-to-End Tests (22 tests)
│   │   ├── flight-booking.e2e.spec.ts  # Complete flight bookings (8 tests)
│   │   ├── hotel-booking.e2e.spec.ts   # Complete hotel bookings (8 tests)
│   │   └── complete-vacation.e2e.spec.ts # Package bookings (6 tests)
│   ├── hybrid/                         # Hybrid API + UI Tests (8 tests)
│   │   └── booking-verification.hybrid.spec.ts
│   ├── network/                        # Network Mocking Tests (12 tests)
│   │   └── api-mocking.network.spec.ts
│   ├── visual/                         # Visual Regression Tests (15 tests)
│   │   └── homepage.visual.spec.ts
│   └── performance/                    # Performance Tests (12 tests)
│       └── search-performance.spec.ts
├── utils/                              # Utility Classes (existing)
│   ├── APIUtils.ts                     # REST API client with auth
│   ├── TestDataGenerator.ts            # Faker-based data generation
│   ├── SlackReporter.ts                # Slack notification reporter
│   ├── FailureAnalyzer.ts              # AI-powered failure analysis
│   └── AIQualityEngine.ts              # AI quality & test scoring
├── fixtures/
│   └── index.ts                        # Custom test fixtures
├── data/
│   └── travelTestData.ts               # Shared test data & users
├── docs/
│   ├── INTERVIEW-QA.md                 # 35+ Interview Q&A
│   ├── HOW-TO-EXPLAIN.md               # Interview explanations
│   └── ARCHITECTURE.md                 # System design deep-dive
├── playwright.config.ts                # Test configuration
├── tsconfig.json                       # TypeScript configuration
├── package.json                        # Dependencies & scripts
├── .env.example                        # Environment variables template
├── LICENSE                             # ISC License
└── README.md                           # This file
```

---

## 📊 Coverage Summary

### API Tests (48 total)
| Endpoint | Count | Coverage |
|----------|-------|----------|
| `POST /auth/login` | 15 | Login, tokens, invalid credentials, rate limiting |
| `GET /flights/search` | 15 | Search, filtering, availability, pricing |
| `GET /hotels/search` | 16 | Search, filters, amenities, availability |
| `GET /bookings/*` | 15 | Create, retrieve, modify, cancel, refund |

### UI Tests (5 existing suites)
| Test Suite | Tests | Coverage |
|-----------|-------|----------|
| Login | ~12 | Credentials, validation, remember me |
| Flight Search | ~12 | Form submission, date selection |
| Hotel Search | ~12 | Criteria input, room selection |
| Booking | ~12 | Passenger details, confirmation |
| Payment | ~12 | Card validation, payment flow |

### E2E Tests (22 total)
| Flow | Tests | Details |
|------|-------|---------|
| Flight Booking | 8 | One-way, round-trip, multi-passenger, classes, promos |
| Hotel Booking | 8 | Single/multi-room, filters, modifications |
| Vacation Package | 6 | Combined bookings, modifications, cancellations |

### Hybrid Tests (8 total)
- Create via API → Verify in UI → Modify via UI → Verify via API
- Cross-layer validation for flights, hotels, combined packages

### Network Tests (12 total)
- Mock flight results, hotel availability, payment responses
- Simulate timeouts, failures, rate limiting, price changes

### Visual Tests (15 total)
- Homepage, search forms, results pages, filters, payment
- Login form, footer, mobile views

### Performance Tests (12 total)
- Search response <3s, hotel search <3s, homepage <2s
- API responses <1s, pagination <2s, filters <1.5s

**Total: 100+ Tests | 7 Categories | Multi-Browser | Full Coverage**

---

## 🚀 Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/qa-ai-playwright-travel-booking-test.git
cd qa-ai-playwright-travel-booking-test
```

### 2. Install Node.js (v18+)
```bash
node --version  # Verify v18 or higher
```

### 3. Install dependencies
```bash
npm install
```

### 4. Install Playwright browsers
```bash
npx playwright install --with-deps
```

### 5. Configure environment
```bash
cp .env.example .env
# Edit .env with your test environment variables:
# BASE_URL=https://your-travel-app.example.com
# API_BASE_URL=https://api.your-travel-app.example.com
# ADMIN_EMAIL=admin@example.com
# ADMIN_PASSWORD=your_password
# SLACK_WEBHOOK=https://hooks.slack.com/services/YOUR/WEBHOOK
```

---

## 🧪 Running Tests

### Run all tests
```bash
npm test
```

### Run tests by category
```bash
npm run test:api          # API tests only
npm run test:ui           # UI tests only
npm run test:e2e          # E2E tests only
npm run test:hybrid       # Hybrid tests only
npm run test:network      # Network mocking tests
npm run test:visual       # Visual regression tests
npm run test:performance  # Performance tests
```

### Run tests by browser
```bash
npm run test:chromium     # Chromium only
npm run test:firefox      # Firefox only
npm run test:webkit       # WebKit only
npm run test:mobile       # Mobile Chrome only
```

### Advanced options
```bash
npm run test:headed       # Run with visible browser
npm run test:debug        # Debug mode with inspector
npm run test:ci           # CI mode (headless, parallel)
```

### View test results
```bash
npm run report            # Open HTML report
```

---

## ⚙️ Configuration

### playwright.config.ts
```typescript
{
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4,
  timeout: 30000,
  expect: { timeout: 5000 }
}
```

| Setting | Value | Purpose |
|---------|-------|---------|
| `testDir` | `./tests` | Where test files are located |
| `fullyParallel` | `true` | Run tests in parallel for speed |
| `retries` | `0-2` | Retry failed tests in CI |
| `workers` | `1-4` | Number of parallel workers |
| `timeout` | 30s | Individual test timeout |
| `expect.timeout` | 5s | Assertion timeout |

### Environment Variables
```
BASE_URL                     # Application URL
API_BASE_URL                 # API endpoint
ADMIN_EMAIL                  # Admin credentials
ADMIN_PASSWORD               # Admin password
SLACK_WEBHOOK                # Slack notification URL
```

---

## 🛠️ Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| **Playwright** | 1.48.0 | Browser automation framework |
| **TypeScript** | 5.6.0 | Type-safe test code |
| **Node.js** | 18+ | Runtime environment |
| **Faker.js** | 9.0.0 | Test data generation |
| **Pino** | 9.0.0 | Structured logging |
| **ESLint** | 9.0.0 | Code quality |
| **Prettier** | 3.0.0 | Code formatting |

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow
```
┌─────────────────────┐
│  Push / PR to main  │
└──────────┬──────────┘
           │
     ┌─────▼────────┐
     │ Setup Node   │
     └─────┬────────┘
           │
     ┌─────▼────────────────────┐
     │ Matrix: [chromium,       │
     │ firefox, webkit]         │
     └─────┬────────────────────┘
           │
     ┌─────▼─────────────────────┐
     │ npm ci                    │
     │ Install browsers          │
     │ Run all test suites       │
     └─────┬─────────────────────┘
           │
     ┌─────▼────────────────────┐
     │ Upload artifacts (30 days)│
     │ Publish test results      │
     │ Slack notifications       │
     └─────┬────────────────────┘
           │
     ┌─────▼───────┐
     │ ✅ Success  │
     │ or ❌ Fail  │
     └─────────────┘
```

**Triggers:** push/PR to main, develop
**Browsers:** Chromium, Firefox, WebKit
**Timeout:** 60 minutes per job
**Parallelism:** Matrix strategy (3 browsers)
**Artifacts:** 30-day retention
**Notifications:** Slack on success/failure

---

## 📚 Documentation

### Core Documentation
- **[INTERVIEW-QA.md](docs/INTERVIEW-QA.md)** - 35+ Q&A for interviews covering framework, features, domain knowledge, AI integration, CI/CD
- **[HOW-TO-EXPLAIN.md](docs/HOW-TO-EXPLAIN.md)** - 30-second pitch, 2-minute walkthrough, scripted Q&A for interviews
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - System design, data flow diagrams, layer descriptions, naming conventions

---

## 🎯 Key Design Decisions

### 1. **Page Object Model (POM) Pattern**
**Why:** Centralizes selectors, improves maintainability, reduces test duplication
- 11 page classes inherit from BasePage
- Common methods (click, fillText, waitForPageLoad) in base class
- Selectors use `data-test` attributes for reliability

### 2. **API-First Testing Strategy**
**Why:** Fast, reliable, comprehensive coverage of business logic before UI testing
- 48 API tests cover all CRUD operations
- Mock network responses for edge cases
- Validate data consistency across layers

### 3. **Hybrid Testing Approach**
**Why:** Combines speed of API testing with user-facing UI validation
- Create via API (fast), verify in UI (user perspective)
- Modify via UI, verify changes via API
- Catches UI-specific bugs that API tests miss

### 4. **Comprehensive Test Categories**
**Why:** Different test types catch different issues
- **API**: Fast validation of backend logic
- **UI**: User interaction workflows
- **E2E**: Complete user journeys
- **Hybrid**: Cross-layer consistency
- **Network**: Resilience & error handling
- **Visual**: UI consistency across browsers
- **Performance**: Load time SLAs

### 5. **Multi-Browser CI/CD**
**Why:** Travel apps serve desktop and mobile users on all platforms
- Matrix strategy tests Chromium, Firefox, WebKit
- Mobile Chrome tests responsive design
- Parallelized for fast feedback (fails fast)

---

## 📄 License

ISC License - Copyright © 2024 TheActualEngineeringProjects

Permission to use, copy, modify, and distribute this software is granted free of charge.
See [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built for interview preparation by TheActualEngineeringProjects**

[Documentation](docs/) | [Issues](https://github.com/yourusername/qa-ai-playwright-travel-booking-test/issues) | [Contributing](CONTRIBUTING.md)

⭐ Star this repo if you find it helpful for your QA automation journey!

</div>
