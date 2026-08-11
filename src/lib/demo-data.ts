export type Section = "home" | "health" | "finance" | "goals";
export type TaskStatus = "Todo" | "In Progress" | "Completed";
export type Priority = "Low" | "Medium" | "High";

export interface Task {
  id: string;
  title: string;
  due: "Today" | "Tomorrow" | "This week";
  time?: string;
  priority: Priority;
  status: TaskStatus;
  goalId?: string;
}

export interface Goal {
  id: string;
  title: string;
  category: "Health" | "Finance" | "Education";
  progress: number;
  deadline: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: "Income" | "Expense";
  category: string;
  account: string;
}

export interface LabResult {
  id: string;
  test: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  date: string;
}

export interface PersonalData {
  tasks: Task[];
  goals: Goal[];
  water: number;
  waterTarget: number;
  steps: number[];
  stepTarget: number;
  sleep: { hours: number; quality: number };
  meals: string[];
  labs: LabResult[];
  transactions: Transaction[];
}

const isoDay = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

export const seedData: PersonalData = {
  tasks: [
    { id: "t1", title: "Review capstone outline", due: "Today", time: "09:30", priority: "High", status: "Todo", goalId: "g3" },
    { id: "t2", title: "30-minute afternoon walk", due: "Today", time: "17:30", priority: "Medium", status: "Todo", goalId: "g1" },
    { id: "t3", title: "Pay internet bill", due: "Today", time: "20:00", priority: "Medium", status: "Completed", goalId: "g2" },
    { id: "t4", title: "Read research paper", due: "Today", priority: "Low", status: "In Progress", goalId: "g3" },
    { id: "t5", title: "Schedule annual blood test", due: "Tomorrow", priority: "High", status: "Todo", goalId: "g1" },
    { id: "t6", title: "Review monthly budget", due: "This week", priority: "Medium", status: "Todo", goalId: "g2" },
  ],
  goals: [
    { id: "g1", title: "LDL below 100 mg/dL", category: "Health", progress: 65, deadline: "30 Sep" },
    { id: "g2", title: "Save ฿300,000", category: "Finance", progress: 47, deadline: "31 Dec" },
    { id: "g3", title: "Complete capstone", category: "Education", progress: 72, deadline: "22 Aug" },
  ],
  water: 1250,
  waterTarget: 2000,
  steps: [6200, 8100, 7350, 9200, 7800, 8400, 6420],
  stepTarget: 8000,
  sleep: { hours: 7.4, quality: 4 },
  meals: ["Breakfast · Greek yogurt, banana and almonds", "Lunch · Chicken rice bowl with vegetables"],
  labs: [
    { id: "l1", test: "LDL", value: 200, unit: "mg/dL", min: 0, max: 100, date: "2026-02-16" },
    { id: "l2", test: "LDL", value: 174, unit: "mg/dL", min: 0, max: 100, date: "2026-07-28" },
    { id: "l3", test: "HDL", value: 80, unit: "mg/dL", min: 40, max: 100, date: "2026-07-28" },
  ],
  transactions: [
    { id: "x1", date: isoDay(), description: "Lunch at Sarnies", amount: 320, type: "Expense", category: "Food", account: "Everyday Bank" },
    { id: "x2", date: isoDay(), description: "BTS top-up", amount: 300, type: "Expense", category: "Transportation", account: "Everyday Bank" },
    { id: "x3", date: isoDay(-1), description: "Grocery market", amount: 1280, type: "Expense", category: "Food", account: "Credit Card" },
    { id: "x4", date: isoDay(-2), description: "Online course", amount: 2400, type: "Expense", category: "Education", account: "Credit Card" },
    { id: "x5", date: isoDay(-4), description: "Monthly salary", amount: 85000, type: "Income", category: "Salary", account: "Everyday Bank" },
    { id: "x6", date: isoDay(-5), description: "Internet bill", amount: 690, type: "Expense", category: "Bills", account: "Everyday Bank" },
  ],
};

export const accounts = [
  { name: "Everyday Bank", type: "Bank", value: 284500 },
  { name: "Investment Portfolio", type: "Investment", value: 1098000 },
  { name: "Home", type: "Property", value: 3200000 },
  { name: "Credit Card", type: "Liability", value: -62400 },
  { name: "Home Loan", type: "Liability", value: -2290000 },
];

export const investments = [
  { asset: "Vanguard S&P 500 ETF", ticker: "VOO", type: "ETF", cost: 420000, value: 486500 },
  { asset: "Bitcoin", ticker: "BTC", type: "Crypto", cost: 180000, value: 205600 },
  { asset: "Global Equity Fund", ticker: "", type: "Fund", cost: 375000, value: 405900 },
];

export const categories = ["Food", "Transportation", "Shopping", "Entertainment", "Bills", "Health", "Education", "Travel", "Salary", "Investment", "Other"];

export const formatTHB = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(value).replace("THB", "฿");
