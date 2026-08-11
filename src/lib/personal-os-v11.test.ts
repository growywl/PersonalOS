import { describe, expect, it } from "vitest";

import {
  addWater,
  confirmTransfer,
  createBottlePreset,
  defaultPreferences,
  financeSummary,
  homeSnapshot,
  linkReimbursement,
  migratePersonalData,
  seedData,
  suggestInternalTransfers,
  type PersonalData,
} from "@/lib/personal-os-v11";
import { LocalPersonalOSRepository } from "@/lib/personal-os-repository";

describe("PersonalOS v1.1 health", () => {
  it("defaults water to 3000 ml and steps to 10,000", () => {
    expect(defaultPreferences()).toMatchObject({ waterTarget: 3000, stepTarget: 10_000 });
  });

  it("supports custom targets, timestamped quick-add, and bottle presets", () => {
    const base = seedData(new Date("2026-08-11T08:00:00+07:00"));
    const preset = createBottlePreset(base, "My Bottle", 750);
    const customized = { ...preset, preferences: { ...preset.preferences, waterTarget: 3400, stepTarget: 12_000 } };
    const next = addWater(customized, 500, "2026-08-11T09:12:00+07:00");
    expect(next.preferences).toMatchObject({ waterTarget: 3400, stepTarget: 12_000 });
    expect(next.preferences.bottlePresets.at(-1)).toMatchObject({ name: "My Bottle", amount: 750 });
    expect(next.waterLogs.at(-1)).toMatchObject({ amount: 500, timestamp: "2026-08-11T09:12:00+07:00" });
  });

  it("migrates legacy step records to manual while preserving local data", () => {
    const legacy = {
      water: 1250,
      waterTarget: 2000,
      steps: [6000, 7000],
      stepTarget: 8000,
      sleep: { hours: 7, quality: 4 },
      tasks: [], goals: [], meals: [], labs: [], transactions: [],
    };
    const next = migratePersonalData(legacy, new Date("2026-08-11T08:00:00+07:00"));
    expect(next.preferences).toMatchObject({ waterTarget: 3000, stepTarget: 10_000 });
    expect(next.waterLogs).toHaveLength(1);
    expect(next.dailySteps.every((record) => record.source === "manual")).toBe(true);
    expect(next.sleep.source).toBe("manual");
  });
});

describe("PersonalOS v1.1 finance interpretation", () => {
  const ledger = (): PersonalData => ({
    ...seedData(new Date("2026-08-11T08:00:00+07:00")),
    transactions: [
      { id: "out", date: "2026-08-11", description: "Transfer to savings", amount: 5000, type: "Expense", category: "Other", account: "Everyday Bank" },
      { id: "in", date: "2026-08-11", description: "Transfer received", amount: 5000, type: "Income", category: "Other", account: "Savings" },
      { id: "meal", date: "2026-08-10", description: "Restaurant", amount: 800, type: "Expense", category: "Food", account: "Everyday Bank" },
      { id: "friend", date: "2026-08-11", description: "Friend share", amount: 600, type: "Income", category: "Other", account: "Everyday Bank" },
      { id: "salary", date: "2026-08-01", description: "Salary", amount: 40_000, type: "Income", category: "Salary", account: "Everyday Bank" },
    ],
    interpretations: [], reimbursementLinks: [],
  });

  it("suggests matching opposite-direction transfers without changing the raw ledger", () => {
    const data = ledger();
    const suggestions = suggestInternalTransfers(data.transactions);
    expect(suggestions[0]).toMatchObject({ expenseTransactionId: "out", incomeTransactionId: "in" });
    expect(data.transactions).toHaveLength(5);
  });

  it("excludes confirmed transfers and adjusts reimbursements", () => {
    const linked = linkReimbursement(confirmTransfer(ledger(), "out", "in"), "meal", "friend", 600);
    expect(financeSummary(linked)).toEqual({
      rawInflow: 45_600,
      rawOutflow: 5_800,
      trueIncome: 40_000,
      actualSpending: 200,
      internalTransfersExcluded: 10_000,
      reimbursements: 600,
      netCashflow: 39_800,
    });
  });

  it("feeds interpreted health and finance values to Home", () => {
    const linked = linkReimbursement(confirmTransfer(ledger(), "out", "in"), "meal", "friend", 600);
    const snapshot = homeSnapshot(linked, new Date("2026-08-11T12:00:00+07:00"));
    expect(snapshot.finance).toMatchObject({ actualSpendingMonth: 200, trueIncome: 40_000, adjustments: 10_600 });
    expect(snapshot.health.stepTarget).toBe(10_000);
    expect(snapshot.health.waterTarget).toBe(3000);
  });
});

describe("v1.1 persistence migration", () => {
  it("loads the legacy key, migrates it, and saves the versioned schema", () => {
    const values = new Map<string, string>();
    const storage: Storage = {
      get length() { return values.size; },
      clear: () => values.clear(),
      getItem: (key) => values.get(key) ?? null,
      key: (index) => [...values.keys()][index] ?? null,
      removeItem: (key) => { values.delete(key); },
      setItem: (key, value) => { values.set(key, value); },
    };
    storage.setItem("personalos.mvp.v1", JSON.stringify({ ...seedData(), water: 900, waterLogs: undefined, schemaVersion: undefined }));
    const repository = new LocalPersonalOSRepository(storage, () => new Date("2026-08-11T08:00:00+07:00"));
    const loaded = repository.load();
    expect(loaded.schemaVersion).toBe(2);
    expect(loaded.waterLogs.reduce((sum, item) => sum + item.amount, 0)).toBe(900);
    expect(storage.getItem("personalos.workspace.v2")).not.toBeNull();
  });
});
