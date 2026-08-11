# PersonalOS MVP Implementation Plan Index

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the approved PersonalOS local-first MVP through five independently testable increments.

**Architecture:** Build a typed Next.js application around pure domain modules, a versioned workspace repository, and a single React workspace provider. Each feature plan extends the same canonical workspace and integrates its compact selectors into Home.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, Zod, React Hook Form, Recharts, Papa Parse, ExcelJS, Vitest, Testing Library, Playwright, pnpm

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

## Execution Order

1. [Foundation and App Shell](./2026-08-11-personalos-foundation-plan.md)
2. [Goals, Tasks, and Home Core](./2026-08-11-personalos-goals-tasks-home-plan.md)
3. [Health Dashboard](./2026-08-11-personalos-health-plan.md)
4. [Finance Dashboard and Transaction Import](./2026-08-11-personalos-finance-plan.md)
5. [Cross-Domain Polish and Release Verification](./2026-08-11-personalos-polish-plan.md)

Each plan must finish with a working application and a clean test run before the next plan begins.

## Spec Coverage Check

| Approved requirement | Owning plan |
|---|---|
| Next.js foundation, typed records, local persistence, reset, responsive shell | Foundation |
| Goal CRUD, task CRUD/views, Home tasks and goal progress, provider interface | Goals, Tasks, and Home Core |
| Labs, steps, water, meals, sleep, targets, trends, Home health snapshot | Health Dashboard |
| Transaction CRUD/search/filter, CSV/XLSX import, spending, holdings, accounts, net worth, Home finance snapshot | Finance Dashboard and Import |
| Quick Add, resilience, empty/loading/error states, accessibility, release smoke suite | Cross-Domain Polish |

No approved requirement remains without an implementation owner.
