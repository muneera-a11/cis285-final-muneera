# Feature plan: Close a group (Feature F1)

## 1. Existing system (Part A)

`design/final/architecture.puml` describes the application as a Next.js UI backed by a tRPC HTTP endpoint and typed routers, with shared validation and application logic in `src/lib/` using Prisma to reach PostgreSQL. The group expenses UI invokes tRPC through the React client; group and expense procedures delegate business rules and persistence to the shared API layer. The diagram includes both the existing expense-creation procedure and Feature F1's `groups.setClosed` procedure.

`design/final/data-model.puml` describes the Prisma entities, their scalar fields, enums, foreign keys, and relationships. Groups own participants, expenses, and activities; expenses refer to their payer, category, paid-for join rows, documents, and optional recurrence link. The nullable `Group.closedAt` field records the time a group was closed and is null while the group is open.

Adding an expense follows this request trace: (1) the group expense page in `src/app/groups/[groupId]/expenses/page.client.tsx` links to `src/app/groups/[groupId]/expenses/create/page.tsx`; (2) `src/app/groups/[groupId]/expenses/create-expense-form.tsx` loads the group and categories and renders `src/app/groups/[groupId]/expenses/expense-form.tsx`; (3) the form validates values with `expenseFormSchema` from `src/lib/schemas.ts` and calls `trpc.groups.expenses.create`; (4) `src/trpc/routers/groups/expenses/create.procedure.ts` validates the mutation input and calls `createExpense` in `src/lib/api.ts`; (5) `createExpense` checks the group and participants, logs activity, and creates the `Expense` and related rows with Prisma; and (6) `src/lib/prisma.ts` supplies the Prisma client and PostgreSQL adapter that persist the operation.

## 2. Existing code I will change

- `prisma/schema.prisma` — Add nullable `closedAt DateTime?` to `Group`.
- `prisma/migrations/20261209040948_add_group_closed_at/migration.sql` — Add the nullable database column; this migration is already applied.
- `src/lib/api.ts` — Implement group closing/reopening, activity logging, and server-side closed-group guards for expense writes.
- `src/trpc/routers/groups/setClosed.procedure.ts` — Validate and expose the close/reopen mutation.
- `src/trpc/routers/groups/index.ts` — Register `groups.setClosed`.
- `src/lib/api.test.ts` — Cover close/reopen activity and guards against expense create, update, and delete.
- `src/app/groups/[groupId]/group-header.tsx` — Display the closed banner and the close/reopen control.
- `src/app/groups/[groupId]/expenses/page.client.tsx` — Disable the top-level create-expense action while closed.
- `src/app/groups/[groupId]/expenses/expense-list.tsx` — Remove the empty-list create shortcut and pass closed state to expense cards.
- `src/app/groups/[groupId]/expenses/expense-card.tsx` — Prevent opening an expense for editing while closed.
- `src/app/groups/[groupId]/expenses/create-from-receipt-button.tsx` — Disable receipt-based creation while closed.
- `src/app/groups/[groupId]/expenses/create-expense-form.tsx` — Pass closed state into the create form.
- `src/app/groups/[groupId]/expenses/edit-expense-form.tsx` — Pass closed state into the edit form.
- `src/app/groups/[groupId]/expenses/expense-form.tsx` — Make the form read-only and disable its save/delete actions when closed.
- `src/components/submit-button.tsx` — Combine form-submission and read-only state when disabling submit actions.
- `src/components/delete-popup.tsx` — Allow expense deletion triggers to be disabled while the group is closed.
- `src/app/groups/[groupId]/reimbursement-list.tsx` — Hide the reimbursement-to-expense shortcut while closed.
- `src/app/groups/[groupId]/balances/balances-and-reimbursements.tsx` — Pass the group closed state to reimbursement actions.
- `src/app/groups/[groupId]/activity/activity-item.tsx` — Prevent activity expense links from bypassing the closed-group UI.
- `src/app/groups/[groupId]/activity/activity-list.tsx` — Pass the group closed state to activity entries.
- `src/app/groups/[groupId]/stats/expenses-dialog.tsx` — Render expense drill-downs as non-links while closed.
- `messages/ar.json` — Add Arabic closed-banner, toggle, and error text.
- `messages/be.json` — Add Belarusian closed-banner, toggle, and error text.
- `messages/br.json` — Add Breton closed-banner, toggle, and error text.
- `messages/ca.json` — Add Catalan closed-banner, toggle, and error text.
- `messages/cs-CZ.json` — Add Czech closed-banner, toggle, and error text.
- `messages/de-DE.json` — Add German closed-banner, toggle, and error text.
- `messages/el.json` — Add Greek closed-banner, toggle, and error text.
- `messages/en-US.json` — Add English closed-banner, toggle, and error text.
- `messages/es.json` — Add Spanish closed-banner, toggle, and error text.
- `messages/et.json` — Add Estonian closed-banner, toggle, and error text.
- `messages/eu.json` — Add Basque closed-banner, toggle, and error text.
- `messages/fa.json` — Add Persian closed-banner, toggle, and error text.
- `messages/fi.json` — Add Finnish closed-banner, toggle, and error text.
- `messages/fr-FR.json` — Add French closed-banner, toggle, and error text.
- `messages/gl.json` — Add Galician closed-banner, toggle, and error text.
- `messages/he.json` — Add Hebrew closed-banner, toggle, and error text.
- `messages/hu.json` — Add Hungarian closed-banner, toggle, and error text.
- `messages/id.json` — Add Indonesian closed-banner, toggle, and error text.
- `messages/it-IT.json` — Add Italian closed-banner, toggle, and error text.
- `messages/ja-JP.json` — Add Japanese closed-banner, toggle, and error text.
- `messages/ko.json` — Add Korean closed-banner, toggle, and error text.
- `messages/lt.json` — Add Lithuanian closed-banner, toggle, and error text.
- `messages/ml.json` — Add Malayalam closed-banner, toggle, and error text.
- `messages/ne.json` — Add Nepali closed-banner, toggle, and error text.
- `messages/nl-NL.json` — Add Dutch closed-banner, toggle, and error text.
- `messages/oc.json` — Add Occitan closed-banner, toggle, and error text.
- `messages/pl-PL.json` — Add Polish closed-banner, toggle, and error text.
- `messages/pt-BR.json` — Add Brazilian Portuguese closed-banner, toggle, and error text.
- `messages/pt.json` — Add Portuguese closed-banner, toggle, and error text.
- `messages/ro.json` — Add Romanian closed-banner, toggle, and error text.
- `messages/ru-RU.json` — Add Russian closed-banner, toggle, and error text.
- `messages/sk.json` — Add Slovak closed-banner, toggle, and error text.
- `messages/sv.json` — Add Swedish closed-banner, toggle, and error text.
- `messages/tr-TR.json` — Add Turkish closed-banner, toggle, and error text.
- `messages/uk-UA.json` — Add Ukrainian closed-banner, toggle, and error text.
- `messages/vi.json` — Add Vietnamese closed-banner, toggle, and error text.
- `messages/zh-CN.json` — Add Simplified Chinese closed-banner, toggle, and error text.
- `messages/zh-TW.json` — Add Traditional Chinese closed-banner, toggle, and error text.
- `e2e/expense-edit-delete.spec.ts` — Verify close/reopen state, the banner, and disabled create/edit/delete actions.
- `design/final/architecture.puml` — Add the close procedure to the existing layer diagram.
- `design/final/data-model.puml` — Show `Group.closedAt` in the Prisma model diagram.
- `design/final/sequence.puml` — Document the close mutation and rejected expense-creation interaction.
- `docs/final/feature-plan.md` — Record the existing architecture, requirements, design, review checklist, and test outcomes.
- `src/scripts/seedDemo.ts` — Upsert a closed demo group with three participants and sample expenses.
- `package.json` — Add the `seed:demo` command that the existing Codespace post-create script detects and invokes.

## 3. Requirements

### FR-01 — Close and reopen a group

**Given** an open group, **When** a user selects “Close group,” **Then** the server stores a non-null `closedAt`, records a group activity, and the UI presents the closed state.

**Given** a closed group, **When** a user selects “Reopen group,” **Then** the server clears `closedAt`, records a group activity, and the UI removes the closed banner.

### FR-02 — Enforce the closed state on the server

**Given** a closed group, **When** a request attempts to create, edit, or delete an expense, **Then** the server rejects it with `PRECONDITION_FAILED` before writing expense data or expense activity.

### FR-03 — Make closed groups read-only in expense UI

**Given** a closed group, **When** a user views its pages, **Then** a clear “Group is closed” banner is visible and creation, receipt, reimbursement, edit, save, and delete actions are unavailable.

### FR-04 — Preserve existing group data

**Given** a group with expenses, **When** it is closed and later reopened, **Then** existing expenses and group balances remain available and the expense actions become available again.

### NFR-01

Closed-state enforcement must be server-side and must not rely on hidden or disabled UI controls as a security or correctness boundary.

### Out of scope

Deleting or archiving groups, changing membership permissions, and preventing read-only access to group expenses or balances are outside Feature F1.

## 4. Design

Add nullable `closedAt DateTime?` to `Group` in `prisma/schema.prisma`. The additive migration is `prisma/migrations/20261209040948_add_group_closed_at/`; it has been applied to the development database and the Prisma client regenerated.

Expose `groups.setClosed({ groupId, closed, participantId? })` through `src/trpc/routers/groups/setClosed.procedure.ts`, registered in the groups router. The shared `setGroupClosed` API updates `closedAt` and records an `UPDATE_GROUP` activity when the state changes. `createExpense`, `updateExpense`, and `deleteExpense` check the group and throw a clear `PRECONDITION_FAILED` error if it is closed. Recurring expense generation also excludes closed groups.

The shared group context carries `closedAt` to the group header and pages. The header displays the closed banner and a close/reopen button. Expense creation, receipt scanning, reimbursement shortcuts, edit navigation, form fields, save and delete controls are disabled or omitted while closed. Read-only group data, including existing expenses and balances, remains visible.

See [`design/final/sequence.puml`](../../design/final/sequence.puml) for the UI-to-tRPC-to-Prisma close flow and rejected create request.

## 5. AI Plan Review

- [x] Requirements FR-01 through FR-04 correspond to persisted state, API behavior, UI state, and preserved existing data.
- [x] `Group.closedAt` is nullable, matching the open/closed state described by the UI and API.
- [x] The API exposes one close/reopen mutation and independently guards all three expense write operations.
- [x] Unit tests exercise create/update/delete rejection and close/reopen activity behavior.
- [x] The E2E scenario covers the banner, both toggle states, and blocked expense actions.
- [x] The demo seed includes a closed group with existing expenses, making the closed read-only view demonstrable.
- [x] Codespace seeding is wired through the existing post-create script's `seed:demo` detection; `.devcontainer/` and existing migrations are not modified.

## Test results

| Requirement       | Test                                                                                         | Pass/Fail                                                   |
| ----------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| FR-01             | `src/lib/api.test.ts`: sets and clears `closedAt` and records activity                       | Pass                                                        |
| FR-02             | `src/lib/api.test.ts`: rejects create, update, and delete for closed groups                  | Pass                                                        |
| FR-03             | `e2e/expense-edit-delete.spec.ts`: close/reopen banner and disabled expense actions          | Not run: Docker unavailable in the verification environment |
| FR-04             | Existing expenses are retained by close/reopen; E2E scenario verifies access after reopening | Not run: Docker unavailable in the verification environment |
| NFR-01            | API guards run before activity logging and expense writes; covered by unit tests             | Pass                                                        |
| Build/type safety | `npm run check-types`                                                                        | Pass                                                        |
| Regression suite  | `npm test`                                                                                   | Pass                                                        |
| Demo setup        | `npm run seed:demo` and rerun idempotency check                                              | Pass                                                        |
