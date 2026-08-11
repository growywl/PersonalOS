# PersonalOS MVP

A calm, local-first personal dashboard for daily tasks, health, finances, and goals.

## Run locally

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Included now

- Responsive Home, Health, Finance, and Goals & Tasks destinations
- Deterministic daily summary using current dashboard data
- Task creation and completion
- Water quick-add, meal logging, lab entry, and health trends
- Transaction creation, deletion, search, filtering, and CSV/XLSX import validation
- Spending, investments, accounts, net worth, and goal progress views
- Browser persistence through `localStorage`

This first version intentionally has no sign-in or remote database. We can replace the local storage boundary with Supabase as the product develops.

## Quality commands

```bash
pnpm typecheck
pnpm test
pnpm lint
pnpm build
```
