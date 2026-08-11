# PersonalOS Goals, Tasks, and Home Core Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver complete Goals and Tasks workflows plus a useful Home dashboard with task completion, goal prioritization, and a replaceable deterministic daily brief.

**Architecture:** Pure goal and task services update canonical workspace records. Home selectors normalize daily data, and a `DailySummaryProvider` converts that normalized view into safe concise copy.

**Tech Stack:** Existing foundation, React Hook Form, Zod, date-fns, Vitest, Testing Library, Playwright

## Global Constraints

- UI language is English; dates use concise English labels and render in the user's local timezone.
- Default currency is THB and displays with `฿`.
- No authentication, server database, external AI call, live market API, or health-platform integration.
- Data persists in a versioned `localStorage` workspace and can reset to realistic demo data.
- Goal categories are exactly Health, Finance, and Education.
- The interface follows the approved Quiet Calm direction and meets WCAG AA for normal text.
- Desktop uses a left sidebar; mobile uses a four-item bottom navigation.
- Every completed feature or fix receives a focused commit after relevant verification passes.

---

## File Map

- `src/features/goals/goals.service.ts`, `goals.selectors.ts`: goal mutation and relevance rules.
- `src/features/tasks/tasks.service.ts`, `tasks.selectors.ts`: task mutation and Today/Upcoming/Completed views.
- `src/features/goals/*-form.tsx`, `goal-card.tsx`: goal UI.
- `src/features/tasks/*-form.tsx`, `task-list.tsx`, `task-row.tsx`: task UI.
- `src/app/goals/page.tsx`: complete Goals & Tasks destination.
- `src/features/home/home.selectors.ts`, `summary-provider.ts`: normalized Home model and deterministic summary.
- `src/features/home/*`: Home sections.
- `src/app/page.tsx`: assembled Home dashboard.

### Task 1: Implement goal calculations and mutations

**Files:**
- Create: `src/features/goals/goals.service.ts`, `goals.selectors.ts`
- Create: `src/features/goals/goals.service.test.ts`, `goals.selectors.test.ts`

**Interfaces:**
- Consumes: `Goal`, `Task`, `Workspace`.
- Produces: `calculateGoalProgress(goal): number`, `rankActiveGoals(goals, now): Goal[]`, `upsertGoal`, `deleteGoalAndUnlinkTasks`.

- [ ] **Step 1: Write failing goal-rule tests**

```ts
it("calculates and clamps value-based progress", () => {
  expect(calculateGoalProgress({ ...goal, progressMode: "calculated", currentValue: 350, targetValue: 300 })).toBe(100);
});

it("unlinks tasks when deleting a goal", () => {
  const next = deleteGoalAndUnlinkTasks(workspace, goal.id);
  expect(next.tasks.find((task) => task.goalId === goal.id)).toBeUndefined();
  expect(next.tasks).toHaveLength(workspace.tasks.length);
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/features/goals`  
Expected: FAIL because the functions are missing.

- [ ] **Step 3: Implement exact rules**

Rank active goals by ascending deadline, with no-deadline goals last and stable title ordering as the tie-breaker. Manual progress is clamped to 0–100. Calculated progress returns 0 when target is missing or not positive.

- [ ] **Step 4: Verify green and commit**

Run: `pnpm test src/features/goals && pnpm typecheck`  
Expected: PASS.

```bash
git add src/features/goals
git commit -m "feat: add goal domain services"
```

### Task 2: Implement task views and completion semantics

**Files:**
- Create: `src/features/tasks/tasks.service.ts`, `tasks.selectors.ts`
- Create: `src/features/tasks/tasks.service.test.ts`, `tasks.selectors.test.ts`

**Interfaces:**
- Consumes: `Task`, `Workspace`.
- Produces: `upsertTask`, `deleteTask`, `setTaskStatus`, `selectTodayTasks`, `selectUpcomingTasks`, `selectCompletedTasks`.

- [ ] **Step 1: Write failing task tests**

```ts
it("sets completedAt only for completed tasks", () => {
  const done = setTaskStatus(task, "Completed", now);
  expect(done.completedAt).toBe(now.toISOString());
  expect(setTaskStatus(done, "Todo", now).completedAt).toBeUndefined();
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/features/tasks`  
Expected: FAIL because task services are missing.

- [ ] **Step 3: Implement sorting and date boundaries**

Today includes incomplete tasks due on the local calendar day. Upcoming includes incomplete tasks after today. Completed sorts newest completion first. Within active views sort by due time, then High/Medium/Low, then creation time.

- [ ] **Step 4: Verify green and commit**

Run: `pnpm test src/features/tasks && pnpm typecheck`  
Expected: PASS.

```bash
git add src/features/tasks
git commit -m "feat: add task domain services"
```

### Task 3: Build Goals & Tasks forms and views

**Files:**
- Create: `src/features/goals/goal-form.tsx`, `goal-card.tsx`, `goals-section.tsx`
- Create: `src/features/tasks/task-form.tsx`, `task-row.tsx`, `task-list.tsx`, `task-views.tsx`
- Create: `src/features/goals/goals-section.test.tsx`, `src/features/tasks/task-views.test.tsx`
- Modify: `src/app/goals/page.tsx`

**Interfaces:**
- Consumes: goal/task services and `useWorkspace()`.
- Produces: validated create/edit/delete UI and Today/Upcoming/Completed tabs.

- [ ] **Step 1: Write failing interaction tests**

```tsx
it("creates a standalone task", async () => {
  const { user } = renderWithWorkspace(<GoalsTasksPage />);
  await user.click(screen.getByRole("button", { name: "Add task" }));
  await user.type(screen.getByLabelText("Title"), "Book lab appointment");
  await user.click(screen.getByRole("button", { name: "Save task" }));
  expect(screen.getByText("Book lab appointment")).toBeVisible();
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/features/goals src/features/tasks`  
Expected: interaction tests fail because the UI is missing.

- [ ] **Step 3: Build validated forms and destructive confirmations**

Use React Hook Form with the existing Zod schemas. Goal category is a closed select. Task goal is optional. Show field errors inline, retain entered values, and require confirmation before delete.

- [ ] **Step 4: Build compact cards, rows, and tabs**

Goal cards show category, progress, status, and deadline. Task rows show completion control, title, priority, due time, and linked goal. Mobile uses stacked records without horizontal scroll.

- [ ] **Step 5: Verify and commit**

Run: `pnpm test src/features/goals src/features/tasks && pnpm typecheck && pnpm build`  
Expected: PASS.

```bash
git add src/features/goals src/features/tasks src/app/goals/page.tsx
git commit -m "feat: build goals and tasks workspace"
```

### Task 4: Create Home selectors and deterministic summary provider

**Files:**
- Create: `src/features/home/home.selectors.ts`, `summary-provider.ts`
- Create: `src/features/home/home.selectors.test.ts`, `summary-provider.test.ts`

**Interfaces:**
- Consumes: canonical `Workspace`, goal and task selectors.
- Produces: `HomeDailyView`, `selectHomeDailyView(workspace, now)`, `DailySummaryProvider`, `deterministicSummaryProvider`.

- [ ] **Step 1: Write failing selector and safety tests**

```ts
it("limits goal progress to three ranked active goals", () => {
  expect(selectHomeDailyView(workspace, now).goals).toHaveLength(3);
});

it("summarizes facts without advice", () => {
  const text = deterministicSummaryProvider.generate(view).text;
  expect(text).toMatch(/tasks? remaining/i);
  expect(text).not.toMatch(/diagnos|invest|should buy/i);
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/features/home`  
Expected: FAIL because Home selectors and provider are missing.

- [ ] **Step 3: Implement normalized view and provider interface**

```ts
export interface DailySummaryProvider {
  generate(view: HomeDailyView): { text: string; generatedAt: string; provider: "deterministic" };
}
```

The initial `HomeDailyView` includes tasks and goals plus nullable health and finance snapshots so later plans extend data without changing the provider contract.

- [ ] **Step 4: Verify green and commit**

Run: `pnpm test src/features/home && pnpm typecheck`  
Expected: PASS.

```bash
git add src/features/home
git commit -m "feat: add Home daily view and summary provider"
```

### Task 5: Assemble Home core and inline completion

**Files:**
- Create: `src/features/home/daily-brief.tsx`, `today-tasks.tsx`, `goal-progress.tsx`, `snapshot-empty-state.tsx`
- Create: `src/features/home/home-dashboard.test.tsx`
- Modify: `src/app/page.tsx`
- Create: `e2e/goals-tasks-home.spec.ts`

**Interfaces:**
- Consumes: `selectHomeDailyView`, deterministic provider, task status service.
- Produces: complete Home task/goal core with reserved snapshot positions.

- [ ] **Step 1: Write failing Home interaction test**

```tsx
it("completes a task directly from Home", async () => {
  const { user } = renderWithWorkspace(<HomePage />);
  await user.click(screen.getByRole("checkbox", { name: /review capstone outline/i }));
  expect(screen.queryByText("Review capstone outline")).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/features/home/home-dashboard.test.tsx`  
Expected: FAIL because dashboard sections are missing.

- [ ] **Step 3: Build Home core**

Render greeting, Quick Add trigger, Daily Brief, today's task list, up to three active goals, and calm empty states. Reserve compact Health and Finance cards with explicit “Add health data” and “Add financial data” actions until their plans replace them.

- [ ] **Step 4: Verify component and end-to-end behavior**

Run: `pnpm test src/features/home src/features/tasks src/features/goals && pnpm typecheck && pnpm build`  
Expected: PASS.

Run: `pnpm test:e2e e2e/goals-tasks-home.spec.ts`  
Expected: task creation, goal linking, inline completion, reload persistence, and mobile tabs pass.

- [ ] **Step 5: Commit and push**

```bash
git add src/app/page.tsx src/features/home e2e/goals-tasks-home.spec.ts
git commit -m "feat: build Home task and goal dashboard"
git push -u origin feat/personalos-mvp
```
