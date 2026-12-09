# AI Log

## Step 2A — System Architecture & Data Model Diagrams

**Prompt:**
> Inspect prisma/schema.prisma, src/app/, src/components/, src/trpc/, and src/lib/. Generate two PlantUML diagrams in design/final/: (1) architecture.puml showing the system layers and dependencies (Next.js UI, tRPC routers, shared business logic, Prisma/PostgreSQL), and (2) data-model.puml showing all Prisma models, fields, enums, and relationships. Also provide an end-to-end request trace for creating a new expense.

**Summary of Output & Verification:**
GitHub Copilot generated `design/final/architecture.puml` (mapping the Next.js UI, tRPC routers, shared business logic, and Prisma/PostgreSQL layers) and `design/final/data-model.puml` (mapping all Prisma models, relationships, and enums), along with a 6-step end-to-end request trace for creating an expense. Both diagrams were verified with `PlantUMLServer` to confirm valid syntax and clean rendering.
## Step 2B — Feature F1: Close a Group

**Prompt:**
> Implement Feature F1 (Close a group): add `closedAt DateTime?` to `Group` and migrate Prisma, add `groups.setClosed` to close/reopen a group with activity logging, enforce backend `PRECONDITION_FAILED` guards blocking expense creation, editing, and deletion while closed, update the group UI with a closed banner, Close/Reopen button, localized strings across all 38 locale files, and disabled expense actions, and add unit and E2E tests.

**Summary of Output & Verification:**
GitHub Copilot added `closedAt DateTime?` to `prisma/schema.prisma` with a new Prisma migration, implemented `groups.setClosed` and backend guards in `src/lib/api.ts` and `src/trpc/routers/groups/`, updated the group header and expense UI components plus all 38 files in `messages/` to show a closed banner and disable expense mutations while closed, and added test coverage in `src/lib/api.test.ts` and `e2e/expense-edit-delete.spec.ts`. Verified via `npm run check-types`, 32 passing unit tests, Prettier formatting, JSON locale validation, and Playwright test discovery.

## Step 2B & Step 3 — Feature Plan, Sequence Diagram, Demo Seed & README

**Prompt:**
> Generate `design/final/sequence.puml`, `docs/final/feature-plan.md` (with existing system explanations, request trace, affected files, FR-01–FR-04, NFR-01, design, AI plan review, and Test results table), and an idempotent `seed:demo` script in `package.json` creating group `final-demo` with 3 participants and sample expenses. Verify via `npm run seed:demo`, `npm test`, and `npm run check-types`.

**Summary of Output & Verification:**
GitHub Copilot created `design/final/sequence.puml`, wrote the complete feature specification and `Test results` table in `docs/final/feature-plan.md`, and added an idempotent `seed:demo` script (`prisma/seedDemo.ts`) hooked into the existing Codespace setup flow for `/groups/final-demo`. Verified `npm run seed:demo`, all 42 Jest test suites (520 tests), and `npm run check-types` pass, and added the `CIS 285 Final Project` section to `README.md`.
