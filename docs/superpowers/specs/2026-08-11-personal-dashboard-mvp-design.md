# PersonalOS Local-First MVP Design

**Date:** 2026-08-11  
**Status:** Approved design  
**Audience:** Product, design, and engineering

## 1. Product Summary

PersonalOS is a single-user personal management dashboard focused on four destinations:

1. Home
2. Health
3. Finance
4. Goals & Tasks

The first release is a polished, fully interactive local-first MVP. It opens directly into one personal workspace with no authentication. Realistic seed data makes every dashboard useful on first launch, while user changes persist in browser storage.

The interface language is English. Dates use concise English labels such as `11 Aug 2026`, values render in the user's local timezone, and THB amounts use the `฿` symbol.

The MVP must answer four questions quickly:

- What do I need to do today?
- How is my health doing?
- How are my finances doing?
- Am I progressing toward my goals?

This release does not include Supabase, external AI calls, live financial prices, health-platform integrations, collaboration, or additional product areas.

## 2. Success Criteria

The MVP succeeds when a user can:

- Understand the day from Home without visiting every module.
- Create, edit, and remove the records specified in this document.
- Complete tasks directly from Home.
- Make common entries, such as water or transactions, with minimal friction.
- Inspect compact health, spending, goal, and net-worth trends.
- Import valid CSV and XLSX transactions through a safe preview-and-validation workflow.
- Reload the browser without losing changes.
- Use the primary workflows comfortably on desktop and mobile.
- Reset the workspace to realistic demo data.

## 3. Visual Direction

The approved direction is **Quiet Calm**.

- Soft sage neutrals, warm white surfaces, and restrained category accents.
- Generous whitespace, rounded cards, subtle borders, and compact charts.
- Clear sans-serif typography with calm hierarchy rather than oversized headlines.
- Health, Finance, and Education use consistent but muted accent colors.
- Color does not carry meaning alone; labels and icons reinforce all states.
- Motion is brief and subtle, and respects reduced-motion preferences.

The interface should feel personal and restorative, not like a corporate admin dashboard. It must avoid excessive gradients, dense tables, giant cards, decorative icon use, and attention-seeking animation.

## 4. Information Architecture

### 4.1 App Shell

Desktop uses a fixed left sidebar containing the four primary destinations. Mobile uses a four-item bottom navigation. The shell also provides:

- Current page identity and contextual date.
- A Quick Add action for common records.
- Toast feedback for completed actions.
- A workspace menu containing reset-to-demo-data.

Quick Add opens the appropriate compact modal or drawer. It supports tasks, water, meals, transactions, and other high-frequency entries. Transaction file import remains a dedicated multi-step flow.

### 4.2 Home

Home is the default route and presents information in this order:

1. Date, greeting, and Quick Add.
2. Deterministic Daily Brief.
3. Today's Tasks, with inline completion.
4. Active Goal Progress, limited to the most relevant goals.
5. Compact Health Snapshot.
6. Compact Finance Snapshot.

Goal relevance prioritizes active goals with near deadlines, then active goals with recent progress. The page avoids duplicating full module tables.

### 4.3 Health

Health provides overview metrics followed by focused sections for:

- Lab Results: manual entry, history grouped by test name, and trend visualization when multiple values exist.
- Steps: today's value, configurable target, seven-day trend, and seven-day average.
- Water: current amount versus daily target, +250 ml and +500 ml quick actions, and custom entry.
- Nutrition: simple meal records with optional nutrition fields and no food database.
- Sleep: last night's duration, seven-day average, recent trend, optional quality score, and notes.

Health copy must remain descriptive and must not diagnose medical conditions.

### 4.4 Finance

Finance provides an overview followed by focused views for:

- Transactions: create, edit, delete, search, and filter.
- Transaction Import: Upload → Preview → Map → Validate → Import.
- Spending: current-month total, category distribution, percentages, and month-over-month comparison when data exists.
- Investments: manual holdings with total cost, current value, and unrealized gain or loss.
- Net Worth: accounts, assets, liabilities, current net worth, and historical snapshots when available.

The default display currency is THB, but financial records retain explicit ISO currency codes for future expansion. No investment recommendations or live-price API appear in this release.

### 4.5 Goals & Tasks

The page presents active goals first and task views for Today, Upcoming, and Completed.

Goals are restricted to Health, Finance, and Education. Progress can be manual or calculated from current and target values. A task may link to one goal or remain standalone.

Task status is Todo, In Progress, or Completed. Priority is Low, Medium, or High. Completing a task stores its completion timestamp; reopening it clears that timestamp.

Deleting a goal unlinks associated tasks rather than deleting them.

## 5. Architecture

The application uses three explicit layers:

### 5.1 Presentation

- Next.js App Router and React.
- TypeScript throughout.
- Tailwind CSS and small reusable shadcn-style primitives.
- Responsive domain dashboards, forms, modals or drawers, charts, and import screens.

Presentation components call application services and selectors. They do not read or write `localStorage` directly or own financial and progress calculations.

### 5.2 Application Core

- Domain types and Zod validation schemas.
- Repository contracts for each domain.
- CRUD services and domain-specific calculations.
- Derived selectors for Home and module summaries.
- Transaction parser and import validation pipeline.
- A replaceable daily-summary provider interface.

Business logic must remain independent from React and the persistence implementation.

### 5.3 Persistence

The first adapter uses `localStorage` with a versioned workspace envelope. It supports:

- Safe hydration with schema validation.
- Seed-data initialization on first launch.
- Schema migration hooks.
- Atomic logical updates from the application perspective.
- Reset-to-demo-data.

A future Supabase adapter can implement the same repository contracts. Moving to Supabase must not require rewriting pages or calculations.

## 6. Data Model

All entities use stable string IDs plus `createdAt` and `updatedAt` timestamps where appropriate. Dates and timestamps are stored in ISO-compatible strings and displayed in the user's local timezone.

### 6.1 Workspace

The versioned persistence envelope contains:

- `schemaVersion`
- `preferences`
- `tasks`
- `goals`
- health collections
- finance collections
- optional generated summary cache

Preferences include step target, water target, default currency, and user display name.

### 6.2 Goals and Tasks

`Goal` contains title, category, optional description, optional target and current values, optional unit, start date, optional deadline, status, progress mode, and manual progress when applicable.

`Task` contains title, optional description, due date, optional due time, priority, status, optional `goalId`, created date, and optional completed date.

The `goalId` relationship is nullable. One goal may have many tasks.

### 6.3 Health

- `LabResult`: test name, value, unit, reference minimum and maximum, test date, and notes.
- `DailySteps`: date and steps.
- `WaterLog`: timestamp and amount in milliliters.
- `Meal`: meal type, description, optional calories, protein, carbohydrate, fat, fiber, and timestamp.
- `SleepLog`: sleep date, bedtime, wake time, calculated duration in minutes, optional quality score, and notes. Duration is always derived from bedtime and wake time, including overnight sleep.

### 6.4 Finance

- `Transaction`: date, description, amount, type, category, required `accountId`, optional notes, and currency.
- `FinancialAccount`: name, account type, current value, and currency.
- `InvestmentHolding`: asset name, optional ticker, asset type, quantity, average purchase price, current price, and currency.
- `NetWorthSnapshot`: snapshot date, total assets, total liabilities, net worth, and currency context.

Money uses validated decimal values and formatting helpers. Calculations must avoid display-time floating-point artifacts.

## 7. Derived Data and Rules

Derived values are calculated rather than persisted unless a dated historical snapshot is explicitly required.

- Goal progress uses manual progress or `currentValue / targetValue`, clamped to 0–100 for presentation.
- Daily water is the sum of water entries for the selected local date.
- Step and sleep averages use available days and disclose missing data through the chart or label.
- Spending excludes income and groups expenses by category.
- Investment total cost is quantity × average purchase price.
- Investment current value is quantity × current price.
- Unrealized gain or loss is current value − total cost.
- Net worth is total assets − total liabilities.
- Home snapshots derive directly from canonical module records.
- A financial account with referenced transactions cannot be deleted until those transactions are reassigned or removed.

## 8. Daily Summary Provider

`DailySummaryProvider` accepts a normalized `HomeDailyView` containing today's tasks, relevant goals, health snapshot, and finance snapshot. It returns concise summary text and generation metadata.

The v1 deterministic provider uses transparent rules to identify:

- Remaining tasks.
- Health metrics below their configured targets or recent averages.
- Current water progress.
- Today’s spending and largest expense category.
- The active goal closest to its deadline.

The provider must not infer diagnoses, give investment advice, or claim unavailable knowledge. A future AI provider will implement the same interface.

## 9. Transaction Import

The import workflow is intentionally isolated from canonical transaction storage.

1. Upload accepts CSV and XLSX files and rejects unsupported formats.
2. Preview parses a bounded preview without importing records.
3. Map lets the user associate source columns with required and optional transaction fields.
4. Validate applies field schemas, enumerations, date parsing, and amount parsing to every row.
5. Import persists only rows that pass validation after explicit user confirmation.

The user selects one existing destination account when the source file has no account column. A mapped account value must resolve to an existing account before its row can pass validation.

Valid and invalid rows remain visually distinct. Each invalid row reports actionable field errors. Malformed rows are never silently skipped or automatically imported. Parser interfaces allow bank-specific statement parsers to be added later.

## 10. Interaction States and Error Handling

- Forms use field-level validation and preserve input after failed submission.
- Successful mutations update immediately and show subtle toast confirmation.
- Destructive actions require confirmation.
- Empty states explain the section and provide one clear next action.
- Charts support empty, single-point, and multi-point datasets.
- Import errors remain local to the import workspace until confirmed.
- Storage failures show a recoverable error and do not pretend the save succeeded.
- Invalid or outdated persisted data is migrated when possible. If safe hydration fails, the app preserves the raw value and offers reset-to-demo-data rather than crashing.
- The application must remain usable without any external API.

Loading placeholders should preserve page layout, even though most local operations complete immediately.

## 11. Responsive and Accessible Behavior

- The desktop sidebar becomes a four-item mobile bottom navigation.
- Dense transaction and lab tables become stacked record cards at narrow widths.
- Primary mobile actions remain thumb-reachable and do not sit underneath bottom navigation.
- Every field has a programmatic label and useful error association.
- All interactions support keyboard navigation and visible focus.
- Charts include textual summaries or values.
- Color contrast meets WCAG AA for normal text.
- Motion respects `prefers-reduced-motion`.

## 12. Testing Strategy

### 12.1 Unit Tests

- Validation schemas and domain invariants.
- Goal progress and prioritization.
- Daily water, steps, sleep, spending, investment, and net-worth calculations.
- Home selectors and deterministic summary generation.
- Persistence hydration and migrations.
- CSV/XLSX normalization, mapping, and row validation.

### 12.2 Component and Integration Tests

- Core create, edit, and delete forms.
- Inline task completion from Home.
- Goal unlink behavior on deletion.
- Search and transaction filters.
- Quick water actions.
- Import step transitions and validation display.
- Empty and error states.

### 12.3 End-to-End Smoke Tests

- Navigation across all four destinations.
- Mobile navigation and responsive record layouts.
- Data persistence across reloads.
- Quick Add flows.
- CSV and XLSX transaction import.
- Reset-to-demo-data.

Accessibility checks cover keyboard navigation, focus, labels, contrast, and reduced motion.

## 13. Version-Control Practice

The project uses the supplied GitHub repository as `origin`. Work is recorded in small, focused commits. Each completed feature or fix receives its own commit after relevant verification passes. Unrelated changes are not bundled together.

The `.superpowers/` visual-companion workspace is excluded from version control. Specifications, implementation plans, source code, tests, and intentional configuration remain tracked.

## 14. Delivery Boundaries

The first implementation cycle includes all four destinations and the specified interactive local workflows. It does not include:

- Authentication or multiple users.
- PostgreSQL or Supabase.
- External AI integration.
- Apple Health or Google Health integration.
- Live market data.
- Bank-specific parsers.
- Teams, collaboration, kanban, subtasks, dependencies, or project management.
- Goal categories beyond Health, Finance, and Education.
- A calorie or food database.

These boundaries keep the local-first MVP coherent and leave clean integration points for later releases.
