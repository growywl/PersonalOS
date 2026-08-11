import { z } from "zod";

export type Section = "home" | "health" | "finance" | "goals";
export type HealthSource = "manual" | "apple_health";
export type TaskStatus = "Todo" | "In Progress" | "Completed";
export type Priority = "Low" | "Medium" | "High";
export type GoalCategory = "Health" | "Finance" | "Education";

export interface Task { id: string; title: string; due: "Today" | "Tomorrow" | "This week"; time?: string; priority: Priority; status: TaskStatus; goalId?: string }
export interface Goal { id: string; title: string; category: GoalCategory; description: string; targetValue?: number; currentValue?: number; unit?: string; deadline: string; progressMode: "manual" | "calculated"; progress: number; status: "Active" | "Completed" | "Paused" }
export interface Transaction { id: string; date: string; description: string; amount: number; type: "Income" | "Expense"; category: string; account: string }
export interface LabResult { id: string; test: string; value: number; unit: string; min: number; max: number; date: string }
export interface WaterLog { id: string; amount: number; timestamp: string; source: "manual" }
export interface DailySteps { id: string; date: string; steps: number; source: HealthSource }
export interface BottlePreset { id: string; name: string; amount: number }
export interface TransactionInterpretation { transactionId: string; classification: "normal_income" | "normal_expense" | "internal_transfer" | "reimbursement"; status: "suspected" | "confirmed" | "rejected"; pairedTransactionId?: string }
export interface ReimbursementLink { id: string; expenseTransactionId: string; incomeTransactionId: string; amount: number; status: "confirmed" }
export interface PersonalData {
  schemaVersion: 2;
  tasks: Task[]; goals: Goal[];
  preferences: { waterTarget: number; stepTarget: number; bottlePresets: BottlePreset[] };
  waterLogs: WaterLog[]; dailySteps: DailySteps[];
  sleep: { hours: number; quality: number; source: HealthSource };
  meals: string[]; labs: LabResult[]; transactions: Transaction[];
  interpretations: TransactionInterpretation[]; reimbursementLinks: ReimbursementLink[];
}

const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const isoDay = (date: Date, offset = 0) => { const next = new Date(date); next.setDate(next.getDate() + offset); return next.toISOString().slice(0, 10); };
export const defaultPreferences = () => ({ waterTarget: 3000, stepTarget: 10_000, bottlePresets: [{ id: "bottle-750", name: "My Bottle", amount: 750 }] });

export const seedData = (now = new Date()): PersonalData => ({
  schemaVersion: 2,
  tasks: [
    { id: "t1", title: "Review capstone outline", due: "Today", time: "09:30", priority: "High", status: "Todo", goalId: "g3" },
    { id: "t2", title: "30-minute afternoon walk", due: "Today", time: "17:30", priority: "Medium", status: "Todo", goalId: "g1" },
    { id: "t3", title: "Pay internet bill", due: "Today", time: "20:00", priority: "Medium", status: "Completed", goalId: "g2" },
    { id: "t4", title: "Read research paper", due: "Today", priority: "Low", status: "In Progress", goalId: "g3" },
    { id: "t5", title: "Schedule annual blood test", due: "Tomorrow", priority: "High", status: "Todo", goalId: "g1" },
    { id: "t6", title: "Review monthly budget", due: "This week", priority: "Medium", status: "Todo", goalId: "g2" },
  ],
  goals: [
    { id: "g1", title: "LDL below 100 mg/dL", category: "Health", description: "Improve heart-health markers", targetValue: 100, currentValue: 174, unit: "mg/dL", deadline: "2026-09-30", progressMode: "manual", progress: 65, status: "Active" },
    { id: "g2", title: "Save ฿300,000", category: "Finance", description: "Build the year-end savings reserve", targetValue: 300000, currentValue: 141000, unit: "฿", deadline: "2026-12-31", progressMode: "calculated", progress: 47, status: "Active" },
    { id: "g3", title: "Complete capstone", category: "Education", description: "Finish the final research capstone", targetValue: 100, currentValue: 72, unit: "%", deadline: "2026-08-22", progressMode: "calculated", progress: 72, status: "Active" },
  ],
  preferences: defaultPreferences(),
  waterLogs: [{ id: "w1", amount: 1250, timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9).toISOString(), source: "manual" }],
  dailySteps: [6200, 8100, 7350, 9200, 7800, 8400, 6420].map((steps, index) => ({ id: `s${index}`, date: isoDay(now, index - 6), steps, source: "manual" })),
  sleep: { hours: 7.4, quality: 4, source: "manual" },
  meals: ["Breakfast · Greek yogurt, banana and almonds", "Lunch · Chicken rice bowl with vegetables"],
  labs: [
    { id: "l1", test: "LDL", value: 200, unit: "mg/dL", min: 0, max: 100, date: "2026-02-16" },
    { id: "l2", test: "LDL", value: 174, unit: "mg/dL", min: 0, max: 100, date: "2026-07-28" },
    { id: "l3", test: "HDL", value: 80, unit: "mg/dL", min: 40, max: 100, date: "2026-07-28" },
  ],
  transactions: [
    { id: "x1", date: isoDay(now), description: "Lunch at Sarnies", amount: 320, type: "Expense", category: "Food", account: "Everyday Bank" },
    { id: "x2", date: isoDay(now), description: "BTS top-up", amount: 300, type: "Expense", category: "Transportation", account: "Everyday Bank" },
    { id: "x3", date: isoDay(now, -1), description: "Grocery market", amount: 1280, type: "Expense", category: "Food", account: "Credit Card" },
    { id: "x4", date: isoDay(now, -2), description: "Online course", amount: 2400, type: "Expense", category: "Education", account: "Credit Card" },
    { id: "x5", date: isoDay(now, -4), description: "Monthly salary", amount: 85000, type: "Income", category: "Salary", account: "Everyday Bank" },
    { id: "x6", date: isoDay(now, -5), description: "Internet bill", amount: 690, type: "Expense", category: "Bills", account: "Everyday Bank" },
  ],
  interpretations: [], reimbursementLinks: [],
});

const finitePositive = (value: unknown, fallback: number) => typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback;
const goalCategories = new Set<GoalCategory>(["Health", "Finance", "Education"]);
export function migratePersonalData(input: unknown, now = new Date()): PersonalData {
  if (!input || typeof input !== "object") return seedData(now);
  const old = input as Record<string, unknown>;
  if (old.schemaVersion === 2 && Array.isArray(old.waterLogs) && Array.isArray(old.dailySteps)) return personalDataSchema.parse(old);
  const fallback = seedData(now);
  const tasks = Array.isArray(old.tasks) ? old.tasks as Task[] : fallback.tasks;
  const legacyGoals = Array.isArray(old.goals) ? old.goals as Array<Partial<Goal> & Pick<Goal, "id" | "title" | "category">> : fallback.goals;
  const goals = legacyGoals.filter((goal) => goalCategories.has(goal.category)).map((goal) => ({
    id: goal.id, title: goal.title, category: goal.category, description: goal.description ?? "", targetValue: goal.targetValue, currentValue: goal.currentValue, unit: goal.unit,
    deadline: goal.deadline ?? "", progressMode: goal.progressMode ?? "manual", progress: goal.progress ?? 0, status: goal.status ?? "Active",
  })) as Goal[];
  const legacyWater = finitePositive(old.water, 0);
  const legacySteps = Array.isArray(old.steps) ? old.steps.map(Number).filter(Number.isFinite) : [];
  const rawSleep = old.sleep && typeof old.sleep === "object" ? old.sleep as { hours?: number; quality?: number; source?: HealthSource } : fallback.sleep;
  return {
    schemaVersion: 2, tasks, goals,
    preferences: {
      waterTarget: old.waterTarget === 2000 ? 3000 : finitePositive(old.waterTarget, 3000),
      stepTarget: old.stepTarget === 8000 ? 10_000 : finitePositive(old.stepTarget, 10_000),
      bottlePresets: defaultPreferences().bottlePresets,
    },
    waterLogs: legacyWater ? [{ id: uid(), amount: legacyWater, timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9).toISOString(), source: "manual" }] : [],
    dailySteps: legacySteps.map((steps, index) => ({ id: uid(), date: isoDay(now, index - legacySteps.length + 1), steps, source: "manual" })),
    sleep: { hours: rawSleep.hours ?? 0, quality: rawSleep.quality ?? 0, source: rawSleep.source ?? "manual" },
    meals: Array.isArray(old.meals) ? old.meals as string[] : [], labs: Array.isArray(old.labs) ? old.labs as LabResult[] : [], transactions: Array.isArray(old.transactions) ? old.transactions as Transaction[] : [],
    interpretations: [], reimbursementLinks: [],
  };
}

export const personalDataSchema = z.custom<PersonalData>((value) => {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<PersonalData>;
  return data.schemaVersion === 2 && Array.isArray(data.tasks) && Array.isArray(data.goals) && Array.isArray(data.waterLogs) && Array.isArray(data.dailySteps) && Array.isArray(data.transactions) && !!data.preferences;
}, "Invalid PersonalOS workspace");

export const addWater = (data: PersonalData, amount: number, timestamp = new Date().toISOString()): PersonalData => {
  if (!Number.isFinite(amount) || amount <= 0) return data;
  return { ...data, waterLogs: [...data.waterLogs, { id: uid(), amount: Math.round(amount), timestamp, source: "manual" }] };
};
export const createBottlePreset = (data: PersonalData, name: string, amount: number): PersonalData => ({ ...data, preferences: { ...data.preferences, bottlePresets: [...data.preferences.bottlePresets, { id: uid(), name: name.trim(), amount: Math.round(amount) }] } });
export const waterTotalForDay = (data: PersonalData, day: string) => data.waterLogs.filter((log) => log.timestamp.slice(0, 10) === day).reduce((sum, log) => sum + log.amount, 0);
export const todaySteps = (data: PersonalData, day: string) => data.dailySteps.find((record) => record.date === day)?.steps ?? 0;
export const stepAverage = (data: PersonalData) => Math.round(data.dailySteps.slice(-7).reduce((sum, item) => sum + item.steps, 0) / Math.max(1, data.dailySteps.slice(-7).length));
export const setTodaySteps = (data: PersonalData, steps: number, day: string): PersonalData => ({ ...data, dailySteps: data.dailySteps.some((item) => item.date === day) ? data.dailySteps.map((item) => item.date === day ? { ...item, steps: Math.max(0, Math.round(steps)), source: "manual" } : item) : [...data.dailySteps, { id: uid(), date: day, steps: Math.max(0, Math.round(steps)), source: "manual" }] });
export const goalProgress = (goal: Goal) => goal.progressMode === "calculated" && goal.targetValue && goal.targetValue > 0 ? Math.min(100, Math.max(0, Math.round(((goal.currentValue ?? 0) / goal.targetValue) * 100))) : Math.min(100, Math.max(0, goal.progress));

const dayDistance = (a: string, b: string) => Math.abs(new Date(`${a}T00:00:00`).getTime() - new Date(`${b}T00:00:00`).getTime()) / 86_400_000;
export function suggestInternalTransfers(transactions: Transaction[]) {
  const suggestions: Array<{ expenseTransactionId: string; incomeTransactionId: string; confidence: number }> = [];
  for (const expense of transactions.filter((item) => item.type === "Expense")) for (const income of transactions.filter((item) => item.type === "Income")) {
    const tolerance = Math.max(10, expense.amount * .02);
    if (expense.account !== income.account && Math.abs(expense.amount - income.amount) <= tolerance && dayDistance(expense.date, income.date) <= 2) {
      const language = /transfer|โอน/i.test(`${expense.description} ${income.description}`);
      suggestions.push({ expenseTransactionId: expense.id, incomeTransactionId: income.id, confidence: language ? .96 : .78 });
    }
  }
  return suggestions.sort((a, b) => b.confidence - a.confidence);
}
export const confirmTransfer = (data: PersonalData, expenseId: string, incomeId: string): PersonalData => ({ ...data, interpretations: [...data.interpretations.filter((item) => item.transactionId !== expenseId && item.transactionId !== incomeId), { transactionId: expenseId, classification: "internal_transfer", status: "confirmed", pairedTransactionId: incomeId }, { transactionId: incomeId, classification: "internal_transfer", status: "confirmed", pairedTransactionId: expenseId }] });
export const rejectTransfer = (data: PersonalData, expenseId: string, incomeId: string): PersonalData => ({ ...data, interpretations: [...data.interpretations, { transactionId: expenseId, classification: "normal_expense", status: "rejected", pairedTransactionId: incomeId }, { transactionId: incomeId, classification: "normal_income", status: "rejected", pairedTransactionId: expenseId }] });
export const linkReimbursement = (data: PersonalData, expenseId: string, incomeId: string, amount: number): PersonalData => ({ ...data, reimbursementLinks: [...data.reimbursementLinks.filter((item) => item.expenseTransactionId !== expenseId || item.incomeTransactionId !== incomeId), { id: uid(), expenseTransactionId: expenseId, incomeTransactionId: incomeId, amount, status: "confirmed" }], interpretations: [...data.interpretations.filter((item) => item.transactionId !== incomeId), { transactionId: incomeId, classification: "reimbursement", status: "confirmed", pairedTransactionId: expenseId }] });

export function financeSummary(data: PersonalData) {
  const rawInflow = data.transactions.filter((item) => item.type === "Income").reduce((sum, item) => sum + item.amount, 0);
  const rawOutflow = data.transactions.filter((item) => item.type === "Expense").reduce((sum, item) => sum + item.amount, 0);
  const transferIds = new Set(data.interpretations.filter((item) => item.classification === "internal_transfer" && item.status === "confirmed").map((item) => item.transactionId));
  const reimbursementIncomeIds = new Set(data.reimbursementLinks.map((item) => item.incomeTransactionId));
  const reimbursementByExpense = new Map<string, number>();
  for (const link of data.reimbursementLinks) reimbursementByExpense.set(link.expenseTransactionId, (reimbursementByExpense.get(link.expenseTransactionId) ?? 0) + link.amount);
  const trueIncome = data.transactions.filter((item) => item.type === "Income" && !transferIds.has(item.id) && !reimbursementIncomeIds.has(item.id)).reduce((sum, item) => sum + item.amount, 0);
  const actualSpending = data.transactions.filter((item) => item.type === "Expense" && !transferIds.has(item.id)).reduce((sum, item) => sum + Math.max(0, item.amount - (reimbursementByExpense.get(item.id) ?? 0)), 0);
  const internalTransfersExcluded = data.transactions.filter((item) => transferIds.has(item.id)).reduce((sum, item) => sum + item.amount, 0);
  const reimbursements = data.reimbursementLinks.reduce((sum, item) => sum + item.amount, 0);
  return { rawInflow, rawOutflow, trueIncome, actualSpending, internalTransfersExcluded, reimbursements, netCashflow: rawInflow - rawOutflow };
}
export function homeSnapshot(data: PersonalData, now = new Date()) {
  const day = isoDay(now); const month = day.slice(0, 7); const totals = financeSummary(data);
  const monthData = { ...data, transactions: data.transactions.filter((item) => item.date.startsWith(month)) };
  const monthTotals = financeSummary(monthData);
  const todayData = { ...data, transactions: data.transactions.filter((item) => item.date === day) };
  const todayTotals = financeSummary(todayData);
  return { health: { steps: todaySteps(data, day), stepTarget: data.preferences.stepTarget, water: waterTotalForDay(data, day), waterTarget: data.preferences.waterTarget, stepAverage: stepAverage(data) }, finance: { actualSpendingToday: todayTotals.actualSpending, actualSpendingMonth: monthTotals.actualSpending, trueIncome: totals.trueIncome, adjustments: totals.internalTransfersExcluded + totals.reimbursements } };
}

export const accounts = [
  { name: "Everyday Bank", type: "Bank", value: 284500 }, { name: "Investment Portfolio", type: "Investment", value: 1098000 }, { name: "Home", type: "Property", value: 3200000 }, { name: "Credit Card", type: "Liability", value: -62400 }, { name: "Home Loan", type: "Liability", value: -2290000 },
];
export const investments = [{ asset: "Vanguard S&P 500 ETF", ticker: "VOO", type: "ETF", cost: 420000, value: 486500 }, { asset: "Bitcoin", ticker: "BTC", type: "Crypto", cost: 180000, value: 205600 }, { asset: "Global Equity Fund", ticker: "", type: "Fund", cost: 375000, value: 405900 }];
export const categories = ["Food", "Transportation", "Shopping", "Entertainment", "Bills", "Health", "Education", "Travel", "Salary", "Investment", "Other"];
export const formatTHB = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(value).replace("THB", "฿");
