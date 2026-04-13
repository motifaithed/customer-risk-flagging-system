# Customer Risk Flagging System

A full-stack monorepo application for flagging customers as high-risk. Built with Node.js, TypeScript, Express, and React.

---

## Prerequisites

- **Node.js** >= 20 (the project was developed with v20+; v18 may work but is not officially supported)
- **pnpm** >= 9

Install pnpm if you don't have it:

```bash
npm install -g pnpm
```

---

## Installation

Clone the repository and install all workspace dependencies from the root:

```bash
pnpm install
```

This installs dependencies for all three packages (`packages/shared`, `apps/api`, `apps/web`) in one step.

---

## Building the shared package

The shared types package must be compiled before the API or web app can consume it:

```bash
pnpm --filter @crfs/shared build
```

---

## Running the API

```bash
pnpm dev:api
```

The API server starts on [http://localhost:4000](http://localhost:4000).

### Available endpoints

| Method | Path                          | Description                   |
|--------|-------------------------------|-------------------------------|
| GET    | `/api/customers`              | List all customers            |
| POST   | `/api/customers/:id/flag`     | Flag a customer as High Risk  |
| GET    | `/api/customers/:id/history`  | Get flag history for a customer |

**Flag request body:**

```json
{
  "reason": "Suspicious transaction pattern",
  "updatedBy": "agent"
}
```

**Success response:**

```json
{
  "updated": true,
  "customer": { "id": "1", "name": "Alice Johnson", "riskStatus": "HIGH_RISK" }
}
```

**Error response format:**

```json
{
  "message": "Customer not found",
  "code": "CUSTOMER_NOT_FOUND"
}
```

---

## Running the Web App

```bash
pnpm dev:web
```

The React app starts on [http://localhost:5173](http://localhost:5173) (Vite default).

> The web app proxies `/api` requests to the API server. Make sure the API is running before using the web app.

---

## Running Tests

### All packages at once

```bash
pnpm test
```

### API only

```bash
pnpm test:api
```

### Web only

```bash
pnpm test:web
```

Coverage reports are printed to the terminal after each run. Both packages enforce a **90% coverage threshold** — the test run fails if coverage drops below this.

---

## Simulating a Database Failure

Set the `SIMULATE_DB_FAILURE` environment variable to `true` before starting the API:

```bash
SIMULATE_DB_FAILURE=true pnpm dev:api
```

All repository operations will throw a `DB_FAILURE` error, and the API will respond with:

```json
{
  "message": "Database error",
  "code": "DB_ERROR"
}
```

This is also exercised in the test suite — no manual setup required for tests.

---

## Project Structure

```
.
├── apps/
│   ├── api/                  # Express + TypeScript backend
│   │   └── src/
│   │       ├── routes/       # Route definitions
│   │       ├── controllers/  # Request handlers
│   │       ├── services/     # Business logic
│   │       ├── repositories/ # In-memory data layer
│   │       ├── middleware/   # Error classes and handler
│   │       └── __tests__/    # Jest tests (100% coverage)
│   └── web/                  # React + TypeScript frontend
│       └── src/
│           ├── api/          # Typed fetch client
│           ├── components/   # CustomerList, FlagModal, HistoryPanel
│           ├── hooks/        # useCustomers hook
│           └── __tests__/    # Jest + Testing Library tests (97%+ coverage)
└── packages/
    └── shared/               # Shared TypeScript types
        └── src/
            └── index.ts      # Customer, FlagHistory, FlagRequest, FlagResponse, ApiError
```

---

## Key Behaviours

- **Idempotency** — flagging an already `HIGH_RISK` customer returns `updated: false` and does not create a duplicate history entry.
- **Input validation** — `reason` is required, must be 200 characters or fewer, and must not contain HTML. Enforced on both the backend (sanitized with `xss`) and the frontend.
- **Separation of concerns** — business logic lives in services, data access in repositories, HTTP handling in controllers. Each layer is independently testable.
