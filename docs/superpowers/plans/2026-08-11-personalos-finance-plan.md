# PersonalOS Finance Dashboard and Import Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver finance CRUD, spending analytics, manual investments, net worth, safe CSV/XLSX import, and complete Home's finance-aware daily brief.

**Architecture:** Finance calculations and import normalization remain pure. File adapters output a common row matrix, mapping creates candidates, validation separates accepted and rejected rows, and only explicit confirmation mutates canonical transactions.

**Tech Stack:** Existing foundation, React Hook Form, Zod, Recharts, Papa Parse, ExcelJS, Vitest, Testing Library, Playwright

## Global Constraints

- UI language is English; dates use concise English labels and render in the user's local timezone.
- Default currency is THB and displays with `฿`.
- No authentication, server database, external AI call, live market API, or health-platform integration.
- Data persists in a versioned `localStorage` workspace and can reset to realistic demo data.
- The interface follows the approved Quiet Calm direction and meets WCAG AA for normal text.
- Malformed import rows are never automatically imported.
- Investments use manually entered current prices and never present investment recommendations.
- Every completed feature or fix receives a focused commit after relevant verification passes.

---

## File Map

- `src/features/finance/finance.service.ts`, `finance.selectors.ts`: money and analytics rules.
- `src/features/finance/components/*`, `forms/*`: accounts, transactions, holdings, and dashboards.
- `src/features/finance/import/file-parsers.ts`, `mapping.ts`, `validation.ts`: isolated import pipeline.
- `src/features/finance/import/import-wizard.tsx`: five-step interface.
- `src/features/home/finance-snapshot.tsx`: live Home finance card.
- `src/features/home/summary-provider.ts`: finance-aware brief using the existing contract.

### Task 1: Implement finance calculations and selectors

**Files:**
- Create: `src/features/finance/finance.service.ts`, `finance.selectors.ts`
- Create: `src/features/finance/finance.service.test.ts`, `finance.selectors.test.ts`

**Interfaces:**
- Consumes: finance entities.
- Produces: `roundMoney(value): number`, `calculateHolding`, `calculateNetWorth`, `selectMonthlySpending`, `selectCategorySpending`, `selectMonthComparison`, `selectFinanceSnapshot`.

- [ ] **Step 1: Write failing calculation tests**

```ts
it("calculates investment gain", () => {
  expect(calculateHolding({ ...holding, quantity: 10, averagePurchasePrice: 100, currentPrice: 125 })).toEqual({ totalCost: 1000, currentValue: 1250, unrealizedGainLoss: 250 });
});

it("subtracts liabilities from assets", () => {
  expect(calculateNetWorth(accounts)).toEqual({ assets: 500000, liabilities: 80000, netWorth: 420000 });
});
```

- [ ] **Step 2: Verify red, implement rules, and verify green**

Run: `pnpm test src/features/finance`  
Expected: FAIL before implementation.

Round calculated money to two decimal places with `roundMoney` before returning domain results. Only Expense records contribute to spending. Category percentages divide by monthly expenses and return 0 for an empty month. Month comparison returns `null` when the previous month has no data.

Run: `pnpm test src/features/finance && pnpm typecheck`  
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/features/finance
git commit -m "feat: add finance calculations and selectors"
```

### Task 2: Build account, transaction, and analytics workflows

**Files:**
- Create: `src/features/finance/forms/account-form.tsx`, `transaction-form.tsx`
- Create: `src/features/finance/components/accounts-list.tsx`, `transactions-table.tsx`, `transaction-filters.tsx`, `spending-overview.tsx`
- Create: `src/features/finance/components/transactions.test.tsx`

**Interfaces:**
- Consumes: finance selectors and `useWorkspace()`.
- Produces: account CRUD, transaction CRUD/search/filter, and spending charts.

- [ ] **Step 1: Write failing CRUD and deletion-rule tests**

```tsx
it("blocks deletion of an account referenced by transactions", async () => {
  const { user } = renderWithWorkspace(<AccountsList />);
  await user.click(screen.getByRole("button", { name: /delete everyday bank/i }));
  expect(screen.getByText(/reassign or remove its transactions/i)).toBeVisible();
});
```

- [ ] **Step 2: Verify red and implement workflows**

Run: `pnpm test src/features/finance/components/transactions.test.tsx`  
Expected: FAIL before implementation.

Search description and notes case-insensitively. Filters support date range, type, category, and account. Desktop uses a compact table; mobile uses stacked cards.

- [ ] **Step 3: Verify and commit**

Run: `pnpm test src/features/finance && pnpm typecheck && pnpm build`  
Expected: PASS.

```bash
git add src/features/finance
git commit -m "feat: add transactions and spending analytics"
```

### Task 3: Build investments and net-worth views

**Files:**
- Create: `src/features/finance/forms/holding-form.tsx`
- Create: `src/features/finance/components/investments-list.tsx`, `net-worth-card.tsx`, `net-worth-chart.tsx`, `save-net-worth-snapshot.tsx`
- Create: `src/features/finance/components/investments-net-worth.test.tsx`

**Interfaces:**
- Consumes: holding and net-worth calculations.
- Produces: holding CRUD, account totals, and historical snapshot chart.

- [ ] **Step 1: Write failing value-display test**

```tsx
it("shows total cost, current value, and gain loss", () => {
  renderWithWorkspace(<InvestmentsList />);
  expect(screen.getByText("Total cost")).toBeVisible();
  expect(screen.getByText("Current value")).toBeVisible();
  expect(screen.getByText("Unrealized gain/loss")).toBeVisible();
});
```

- [ ] **Step 2: Verify red, implement, and verify green**

Run: `pnpm test src/features/finance/components/investments-net-worth.test.tsx`  
Expected: FAIL before implementation.

Use manual prices only. Derive current assets, liabilities, and net worth live. Provide a “Save snapshot” action that stores the current dated asset, liability, and net-worth totals; show stored snapshots in the historical line chart.

Run: `pnpm test src/features/finance && pnpm typecheck`  
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/features/finance
git commit -m "feat: add investments and net worth"
```

### Task 4: Implement isolated CSV and XLSX parsing

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`
- Create: `src/features/finance/import/types.ts`, `file-parsers.ts`, `mapping.ts`, `validation.ts`
- Create: `src/features/finance/import/file-parsers.test.ts`, `validation.test.ts`
- Create: `src/test/fixtures/transactions.csv`, `src/test/factories/import-files.ts`

**Interfaces:**
- Consumes: `File`/`ArrayBuffer`, transaction schema, existing accounts.
- Produces: `parseTransactionFile(file): Promise<RawImportTable>`, `validateMappedRows(table, mapping, context): ImportValidationResult`, `makeCsvFile(rows): File`, `makeXlsxFile(rows): Promise<File>`, `transactionFixtureRows`, and `mixedTransactionRows` (one valid and one invalid record).

- [ ] **Step 1: Install parsers and write failing fixture tests**

Run: `pnpm add papaparse exceljs && pnpm add -D @types/papaparse`

```ts
it.each([makeCsvFile, makeXlsxFile])("normalizes CSV and XLSX into headers and rows", async (makeFile) => {
  const file = await makeFile(transactionFixtureRows);
  const table = await parseTransactionFile(file);
  expect(table.headers).toEqual(expect.arrayContaining(["Date", "Description", "Amount"]));
  expect(table.rows).toHaveLength(3);
});
```

- [ ] **Step 2: Verify red and implement parsers**

Run: `pnpm test src/features/finance/import/file-parsers.test.ts`  
Expected: FAIL before implementation.

Reject extensions and MIME types outside CSV/XLSX, empty sheets, and files over 5 MB. Read only the first workbook sheet. Normalize cells to strings without mutating canonical transactions.

- [ ] **Step 3: Implement mapping validation**

Required mapped fields are date, description, amount, type, category, and account. If account is absent, require a selected destination account. Return `{ validRows, invalidRows }`, where each invalid row includes row number and field-specific messages.

- [ ] **Step 4: Verify and commit**

Run: `pnpm test src/features/finance/import && pnpm typecheck`  
Expected: PASS for valid files, malformed dates, unknown accounts, invalid categories, negative amounts, and mixed valid/invalid rows.

```bash
git add package.json pnpm-lock.yaml src/features/finance/import src/test/fixtures src/test/factories/import-files.ts
git commit -m "feat: add transaction file parsing and validation"
```

### Task 5: Build import wizard and canonical import confirmation

**Files:**
- Create: `src/features/finance/import/import-wizard.tsx`, `upload-step.tsx`, `preview-step.tsx`, `mapping-step.tsx`, `validation-step.tsx`, `confirm-step.tsx`
- Create: `src/features/finance/import/import-wizard.test.tsx`

**Interfaces:**
- Consumes: parser and validation pipeline.
- Produces: Upload → Preview → Map → Validate → Import workflow that commits valid rows only after confirmation.

- [ ] **Step 1: Write failing mixed-row test**

```tsx
it("imports only confirmed valid rows", async () => {
  const workspace = makeWorkspace();
  const initialCount = workspace.transactions.length;
  const { user, repository } = renderWithWorkspace(<ImportWizard />, workspace);
  await user.upload(screen.getByLabelText("Transaction file"), makeCsvFile(mixedTransactionRows));
  await user.click(screen.getByRole("button", { name: "Continue to mapping" }));
  for (const field of ["Date", "Description", "Amount", "Type", "Category", "Account"]) {
    await user.selectOptions(screen.getByLabelText(`${field} column`), field);
  }
  await user.click(screen.getByRole("button", { name: "Validate rows" }));
  expect(screen.getByText("1 valid row")).toBeVisible();
  expect(screen.getByText("1 invalid row")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Import 1 transaction" }));
  expect(repository.load().transactions).toHaveLength(initialCount + 1);
});
```

- [ ] **Step 2: Verify red, implement the state machine, and verify green**

Run: `pnpm test src/features/finance/import/import-wizard.test.tsx`  
Expected: FAIL before implementation.

Back navigation preserves uploaded data and mapping. Import stays disabled until validation has at least one valid row and the user has reviewed invalid rows.

Run: `pnpm test src/features/finance/import && pnpm typecheck`  
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/features/finance/import
git commit -m "feat: build safe transaction import wizard"
```

### Task 6: Assemble Finance and complete Home summary

**Files:**
- Modify: `src/app/finance/page.tsx`, `src/app/page.tsx`
- Create: `src/features/finance/finance-dashboard.tsx`, `finance-dashboard.test.tsx`
- Create: `src/features/home/finance-snapshot.tsx`, `finance-snapshot.test.tsx`
- Modify: `src/features/home/home.selectors.ts`, `summary-provider.ts`, matching tests
- Create: `e2e/finance.spec.ts`, `e2e/transaction-import.spec.ts`

**Interfaces:**
- Consumes: all finance components and existing Home view/provider contract.
- Produces: complete Finance route, live Home finance card, and health/finance-aware brief.

- [ ] **Step 1: Write failing Home finance summary test**

```ts
it("mentions today's spending and largest category", () => {
  const result = deterministicSummaryProvider.generate(selectHomeDailyView(workspace, now));
  expect(result.text).toMatch(/฿620/);
  expect(result.text).toMatch(/food/i);
});
```

- [ ] **Step 2: Verify red and integrate Finance**

Run: `pnpm test src/features/home/summary-provider.test.ts`  
Expected: FAIL before finance integration.

Assemble overview, transactions, import, investments, and net-worth sections. Replace Home's finance empty state and add finance facts to the deterministic summary without advice.

- [ ] **Step 3: Run finance verification**

Run: `pnpm test src/features/finance src/features/home && pnpm typecheck && pnpm build`  
Expected: PASS.

Run: `pnpm test:e2e e2e/finance.spec.ts e2e/transaction-import.spec.ts`  
Expected: CRUD, filters, import, calculations, reload persistence, and mobile records pass.

- [ ] **Step 4: Commit and push**

```bash
git add src/app src/features/finance src/features/home e2e
git commit -m "feat: complete Finance and Home insights"
git push -u origin feat/personalos-mvp
```
