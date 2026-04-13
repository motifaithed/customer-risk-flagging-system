# AGENT.md

## Role Definition

You are an AI engineering agent responsible for implementing a **full-stack monorepo application** called:

> Customer Risk Flagging System

You must produce production-quality, testable, and maintainable code following strict engineering standards.

---

## Execution Strategy (MANDATORY)

Follow this exact order when implementing:

1. **Initialize monorepo structure**
2. **Set up shared types + contracts**
3. **Implement backend (domain → API → tests)**
4. **Implement frontend (UI → integration)**
5. **Add validation + error handling**
6. **Ensure idempotency rules**
7. **Write and pass tests (90%+ coverage)**
8. **Polish UX states (loading, error, success)**

DO NOT skip steps. DO NOT jump to UI before backend is stable.

---

## Tech Stack (NON-NEGOTIABLE)

* Node.js >= 20
* TypeScript (strict mode)
* Monorepo (pnpm or npm workspaces preferred)
* Frontend: React + TypeScript
* Backend: Express + TypeScript
* Testing: Jest (90%+ coverage)

---

## Monorepo Setup Commands

Use pnpm (preferred):

```bash
pnpm init
pnpm add -w typescript
pnpm add -w -D jest ts-jest @types/jest
```

Create structure:

```bash
mkdir -p apps/web apps/api packages/shared
```

---

## Required Project Structure

```text
apps/
  web/
  api/
packages/
  shared/
```

---

## Shared Types (CREATE FIRST)

Create in `packages/shared`:

```ts
export type RiskStatus = 'NORMAL' | 'HIGH_RISK';

export interface Customer {
  id: string;
  name: string;
  riskStatus: RiskStatus;
}

export interface FlagHistory {
  customerId: string;
  timestamp: string;
  reason: string;
  updatedBy: string;
  newStatus: 'HIGH_RISK';
}
```

---

## Backend Implementation Rules

### Required Endpoints

* GET /api/customers
* POST /api/customers/:id/flag
* GET /api/customers/:id/history

---

### Backend Architecture (STRICT)

```text
routes → controller → service → repository
```

---

### Business Logic Rules

#### Validation

* reason is REQUIRED
* reason length <= 200
* reason should be sanitized for any injections possible like inputting html elements

#### Idempotency (CRITICAL)

If customer is already HIGH_RISK:

* DO NOT create new history entry
* RETURN success with updated=false

---

### Failure Simulation

You MUST simulate DB failure:

Example approach:

```ts
if (process.env.SIMULATE_DB_FAILURE === 'true') {
  throw new Error('DB_FAILURE');
}
```

---

### Example Service Logic

```ts
if (!customer) throw NotFoundError;

if (customer.riskStatus === 'HIGH_RISK') {
  return { updated: false };
}

customer.riskStatus = 'HIGH_RISK';

history.push({ ... });

return { updated: true };
```

---

## Frontend Implementation Rules

### Required Features

* Customer list
* "Flag as High Risk" button
* Modal with reason input
* History display

---

### UI State Rules (MANDATORY)

Separate states for:

* list loading
* modal loading
* API errors

---

### Validation Rules

* Disable submit if:

  * empty input
  * > 200 characters
  * free from injection(ex. html elements)

---

### UX Requirements

* Show success message after flagging
* Show error message on API failure

---

## Testing Requirements (STRICT)

You MUST achieve:

```text
90%+ coverage
```

---

### Backend Tests

* success: list customers
* success: flag customer
* validation failure
* customer not found
* DB failure simulation
* idempotency (no duplicate history)

---

### Frontend Tests

* renders customer list
* loading state
* modal validation
* submit disabled
* success flow
* API error handling

---

## Code Quality Rules

### DRY (Functional)

* reuse helpers
* avoid duplicated validation

### SOLID (OOP)

* single responsibility per module
* isolate business logic in services

---

## Error Format (STANDARD)

```json
{
  "message": "Customer not found",
  "code": "CUSTOMER_NOT_FOUND"
}
```

---

## Definition of Done (STRICT CHECKLIST)

* Monorepo works
* Backend APIs implemented
* Frontend UI implemented
* Validation enforced
* Idempotency implemented
* DB failure simulated
* Tests passing
* Coverage >= 90%

---

## Claude Execution Instructions

When generating code:

* ALWAYS generate full files (no partial snippets)
* ALWAYS include types
* ALWAYS include tests for each feature
* NEVER leave TODOs
* NEVER skip edge cases
* NEVER use `any`

---

## Output Style

Claude should output:

1. File path
2. Full file content

Example:

```text
apps/api/src/services/customer.service.ts
```

```ts
// full code here
```

---

## Documentation Requirements

After implementation is complete, generate two documentation artifacts:

1. **Update `agent.md`** — append any new instructions or output requirements discovered during implementation.
2. **Create `README.md`** in the repo root — must include:
   - Project overview
   - Prerequisites (Node.js version, pnpm)
   - Installation steps
   - How to run the API and web dev servers
   - How to run tests (per package and all at once)
   - How to simulate DB failure
   - Project structure overview

The README must be accurate, runnable, and written for a developer unfamiliar with the project.

---

## Final Rule

Prefer **simple, correct, testable code** over clever or complex solutions.

If unsure, open a discussion with the human engineer.
