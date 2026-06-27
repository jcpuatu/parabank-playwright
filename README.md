# Parabank Playwright Test Suite

End-to-end test automation suite for [Parabank](https://parabank.parasoft.com) — a demo banking application built by Parasoft. Written in JavaScript using the Playwright test framework.

---

## What this covers

| Spec file | Tests |
|---|---|
| `auth.spec.js` | Register new user, login (valid), login (wrong password), logout, empty field validation |
| `accounts.spec.js` | Account overview, account detail link, transaction history, balance display |
| `transfers.spec.js` | Fund transfer between accounts, empty amount error, non-numeric amount error |
| `bill-payment.spec.js` | Successful bill payment, empty payee name error, missing fields error, empty amount error |
| `loans.spec.js` | Loan approved flow, loan declined flow, account selector pre-population, initial state validation |

**23 tests total — all passing.**

---

## Tech stack

- [Playwright](https://playwright.dev/) (`@playwright/test`)
- JavaScript (Node.js)
- Chromium

---

## Setup

```bash
npm install
npx playwright install chromium
```

## Run tests

```bash
# All tests (headless)
npx playwright test

# With browser visible
npx playwright test --headed

# Single spec file
npx playwright test tests/auth.spec.js

# Visual UI with time-travel debugger
npx playwright test --ui

# Open HTML report after a run
npx playwright show-report
```

---

## Project structure

```
parabank-playwright/
├── playwright.config.js       # Playwright configuration
├── global-setup.js            # Pre-registers test user before any tests run
└── tests/
    ├── constants.js           # Shared test data (credentials, payee info)
    ├── helpers.js             # Shared login helper
    ├── auth.spec.js
    ├── accounts.spec.js
    ├── transfers.spec.js
    ├── bill-payment.spec.js
    └── loans.spec.js
```

---

## Key design decisions

**Single worker (`workers: 1`)** — Parabank is a shared public demo server. Running tests concurrently causes internal server errors, so tests run sequentially.

**Global setup** — Spec files run alphabetically (`accounts.spec.js` before `auth.spec.js`), so the test user must be registered before any spec file runs. `global-setup.js` handles this once at startup and is idempotent — it tries to log in first and only registers if the account doesn't exist yet.

**AngularJS compatibility** — Parabank's transfer and loan result pages use AngularJS, which hides elements via a CSS class (`ng-hide`) rather than inline `display:none`. Standard `toBeVisible()` assertions don't work reliably for these elements. Tests use `not.toHaveClass(/ng-hide/)` to check visibility directly on the class attribute.

**Strict mode** — Parabank's overview page has duplicate `h1.title` elements. Playwright strict mode throws when a locator resolves to multiple elements. Fixed by adding `{ hasText: '...' }` text filters to narrow selectors to a single match.

---

## Test credentials

Tests use a fixed account (`paratest_jcp`) created by the global setup. The register test uses a unique username with a timestamp suffix (`rg_XXXXX`) to avoid SSN conflicts with the main test account.
