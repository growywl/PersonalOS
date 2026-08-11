# PersonalOS Cross-Domain Polish and Release Verification Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish cross-domain Quick Add, resilience, responsive accessibility, and end-to-end release verification for the local-first MVP.

**Architecture:** Cross-domain behavior stays in the app shell and shared UI; feature ownership remains unchanged. Release tests exercise the system only through public UI and persisted workspace boundaries.

**Tech Stack:** Existing application, Testing Library, Playwright, axe-core, pnpm

## Global Constraints

- UI language is English; dates use concise English labels and render in the user's local timezone.
- Default currency is THB and displays with `฿`.
- No authentication, server database, external AI call, live market API, or health-platform integration.
- Data persists in a versioned `localStorage` workspace and can reset to realistic demo data.
- The interface follows the approved Quiet Calm direction and meets WCAG AA for normal text.
- Desktop uses a left sidebar; mobile uses a four-item bottom navigation.
- Every completed feature or fix receives a focused commit after relevant verification passes.

---

## File Map

- `src/components/quick-add/quick-add.tsx`: entry chooser and feature-form dispatch.
- `src/components/layout/workspace-menu.tsx`: explicit reset workflow.
- `src/components/ui/*`: final empty/loading/error/toast behavior.
- `e2e/release-smoke.spec.ts`, `accessibility.spec.ts`: final cross-domain coverage.
- `README.md`: finished MVP behavior and limits.

### Task 1: Add cross-domain Quick Add

**Files:**
- Create: `src/components/quick-add/quick-add.tsx`, `quick-add.test.tsx`
- Modify: `src/components/layout/app-shell.tsx`

**Interfaces:**
- Consumes: existing Task, Water, Meal, Transaction, Lab, Steps, Sleep, Goal, Account, and Holding forms.
- Produces: one keyboard-accessible global entry chooser.

- [ ] **Step 1: Write failing routing test**

```tsx
it.each(["Task", "Water", "Meal", "Transaction"])("opens the %s form", async (label) => {
  const { user } = renderWithWorkspace(<QuickAdd />);
  await user.click(screen.getByRole("button", { name: "Quick add" }));
  await user.click(screen.getByRole("menuitem", { name: label }));
  expect(screen.getByRole("dialog", { name: new RegExp(`Add ${label}`, "i") })).toBeVisible();
});
```

- [ ] **Step 2: Verify red, implement, and verify green**

Run: `pnpm test src/components/quick-add/quick-add.test.tsx`  
Expected: FAIL before implementation.

Group frequent actions first: Task, Water, Meal, Transaction. Place the remaining record types under “More”. Return focus to the trigger after close.

Run: `pnpm test src/components/quick-add && pnpm typecheck`  
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/quick-add src/components/layout/app-shell.tsx
git commit -m "feat: add cross-domain Quick Add"
```

### Task 2: Complete reset, empty, loading, success, and error states

**Files:**
- Create: `src/components/layout/workspace-menu.tsx`, `workspace-menu.test.tsx`
- Modify: shared UI and feature pages that lack state coverage
- Create: `src/components/ui/application-states.test.tsx`

**Interfaces:**
- Consumes: `useWorkspace().status`, `error`, and `reset`.
- Produces: consistent recoverable states across every route.

- [ ] **Step 1: Write failing reset confirmation test**

```tsx
it("requires confirmation before resetting demo data", async () => {
  render(<WorkspaceMenu />, { wrapper: ChangedWorkspace });
  await user.click(screen.getByRole("button", { name: "Workspace menu" }));
  await user.click(screen.getByRole("menuitem", { name: "Reset demo workspace" }));
  expect(screen.getByRole("alertdialog", { name: "Reset demo workspace?" })).toBeVisible();
});
```

- [ ] **Step 2: Verify red and implement state audit fixes**

Run: `pnpm test src/components/ui/application-states.test.tsx src/components/layout/workspace-menu.test.tsx`  
Expected: FAIL before implementation.

Every collection page must have a named empty state and one primary action. Every form shows a success toast after persistence. Repository failures keep the dialog open and expose an error message.

- [ ] **Step 3: Verify and commit**

Run: `pnpm test && pnpm typecheck`  
Expected: PASS.

```bash
git add src
git commit -m "fix: complete application recovery states"
```

### Task 3: Verify responsive accessibility

**Files:**
- Modify: components identified by tests
- Create: `e2e/accessibility.spec.ts`
- Modify: `package.json`, `pnpm-lock.yaml`

**Interfaces:**
- Consumes: all public routes and dialogs.
- Produces: automated keyboard and axe coverage at desktop and mobile widths.

- [ ] **Step 1: Install axe and write failing checks**

Run: `pnpm add -D @axe-core/playwright`

```ts
for (const route of ["/", "/health", "/finance", "/goals"]) {
  test(`${route} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
  });
}
```

- [ ] **Step 2: Run red and correct concrete violations**

Run: `pnpm test:e2e e2e/accessibility.spec.ts`  
Expected: initial failures identify any missing labels, focus order, contrast, or landmarks.

Correct each reported violation without disabling rules. Verify dialogs trap and restore focus, charts expose accessible names and summaries, and bottom navigation does not cover content at 390×844.

- [ ] **Step 3: Verify and commit**

Run: `pnpm test:e2e e2e/accessibility.spec.ts && pnpm typecheck`  
Expected: PASS.

```bash
git add package.json pnpm-lock.yaml src e2e/accessibility.spec.ts
git commit -m "fix: meet responsive accessibility baseline"
```

### Task 4: Run release smoke coverage and finalize documentation

**Files:**
- Create: `e2e/release-smoke.spec.ts`, `e2e/helpers.ts`
- Modify: `README.md`

**Interfaces:**
- Consumes: complete PersonalOS MVP.
- Produces: verified release candidate, accurate usage documentation, and `addTaskFromQuickAdd(page, title)`, `addWaterFromQuickAdd(page, amount)`, `addExpenseFromQuickAdd(page, input)` helpers that operate through accessible labels.

- [ ] **Step 1: Write the cross-domain smoke test**

```ts
test("daily data survives reload and updates Home", async ({ page }) => {
  await page.goto("/");
  await addTaskFromQuickAdd(page, "Release smoke task");
  await addWaterFromQuickAdd(page, 250);
  await addExpenseFromQuickAdd(page, { description: "Lunch", amount: 180 });
  await page.reload();
  await expect(page.getByText("Release smoke task")).toBeVisible();
  await expect(page.getByTestId("water-total")).toContainText("ml");
  await expect(page.getByTestId("spending-today")).toContainText("฿");
});
```

- [ ] **Step 2: Verify release behavior**

Run: `pnpm test:e2e e2e/release-smoke.spec.ts`  
Expected: PASS for Quick Add, Home updates, persistence, and reset-to-demo-data.

- [ ] **Step 3: Update README with exact feature scope**

Document the four destinations, supported CSV/XLSX import, localStorage key, reset steps, privacy implications of browser-only storage, and explicit exclusions from the approved spec.

- [ ] **Step 4: Run final verification**

Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`  
Expected: every command exits 0 with no skipped release smoke tests.

- [ ] **Step 5: Commit and push**

```bash
git add README.md e2e/release-smoke.spec.ts
git commit -m "test: verify PersonalOS MVP release"
git push -u origin feat/personalos-mvp
```
