# PersonalOS Health Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver complete local-first lab, steps, water, nutrition, and sleep workflows and replace Home's health empty state with a live compact snapshot.

**Architecture:** Pure health services calculate local-day aggregates and trends. Focused forms mutate canonical workspace collections, while chart adapters convert selectors into presentation-ready series.

**Tech Stack:** Existing foundation, React Hook Form, Zod, date-fns, Recharts, Vitest, Testing Library, Playwright

## Global Constraints

- UI language is English; dates use concise English labels and render in the user's local timezone.
- Default currency is THB and displays with `฿`.
- No authentication, server database, external AI call, live market API, or health-platform integration.
- Data persists in a versioned `localStorage` workspace and can reset to realistic demo data.
- Goal categories are exactly Health, Finance, and Education.
- The interface follows the approved Quiet Calm direction and meets WCAG AA for normal text.
- Desktop uses a left sidebar; mobile uses a four-item bottom navigation.
- Health copy describes recorded values and progress only; it never diagnoses.
- Every completed feature or fix receives a focused commit after relevant verification passes.

---

## File Map

- `src/features/health/health.service.ts`: CRUD helpers and sleep-duration calculation.
- `src/features/health/health.selectors.ts`: daily totals, averages, history, and chart series.
- `src/features/health/forms/*`: one validated form per record type plus daily-target preferences.
- `src/features/health/components/*`: overview, logs, quick actions, and trend cards.
- `src/app/health/page.tsx`: assembled Health destination.
- `src/features/home/health-snapshot.tsx`: live Home integration.

### Task 1: Implement health calculations and selectors

**Files:**
- Create: `src/features/health/health.service.ts`, `health.selectors.ts`
- Create: `src/features/health/health.service.test.ts`, `health.selectors.test.ts`

**Interfaces:**
- Consumes: health entity types and local dates.
- Produces: `calculateSleepMinutes`, `selectDailyWater`, `selectSevenDaySteps`, `selectSevenDaySleep`, `selectLabHistory`, `selectHealthSnapshot`.

- [ ] **Step 1: Write failing calculation tests**

```ts
it("calculates overnight sleep", () => {
  expect(calculateSleepMinutes("2026-08-10T23:00:00+07:00", "2026-08-11T06:30:00+07:00")).toBe(450);
});

it("sums water on the selected local day", () => {
  expect(selectDailyWater(logs, new Date("2026-08-11T12:00:00+07:00"))).toBe(1250);
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/features/health/health.service.test.ts src/features/health/health.selectors.test.ts`  
Expected: FAIL because health logic is missing.

- [ ] **Step 3: Implement exact aggregation rules**

Seven-day series contains seven ordered calendar labels, using `null` for missing chart points and excluding missing values from averages. Lab history groups case-insensitively by trimmed test name and sorts ascending by test date.

- [ ] **Step 4: Verify and commit**

Run: `pnpm test src/features/health && pnpm typecheck`  
Expected: PASS.

```bash
git add src/features/health
git commit -m "feat: add health calculations and selectors"
```

### Task 2: Build steps, water, and sleep interactions

**Files:**
- Create: `src/features/health/forms/steps-form.tsx`, `water-form.tsx`, `sleep-form.tsx`, `health-targets-form.tsx`
- Create: `src/features/health/components/steps-card.tsx`, `water-card.tsx`, `sleep-card.tsx`, `health-trend-chart.tsx`
- Create: `src/features/health/components/daily-health.test.tsx`

**Interfaces:**
- Consumes: health services, selectors, `useWorkspace()`.
- Produces: validated daily entry and compact seven-day charts.

- [ ] **Step 1: Write failing quick-water test**

```tsx
it("adds 250 ml with one action", async () => {
  const { user } = renderWithWorkspace(<WaterCard />);
  const before = screen.getByTestId("water-total").textContent;
  await user.click(screen.getByRole("button", { name: "Add 250 ml" }));
  expect(screen.getByTestId("water-total")).not.toHaveTextContent(before ?? "");
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/features/health/components/daily-health.test.tsx`  
Expected: FAIL because the components are missing.

- [ ] **Step 3: Implement entry forms and charts**

Steps upsert by date. Water quick actions create timestamped logs; custom water accepts positive whole milliliters. Sleep accepts bedtime, wake time, quality 1–5, and notes, then displays calculated duration. Each card exposes edit and delete for its records. Health Targets edits positive whole-number step and water targets stored in workspace preferences.

- [ ] **Step 4: Verify and commit**

Run: `pnpm test src/features/health && pnpm typecheck`  
Expected: PASS with empty, single-point, and full-series cases.

```bash
git add src/features/health
git commit -m "feat: add daily health tracking"
```

### Task 3: Build lab history and simple nutrition logs

**Files:**
- Create: `src/features/health/forms/lab-result-form.tsx`, `meal-form.tsx`
- Create: `src/features/health/components/lab-results.tsx`, `lab-trend-chart.tsx`, `meal-log.tsx`
- Create: `src/features/health/components/lab-nutrition.test.tsx`

**Interfaces:**
- Consumes: lab history selector, workspace mutation boundary.
- Produces: lab CRUD/history/trends and meal CRUD.

- [ ] **Step 1: Write failing lab-history test**

```tsx
it("shows a trend after a second LDL result", async () => {
  const { user } = renderWithWorkspace(<LabResults />);
  await user.click(screen.getByRole("button", { name: "Add lab result" }));
  await user.type(screen.getByLabelText("Test name"), "LDL");
  await user.type(screen.getByLabelText("Value"), "165");
  await user.type(screen.getByLabelText("Unit"), "mg/dL");
  await user.click(screen.getByRole("button", { name: "Save lab result" }));
  expect(screen.getByRole("img", { name: /LDL trend/i })).toBeVisible();
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/features/health/components/lab-nutrition.test.tsx`  
Expected: FAIL because lab and meal UI is missing.

- [ ] **Step 3: Implement forms, history, and non-diagnostic copy**

Lab reference minimum and maximum are optional finite numbers, with minimum not exceeding maximum. Trend tooltips show values and units. Meals require type, description, and timestamp; nutrition fields remain optional non-negative numbers.

- [ ] **Step 4: Verify and commit**

Run: `pnpm test src/features/health && pnpm typecheck && pnpm build`  
Expected: PASS.

```bash
git add src/features/health
git commit -m "feat: add labs and nutrition tracking"
```

### Task 4: Assemble Health and integrate Home snapshot

**Files:**
- Modify: `src/app/health/page.tsx`, `src/app/page.tsx`, `src/features/home/home.selectors.ts`, `summary-provider.ts`, matching tests
- Create: `src/features/health/health-dashboard.tsx`, `health-dashboard.test.tsx`
- Create: `src/features/home/health-snapshot.tsx`, `health-snapshot.test.tsx`
- Create: `e2e/health.spec.ts`

**Interfaces:**
- Consumes: all health components and `selectHealthSnapshot`.
- Produces: complete Health route and live Home health card.

- [ ] **Step 1: Write failing Home snapshot test**

```tsx
it("shows today's steps, water, sleep, and nutrition status", () => {
  renderWithWorkspace(<HealthSnapshot />);
  for (const label of ["Steps", "Water", "Sleep", "Nutrition"]) expect(screen.getByText(label)).toBeVisible();
});
```

- [ ] **Step 2: Verify red, assemble the route, and replace the health empty state**

Run: `pnpm test src/features/home/health-snapshot.test.tsx`  
Expected: FAIL before implementation.

Build a Health overview followed by Lab Results, Steps, Water, Nutrition, and Sleep sections. Replace only Home's health empty state; preserve the Finance call-to-action until the Finance plan supplies live data. Extend the deterministic brief to mention water progress and steps below the available seven-day average, while keeping the existing provider interface unchanged. Nutrition status is “Logged” when today has at least one meal and “Not logged” otherwise.

- [ ] **Step 3: Verify all health workflows**

Run: `pnpm test src/features/health src/features/home && pnpm typecheck && pnpm build`  
Expected: PASS.

Run: `pnpm test:e2e e2e/health.spec.ts`  
Expected: quick water, steps, meal, sleep, lab trend, reload persistence, and mobile layout pass.

- [ ] **Step 4: Commit and push**

```bash
git add src/app src/features/health src/features/home e2e/health.spec.ts
git commit -m "feat: complete Health dashboard"
git push -u origin feat/personalos-mvp
```
