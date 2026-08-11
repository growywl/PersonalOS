# PersonalOS Foundation and App Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a tested Next.js foundation with typed domain records, versioned browser persistence, realistic seed data, and the responsive Quiet Calm app shell.

**Architecture:** Pure TypeScript domain and persistence modules live outside React. A `WorkspaceProvider` owns the active workspace, delegates hydration and saving to a repository contract, and exposes typed mutations to feature components.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, Zod, Vitest, Testing Library, Playwright, pnpm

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

- `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`: toolchain and commands.
- `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`: root application entry and tokens.
- `src/domain/models.ts`: canonical entity and workspace types.
- `src/domain/schemas.ts`: Zod schemas and workspace validation.
- `src/domain/seed.ts`: deterministic realistic demo workspace.
- `src/lib/repository/workspace-repository.ts`: persistence contract.
- `src/lib/repository/local-storage-repository.ts`: versioned browser adapter.
- `src/providers/workspace-provider.tsx`: React hydration and mutation boundary.
- `src/components/ui/*`: focused button, card, field, dialog, toast, and empty-state primitives.
- `src/components/layout/app-shell.tsx`, `sidebar.tsx`, `mobile-nav.tsx`: responsive navigation.
- `src/app/health/page.tsx`, `finance/page.tsx`, `goals/page.tsx`: route-level starter screens with named empty states within the real shell.
- `src/test/setup.ts`, `src/test/factories/domain.ts`, `storage.ts`, `src/test/render.tsx`, `e2e/app-shell.spec.ts`: shared test setup, typed factories, workspace render helper, and shell smoke coverage.

### Task 1: Scaffold the tested application toolchain

**Approved workflow exception:** Configuration and toolchain files may be created before the first failing UI test. All application behavior remains subject to strict red–green TDD.

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- Create: `src/test/setup.ts`, `src/app/page.test.tsx`

**Interfaces:**
- Consumes: Node.js and pnpm available in the workspace.
- Produces: `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm test:e2e` commands.

- [ ] **Step 1: Initialize dependencies and scripts**

Run:

```bash
pnpm init
pnpm add next@latest react@latest react-dom@latest zod react-hook-form @hookform/resolvers recharts lucide-react sonner date-fns
pnpm add -D typescript @types/node @types/react @types/react-dom tailwindcss @tailwindcss/postcss eslint eslint-config-next vitest jsdom @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @testing-library/user-event @playwright/test
```

Set `package.json` scripts to:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test"
}
```

- [ ] **Step 2: Write the failing root-page test**

```tsx
it("renders the PersonalOS home heading", () => {
  render(<HomePage />);
  expect(screen.getByRole("heading", { name: /good morning/i })).toBeInTheDocument();
});
```

- [ ] **Step 3: Run the test and verify red**

Run: `pnpm test src/app/page.test.tsx`  
Expected: FAIL because `HomePage` and the configured test environment do not exist.

- [ ] **Step 4: Add the minimum Next.js, Tailwind, Vitest, and root-page files**

Create a server-safe root layout and a temporary page:

```tsx
export default function HomePage() {
  return <h1>Good morning, Grow</h1>;
}
```

Configure Vitest with `environment: "jsdom"`, `setupFiles: ["./src/test/setup.ts"]`, and the `@/` alias.

Configure Playwright with `testDir: "./e2e"`, a web server command of `pnpm dev`, base URL `http://127.0.0.1:3000`, and Chromium desktop plus a 390×844 mobile project. Configure flat ESLint with `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`. Start `globals.css` with `@import "tailwindcss";`.

- [ ] **Step 5: Verify the scaffold**

Run: `pnpm test src/app/page.test.tsx && pnpm typecheck && pnpm build`  
Expected: all commands exit 0.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml tsconfig.json next.config.ts eslint.config.mjs postcss.config.mjs vitest.config.ts playwright.config.ts src
git commit -m "chore: scaffold PersonalOS web app"
```

### Task 2: Define canonical models and validation

**Files:**
- Create: `src/domain/models.ts`
- Create: `src/domain/schemas.ts`
- Create: `src/domain/schemas.test.ts`, `src/test/factories/domain.ts`

**Interfaces:**
- Consumes: Zod.
- Produces: `Workspace`, all entity types, `workspaceSchema`, `CURRENT_SCHEMA_VERSION`.

- [ ] **Step 1: Write failing validation tests**

```ts
it("rejects unsupported goal categories", () => {
  expect(() => goalSchema.parse({ ...makeGoal(), category: "Career" })).toThrow();
});

it("requires transactions to reference an account", () => {
  expect(() => transactionSchema.parse({ ...makeTransaction(), accountId: "" })).toThrow();
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/domain/schemas.test.ts`  
Expected: FAIL because domain schemas are missing.

- [ ] **Step 3: Implement the types and schemas**

Create factory signatures `makeWorkspace(overrides?: Partial<Workspace>): Workspace`, `makeGoal(overrides?: Partial<Goal>): Goal`, `makeTask(overrides?: Partial<Task>): Task`, and equivalent factories for each remaining entity. Use exact discriminated unions:

```ts
export type GoalCategory = "Health" | "Finance" | "Education";
export type TaskStatus = "Todo" | "In Progress" | "Completed";
export type Priority = "Low" | "Medium" | "High";
export type TransactionType = "Income" | "Expense";
export type TransactionCategory = "Food" | "Transportation" | "Shopping" | "Entertainment" | "Bills" | "Health" | "Education" | "Travel" | "Salary" | "Investment" | "Other";
export type AccountType = "Cash" | "Bank" | "Investment" | "Property" | "Other Asset" | "Credit Card" | "Loan" | "Other Liability";
export type AssetType = "Stock" | "ETF" | "Crypto" | "Fund" | "Cash" | "Other";
export type MealType = "Breakfast" | "Lunch" | "Dinner" | "Snack";
export const CURRENT_SCHEMA_VERSION = 1;

export interface Workspace {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
  preferences: Preferences;
  goals: Goal[];
  tasks: Task[];
  labResults: LabResult[];
  dailySteps: DailySteps[];
  waterLogs: WaterLog[];
  meals: Meal[];
  sleepLogs: SleepLog[];
  transactions: Transaction[];
  financialAccounts: FinancialAccount[];
  investmentHoldings: InvestmentHolding[];
  netWorthSnapshots: NetWorthSnapshot[];
}
```

Model money as finite non-negative numbers at input boundaries; expenses and income use `type` rather than signed amounts. Derive sleep duration from bedtime and wake time rather than storing editable duration.

- [ ] **Step 4: Verify green and types**

Run: `pnpm test src/domain/schemas.test.ts && pnpm typecheck`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/models.ts src/domain/schemas.ts src/domain/schemas.test.ts src/test/factories/domain.ts
git commit -m "feat: define PersonalOS domain model"
```

### Task 3: Add seed data and versioned local persistence

**Files:**
- Create: `src/domain/seed.ts`
- Create: `src/lib/repository/workspace-repository.ts`
- Create: `src/lib/repository/local-storage-repository.ts`
- Create: `src/lib/repository/local-storage-repository.test.ts`, `src/test/factories/storage.ts`

**Interfaces:**
- Consumes: `Workspace`, `workspaceSchema`, `CURRENT_SCHEMA_VERSION`.
- Produces: `WorkspaceRepository`, `createSeedWorkspace(now?: Date): Workspace`, `migrateWorkspace(value: unknown): Workspace`, `createLocalStorageRepository(storage: Storage): WorkspaceRepository`, `memoryStorage(): Storage`.

- [ ] **Step 1: Write failing repository tests**

```ts
it("hydrates seed data when storage is empty", () => {
  const repo = createLocalStorageRepository(memoryStorage());
  expect(repo.load().preferences.defaultCurrency).toBe("THB");
});

it("round-trips a validated workspace", () => {
  const storage = memoryStorage();
  const repo = createLocalStorageRepository(storage);
  const workspace = { ...repo.load(), preferences: { ...repo.load().preferences, displayName: "Mali" } };
  repo.save(workspace);
  expect(repo.load().preferences.displayName).toBe("Mali");
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/lib/repository/local-storage-repository.test.ts`  
Expected: FAIL because the repository does not exist.

- [ ] **Step 3: Implement repository contract and adapter**

```ts
export interface WorkspaceRepository {
  load(): Workspace;
  save(workspace: Workspace): void;
  reset(): Workspace;
}
```

Use the key `personalos.workspace.v1`. Parse stored JSON, pass it through a version-indexed `migrateWorkspace` function, validate with `workspaceSchema`, and throw a typed `WorkspaceHydrationError` that retains the raw value when migration or validation fails. Add a test proving an unversioned object is rejected and a schema-v1 object round-trips unchanged. `reset()` replaces storage with a newly created seed workspace.

- [ ] **Step 4: Add realistic deterministic seed records**

Seed at least three goals, seven tasks, two values for one lab test, seven days of steps and sleep, water and meals for today, two accounts, ten transactions across two months, two holdings, and two net-worth snapshots. Derive dates relative to the injected `now` argument so Home is never stale.

- [ ] **Step 5: Verify persistence**

Run: `pnpm test src/lib/repository/local-storage-repository.test.ts && pnpm typecheck`  
Expected: PASS, including invalid JSON and unsupported-version cases.

- [ ] **Step 6: Commit**

```bash
git add src/domain/seed.ts src/lib/repository src/test/factories/storage.ts
git commit -m "feat: add versioned local workspace storage"
```

### Task 4: Provide workspace state to React

**Files:**
- Create: `src/providers/workspace-provider.tsx`
- Create: `src/providers/workspace-provider.test.tsx`, `src/test/render.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: `WorkspaceRepository`, `Workspace`.
- Produces: `WorkspaceProvider`, `useWorkspace(): { workspace; update; reset; status; error }`, `renderWithWorkspace(ui, workspace?): { user, repository }`.

- [ ] **Step 1: Write a failing provider test**

```tsx
function RenameHarness() {
  const { update } = useWorkspace();
  return <button onClick={() => update((value) => ({ ...value, preferences: { ...value.preferences, displayName: "Mali" } }))}>Rename</button>;
}

it("persists functional workspace updates", async () => {
  const { user, repository } = renderWithWorkspace(<RenameHarness />);
  await user.click(screen.getByRole("button", { name: "Rename" }));
  expect(repository.load().preferences.displayName).toBe("Mali");
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/providers/workspace-provider.test.tsx`  
Expected: FAIL because the provider does not exist.

- [ ] **Step 3: Implement the provider**

Use this mutation signature:

```ts
type WorkspaceUpdater = (current: Workspace) => Workspace;
function update(updater: WorkspaceUpdater): void;
```

Hydrate after mount, expose `status` as `"loading" | "ready" | "error"`, save every validated update, and expose the hydration error without replacing corrupt storage automatically.

- [ ] **Step 4: Verify green**

Run: `pnpm test src/providers/workspace-provider.test.tsx && pnpm typecheck`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/providers/workspace-provider.tsx src/providers/workspace-provider.test.tsx src/app/layout.tsx
git commit -m "feat: add workspace state provider"
```

### Task 5: Build the Quiet Calm responsive shell

**Files:**
- Create: `src/components/layout/app-shell.tsx`, `sidebar.tsx`, `mobile-nav.tsx`
- Create: `src/components/ui/button.tsx`, `card.tsx`, `field.tsx`, `dialog.tsx`, `empty-state.tsx`, `status-toast.tsx`
- Modify: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`
- Create: `src/app/health/page.tsx`, `src/app/finance/page.tsx`, `src/app/goals/page.tsx`
- Create: `src/components/layout/app-shell.test.tsx`, `e2e/app-shell.spec.ts`

**Interfaces:**
- Consumes: Next.js routes, WorkspaceProvider.
- Produces: accessible shared shell and reusable visual primitives.

- [ ] **Step 1: Write failing navigation tests**

```tsx
it("exposes all four primary destinations", () => {
  render(<AppShell pathname="/"><div>Content</div></AppShell>);
  for (const name of ["Home", "Health", "Finance", "Goals & Tasks"]) {
    expect(screen.getAllByRole("link", { name })).not.toHaveLength(0);
  }
});
```

- [ ] **Step 2: Verify red**

Run: `pnpm test src/components/layout/app-shell.test.tsx`  
Expected: FAIL because the shell is missing.

- [ ] **Step 3: Implement tokens, primitives, and shell**

Define CSS variables for sage background, warm white surface, charcoal text, muted text, subtle border, health green, finance amber, and education blue. Use a 16 px base radius and a restrained shadow. Navigation links must include text labels at every breakpoint.

- [ ] **Step 4: Add route pages and recovery UI**

Wrap all route content in `AppShell`. Show layout-stable loading cards while hydrating. On hydration error, show the error explanation and an explicit `Reset demo workspace` button that calls `reset()`.

- [ ] **Step 5: Verify unit and browser behavior**

Run: `pnpm test src/components/layout/app-shell.test.tsx && pnpm typecheck && pnpm build`  
Expected: PASS.

Run: `pnpm exec playwright install chromium && pnpm test:e2e e2e/app-shell.spec.ts`  
Expected: desktop sidebar and mobile bottom navigation tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/components src/app e2e/app-shell.spec.ts
git commit -m "feat: build responsive Quiet Calm app shell"
```

### Task 6: Foundation checkpoint

**Files:**
- Modify: `README.md`

**Interfaces:**
- Consumes: all foundation deliverables.
- Produces: documented local commands and verified clean baseline.

- [ ] **Step 1: Document exact local commands and storage behavior**

Add setup, `pnpm dev`, quality commands, local-first storage behavior, demo reset behavior, and the no-auth boundary to `README.md`.

- [ ] **Step 2: Run the full checkpoint**

Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`  
Expected: every command exits 0.

- [ ] **Step 3: Commit and push**

```bash
git add README.md
git commit -m "docs: add local development guide"
git push -u origin feat/personalos-mvp
```
