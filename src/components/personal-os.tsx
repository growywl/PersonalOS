"use client";

import {
  Activity, ArrowDownRight, ArrowUpRight, Check, ChevronRight, Circle,
  Droplets, Footprints, HeartPulse, Home as HomeIcon, Moon, Plus, Search,
  Sparkles, Target, Trash2, Upload, Utensils, WalletCards, X,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import * as XLSX from "xlsx";

import {
  accounts, categories, formatTHB, investments, seedData,
  type Goal, type LabResult, type PersonalData, type Section, type Task, type Transaction,
} from "@/lib/demo-data";

const storageKey = "personalos.mvp.v1";
type ModalMode = "menu" | "task" | "water" | "transaction" | "lab" | "meal" | "import" | null;

const nav = [
  { id: "home" as const, label: "Home", icon: HomeIcon },
  { id: "health" as const, label: "Health", icon: HeartPulse },
  { id: "finance" as const, label: "Finance", icon: WalletCards },
  { id: "goals" as const, label: "Goals & Tasks", short: "Goals", icon: Target },
];

const uid = () => crypto.randomUUID();
const today = () => new Date().toISOString().slice(0, 10);
const pct = (value: number, target: number) => Math.min(100, Math.round((value / target) * 100));

function MiniBars({ values, target }: { values: number[]; target?: number }) {
  const max = Math.max(...values, target ?? 0, 1);
  return <div className="mini-bars" aria-label={`Seven-day trend: ${values.join(", ")}`} role="img">
    {values.map((value, index) => <i key={index} className={target && value >= target ? "hit" : ""} style={{ height: `${Math.max(16, (value / max) * 100)}%` }} />)}
  </div>;
}

function Progress({ value, tone = "health" }: { value: number; tone?: string }) {
  return <div className="progress" aria-label={`${value}% complete`}><i className={tone} style={{ width: `${value}%` }} /></div>;
}

function Metric({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: typeof Activity }) {
  return <article className="metric"><div className="metric-icon"><Icon size={17} /></div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>;
}

export function PersonalOS() {
  const [section, setSection] = useState<Section>("home");
  const [data, setData] = useState<PersonalData>(seedData);
  const [hydrated, setHydrated] = useState(false);
  const [modal, setModal] = useState<ModalMode>(null);
  const [taskView, setTaskView] = useState<"Today" | "Upcoming" | "Completed">("Today");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [importRows, setImportRows] = useState<Transaction[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);

  useEffect(() => {
    const hydrate = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) setData(JSON.parse(saved) as PersonalData);
      } catch {
        localStorage.removeItem(storageKey);
      } finally { setHydrated(true); }
    }, 0);
    return () => window.clearTimeout(hydrate);
  }, []);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKey, JSON.stringify(data)); }, [data, hydrated]);

  const todayTasks = data.tasks.filter((task) => task.due === "Today" && task.status !== "Completed");
  const todaySpend = data.transactions.filter((item) => item.date === today() && item.type === "Expense").reduce((sum, item) => sum + item.amount, 0);
  const monthSpend = data.transactions.filter((item) => item.type === "Expense").reduce((sum, item) => sum + item.amount, 0);
  const netWorth = accounts.reduce((sum, account) => sum + account.value, 0);
  const stepAverage = Math.round(data.steps.reduce((sum, value) => sum + value, 0) / data.steps.length);
  const topCategory = useMemo(() => {
    const totals = data.transactions.filter((item) => item.type === "Expense" && item.date === today()).reduce<Record<string, number>>((acc, item) => ({ ...acc, [item.category]: (acc[item.category] ?? 0) + item.amount }), {});
    return Object.entries(totals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  }, [data.transactions]);
  const summary = `You have ${todayTasks.length} tasks remaining. Your steps are ${data.steps.at(-1)! < stepAverage ? "below" : "above"} your seven-day average and you have logged ${data.water.toLocaleString()} ml of your ${data.waterTarget.toLocaleString()} ml water target. Spending today is ${formatTHB(todaySpend)}, mostly on ${topCategory.toLowerCase()}. Your Education goal is closest to its deadline.`;

  const updateTask = (id: string) => setData((current) => ({ ...current, tasks: current.tasks.map((task) => task.id === id ? { ...task, status: task.status === "Completed" ? "Todo" : "Completed" } : task) }));
  const removeTransaction = (id: string) => setData((current) => ({ ...current, transactions: current.transactions.filter((item) => item.id !== id) }));

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const task: Task = { id: uid(), title: String(form.get("title")), due: String(form.get("due")) as Task["due"], time: String(form.get("time") || "") || undefined, priority: String(form.get("priority")) as Task["priority"], status: "Todo", goalId: String(form.get("goalId") || "") || undefined };
    setData((current) => ({ ...current, tasks: [task, ...current.tasks] })); setModal(null);
  };
  const addTransaction = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const transaction: Transaction = { id: uid(), date: String(form.get("date")), description: String(form.get("description")), amount: Number(form.get("amount")), type: String(form.get("type")) as Transaction["type"], category: String(form.get("category")), account: String(form.get("account")) };
    setData((current) => ({ ...current, transactions: [transaction, ...current.transactions] })); setModal(null);
  };
  const addLab = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const lab: LabResult = { id: uid(), test: String(form.get("test")), value: Number(form.get("value")), unit: String(form.get("unit")), min: Number(form.get("min")), max: Number(form.get("max")), date: String(form.get("date")) };
    setData((current) => ({ ...current, labs: [lab, ...current.labs] })); setModal(null);
  };
  const addMeal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    setData((current) => ({ ...current, meals: [`${form.get("type")} · ${form.get("description")}`, ...current.meals] })); setModal(null);
  };

  const previewFile = async (file?: File) => {
    if (!file) return;
    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[workbook.SheetNames[0]], { defval: "" });
    const valid: Transaction[] = []; const errors: string[] = [];
    rows.forEach((row, index) => {
      const entries = Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase().trim(), value]));
      const amount = Math.abs(Number(entries.amount)); const description = String(entries.description || entries.memo || "").trim();
      if (!description || !Number.isFinite(amount) || amount <= 0) { errors.push(`Row ${index + 2}: description or amount is invalid.`); return; }
      const rawDate = entries.date instanceof Date ? entries.date : new Date(String(entries.date));
      valid.push({ id: uid(), date: Number.isNaN(rawDate.getTime()) ? today() : rawDate.toISOString().slice(0, 10), description, amount, type: String(entries.type).toLowerCase() === "income" ? "Income" : "Expense", category: String(entries.category || "Other"), account: String(entries.account || "Everyday Bank") });
    });
    setImportRows(valid); setImportErrors(errors);
  };

  const pageTitle = nav.find((item) => item.id === section)?.label ?? "Home";
  return <div className="app-frame">
    <aside className="sidebar">
      <button className="brand" onClick={() => setSection("home")}><span>p</span><b>PersonalOS</b></button>
      <nav aria-label="Primary navigation">{nav.map(({ id, label, icon: Icon }) => <button key={id} className={section === id ? "active" : ""} onClick={() => setSection(id)}><Icon size={18} /><span>{label}</span></button>)}</nav>
      <div className="sidebar-foot"><div className="avatar">GW</div><div><b>Grow</b><small>Personal workspace</small></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><span className="eyebrow">{new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}</span><h1>{section === "home" ? "Good morning, Grow" : pageTitle}</h1></div><button className="primary" onClick={() => setModal("menu")}><Plus size={16} /> Quick add</button></header>
      {!hydrated ? <div className="loading">Preparing your workspace…</div> : <>
        {section === "home" && <Home data={data} summary={summary} todayTasks={todayTasks} todaySpend={todaySpend} monthSpend={monthSpend} netWorth={netWorth} stepAverage={stepAverage} topCategory={topCategory} updateTask={updateTask} open={setModal} />}
        {section === "health" && <Health data={data} setData={setData} stepAverage={stepAverage} open={setModal} />}
        {section === "finance" && <Finance data={data} search={search} setSearch={setSearch} category={category} setCategory={setCategory} monthSpend={monthSpend} netWorth={netWorth} remove={removeTransaction} open={setModal} />}
        {section === "goals" && <Goals data={data} view={taskView} setView={setTaskView} updateTask={updateTask} open={setModal} />}
      </>}
    </main>

    <nav className="mobile-nav" aria-label="Mobile navigation">{nav.map(({ id, label, short, icon: Icon }) => <button key={id} className={section === id ? "active" : ""} onClick={() => setSection(id)}><Icon size={19} /><span>{short ?? label}</span></button>)}</nav>
    {modal && <Modal title={modal === "menu" ? "Quick add" : modal === "import" ? "Import transactions" : `Add ${modal}`} close={() => setModal(null)}>
      {modal === "menu" && <div className="quick-grid">{(["task", "water", "transaction", "meal", "lab", "import"] as ModalMode[]).map((mode) => <button key={mode} onClick={() => setModal(mode)}><Plus size={17} />{mode === "import" ? "Import file" : mode}</button>)}</div>}
      {modal === "task" && <form onSubmit={addTask} className="form"><label>Title<input name="title" required autoFocus /></label><div className="form-row"><label>Due<select name="due"><option>Today</option><option>Tomorrow</option><option>This week</option></select></label><label>Time<input name="time" type="time" /></label></div><div className="form-row"><label>Priority<select name="priority"><option>Low</option><option>Medium</option><option>High</option></select></label><label>Linked goal<select name="goalId"><option value="">No goal</option>{data.goals.map((goal) => <option value={goal.id} key={goal.id}>{goal.title}</option>)}</select></label></div><button className="primary" type="submit">Save task</button></form>}
      {modal === "water" && <div className="water-add"><p>Current: <b>{data.water.toLocaleString()} ml</b></p>{[250, 500].map((amount) => <button className="primary" key={amount} onClick={() => { setData((current) => ({ ...current, water: current.water + amount })); setModal(null); }}><Droplets size={16} /> +{amount} ml</button>)}</div>}
      {modal === "transaction" && <form onSubmit={addTransaction} className="form"><label>Description<input name="description" required autoFocus /></label><div className="form-row"><label>Amount<input name="amount" type="number" min="0.01" step="0.01" required /></label><label>Date<input name="date" type="date" defaultValue={today()} required /></label></div><div className="form-row"><label>Type<select name="type"><option>Expense</option><option>Income</option></select></label><label>Category<select name="category">{categories.map((item) => <option key={item}>{item}</option>)}</select></label></div><label>Account<select name="account"><option>Everyday Bank</option><option>Credit Card</option></select></label><button className="primary" type="submit">Save transaction</button></form>}
      {modal === "lab" && <form onSubmit={addLab} className="form"><div className="form-row"><label>Test name<input name="test" required /></label><label>Value<input name="value" type="number" step="0.01" required /></label></div><div className="form-row"><label>Unit<input name="unit" defaultValue="mg/dL" required /></label><label>Test date<input name="date" type="date" defaultValue={today()} required /></label></div><div className="form-row"><label>Reference min<input name="min" type="number" defaultValue="0" /></label><label>Reference max<input name="max" type="number" defaultValue="100" /></label></div><button className="primary" type="submit">Save lab result</button></form>}
      {modal === "meal" && <form onSubmit={addMeal} className="form"><label>Meal type<select name="type"><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select></label><label>Description<textarea name="description" required /></label><button className="primary" type="submit">Save meal</button></form>}
      {modal === "import" && <div className="import-flow"><label className="upload-zone"><Upload size={24} /><b>Choose CSV or XLSX</b><span>Rows are previewed and validated before import.</span><input type="file" accept=".csv,.xlsx" onChange={(event) => previewFile(event.target.files?.[0])} /></label>{(importRows.length > 0 || importErrors.length > 0) && <div className="preview"><b>{importRows.length} valid · {importErrors.length} need attention</b>{importRows.slice(0, 3).map((row) => <span key={row.id}>{row.description} · {formatTHB(row.amount)}</span>)}{importErrors.map((error) => <span className="error" key={error}>{error}</span>)}{importRows.length > 0 && <button className="primary" onClick={() => { setData((current) => ({ ...current, transactions: [...importRows, ...current.transactions] })); setImportRows([]); setImportErrors([]); setModal(null); }}>Import {importRows.length} transactions</button>}</div>}</div>}
    </Modal>}
  </div>;
}

function Home({ data, summary, todayTasks, todaySpend, monthSpend, netWorth, stepAverage, topCategory, updateTask, open }: { data: PersonalData; summary: string; todayTasks: Task[]; todaySpend: number; monthSpend: number; netWorth: number; stepAverage: number; topCategory: string; updateTask: (id: string) => void; open: (mode: ModalMode) => void }) {
  return <div className="page-stack"><section className="brief"><div className="brief-icon"><Sparkles size={19} /></div><div><span>AI Daily Brief</span><p>{summary}</p></div><button aria-label="Open daily brief"><ChevronRight size={18} /></button></section>
    <section><div className="section-head"><div><span className="eyebrow">Today</span><h2>Your day at a glance</h2></div></div><div className="metric-grid"><Metric label="Steps" value={data.steps.at(-1)!.toLocaleString()} note={`${pct(data.steps.at(-1)!, data.stepTarget)}% of daily target`} icon={Footprints} /><Metric label="Water" value={`${data.water.toLocaleString()} ml`} note={`${pct(data.water, data.waterTarget)}% of daily target`} icon={Droplets} /><Metric label="Last sleep" value={`${data.sleep.hours} hr`} note={`Quality ${data.sleep.quality} of 5`} icon={Moon} /><Metric label="Spent today" value={formatTHB(todaySpend)} note={`${topCategory} leads today`} icon={WalletCards} /></div></section>
    <div className="dashboard-grid"><section className="card span-7"><div className="card-head"><div><span className="eyebrow">Today&apos;s tasks</span><h3>{todayTasks.length} remaining</h3></div><button className="text-button" onClick={() => open("task")}><Plus size={15} /> Add</button></div><div className="task-list">{data.tasks.filter((task) => task.due === "Today").map((task) => <TaskRow key={task.id} task={task} goals={data.goals} toggle={updateTask} />)}</div></section>
      <section className="card span-5"><div className="card-head"><div><span className="eyebrow">Goal progress</span><h3>Active priorities</h3></div></div>{data.goals.map((goal) => <div className="goal-mini" key={goal.id}><div><i className={`dot ${goal.category.toLowerCase()}`} /><span>{goal.category}</span><b>{goal.progress}%</b></div><p>{goal.title}</p><Progress value={goal.progress} tone={goal.category.toLowerCase()} /></div>)}</section>
      <section className="card span-6"><div className="card-head"><div><span className="eyebrow">Health snapshot</span><h3>Recent rhythm</h3></div><Activity size={18} /></div><MiniBars values={data.steps} target={data.stepTarget} /><div className="inline-stats"><span><b>{stepAverage.toLocaleString()}</b> avg steps</span><span><b>{data.meals.length}</b> meals logged</span><span><b>{data.waterTarget - data.water} ml</b> water remaining</span></div></section>
      <section className="card span-6"><div className="card-head"><div><span className="eyebrow">Finance snapshot</span><h3>This month</h3></div><ArrowUpRight size={18} /></div><div className="finance-big"><strong>{formatTHB(monthSpend)}</strong><span>total spending</span></div><div className="inline-stats"><span><b>{formatTHB(netWorth)}</b> net worth</span><span><b>{topCategory}</b> largest category</span></div></section></div>
  </div>;
}

function TaskRow({ task, goals, toggle }: { task: Task; goals: Goal[]; toggle: (id: string) => void }) {
  const goal = goals.find((item) => item.id === task.goalId);
  return <div className={`task-row ${task.status === "Completed" ? "done" : ""}`}><button className="check" onClick={() => toggle(task.id)} aria-label={`${task.status === "Completed" ? "Reopen" : "Complete"} ${task.title}`}>{task.status === "Completed" ? <Check size={14} /> : <Circle size={15} />}</button><div><b>{task.title}</b><span>{task.time || task.due}{goal ? ` · ${goal.category}` : ""}</span></div><em className={task.priority.toLowerCase()}>{task.priority}</em></div>;
}

function Health({ data, setData, stepAverage, open }: { data: PersonalData; setData: React.Dispatch<React.SetStateAction<PersonalData>>; stepAverage: number; open: (mode: ModalMode) => void }) {
  return <div className="page-stack"><div className="metric-grid"><Metric label="Today's steps" value={data.steps.at(-1)!.toLocaleString()} note={`${pct(data.steps.at(-1)!, data.stepTarget)}% of target`} icon={Footprints} /><Metric label="Water" value={`${data.water.toLocaleString()} ml`} note={`${data.waterTarget.toLocaleString()} ml target`} icon={Droplets} /><Metric label="Last sleep" value={`${data.sleep.hours} hr`} note="7.1 hr seven-day average" icon={Moon} /><Metric label="Meals" value={`${data.meals.length} logged`} note="Nutrition kept simple" icon={Utensils} /></div>
    <div className="dashboard-grid"><section className="card span-7"><div className="card-head"><div><span className="eyebrow">Steps / day</span><h3>Seven-day movement</h3></div><button className="text-button" onClick={() => setData((current) => ({ ...current, steps: [...current.steps.slice(1), current.steps.at(-1)! + 1000] }))}>+1,000 demo</button></div><MiniBars values={data.steps} target={data.stepTarget} /><div className="inline-stats"><span><b>{stepAverage.toLocaleString()}</b> daily average</span><span><b>{data.stepTarget.toLocaleString()}</b> target</span></div></section>
      <section className="card span-5 water-card"><div className="card-head"><div><span className="eyebrow">Water</span><h3>{data.water.toLocaleString()} / {data.waterTarget.toLocaleString()} ml</h3></div><Droplets size={18} /></div><Progress value={pct(data.water, data.waterTarget)} /><div className="button-row">{[250, 500].map((amount) => <button key={amount} onClick={() => setData((current) => ({ ...current, water: current.water + amount }))}>+{amount} ml</button>)}</div></section>
      <section className="card span-7"><div className="card-head"><div><span className="eyebrow">Lab results</span><h3>Recent measurements</h3></div><button className="text-button" onClick={() => open("lab")}><Plus size={15} /> Add result</button></div><div className="lab-table"><div className="table-head"><span>Test</span><span>Value</span><span>Reference</span><span>Date</span></div>{data.labs.map((lab) => <div className="table-row" key={lab.id}><b>{lab.test}</b><span className={lab.value > lab.max ? "value-high" : "value-good"}>{lab.value} {lab.unit}</span><span>{lab.min}–{lab.max}</span><span>{lab.date}</span></div>)}</div></section>
      <section className="card span-5"><div className="card-head"><div><span className="eyebrow">Nutrition</span><h3>Today&apos;s meals</h3></div><button className="text-button" onClick={() => open("meal")}><Plus size={15} /> Log</button></div><div className="meal-list">{data.meals.map((meal) => <div key={meal}><Utensils size={15} /><span>{meal}</span></div>)}</div></section></div>
    <p className="disclaimer">PersonalOS summarizes the health values you record. It does not diagnose medical conditions.</p></div>;
}

function Finance({ data, search, setSearch, category, setCategory, monthSpend, netWorth, remove, open }: { data: PersonalData; search: string; setSearch: (value: string) => void; category: string; setCategory: (value: string) => void; monthSpend: number; netWorth: number; remove: (id: string) => void; open: (mode: ModalMode) => void }) {
  const filtered = data.transactions.filter((item) => item.description.toLowerCase().includes(search.toLowerCase()) && (category === "All" || item.category === category));
  const assets = accounts.filter((item) => item.value > 0).reduce((sum, item) => sum + item.value, 0); const liabilities = Math.abs(accounts.filter((item) => item.value < 0).reduce((sum, item) => sum + item.value, 0));
  return <div className="page-stack"><div className="metric-grid"><Metric label="Spending this month" value={formatTHB(monthSpend)} note="12% below last month" icon={ArrowDownRight} /><Metric label="Net worth" value={formatTHB(netWorth)} note="Assets less liabilities" icon={Activity} /><Metric label="Total assets" value={formatTHB(assets)} note={`${accounts.filter((a) => a.value > 0).length} accounts`} icon={ArrowUpRight} /><Metric label="Liabilities" value={formatTHB(liabilities)} note="Credit and home loan" icon={ArrowDownRight} /></div>
    <div className="dashboard-grid"><section className="card span-8"><div className="card-head"><div><span className="eyebrow">Transactions</span><h3>Recent activity</h3></div><div className="head-actions"><button className="text-button" onClick={() => open("import")}><Upload size={15} /> Import</button><button className="primary small" onClick={() => open("transaction")}><Plus size={15} /> Add</button></div></div><div className="filters"><label><Search size={15} /><input aria-label="Search transactions" placeholder="Search transactions" value={search} onChange={(event) => setSearch(event.target.value)} /></label><select aria-label="Filter category" value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div><div className="transaction-list">{filtered.map((item) => <div className="transaction" key={item.id}><span className={`transaction-icon ${item.type.toLowerCase()}`}>{item.type === "Income" ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}</span><div><b>{item.description}</b><span>{item.date} · {item.category} · {item.account}</span></div><strong className={item.type.toLowerCase()}>{item.type === "Income" ? "+" : "−"}{formatTHB(item.amount)}</strong><button className="icon-button" onClick={() => remove(item.id)} aria-label={`Delete ${item.description}`}><Trash2 size={15} /></button></div>)}</div></section>
      <section className="card span-4"><div className="card-head"><div><span className="eyebrow">Spending by type</span><h3>Category mix</h3></div></div>{categories.slice(0, 6).map((item) => { const amount = data.transactions.filter((x) => x.type === "Expense" && x.category === item).reduce((sum, x) => sum + x.amount, 0); if (!amount) return null; return <div className="category-row" key={item}><div><span>{item}</span><b>{formatTHB(amount)}</b></div><Progress value={Math.round((amount / monthSpend) * 100)} tone="finance" /></div>; })}</section>
      <section className="card span-6"><div className="card-head"><div><span className="eyebrow">Investments</span><h3>Manual holdings</h3></div></div>{investments.map((item) => <div className="holding" key={item.asset}><div><b>{item.asset}</b><span>{item.ticker || item.type}</span></div><div><b>{formatTHB(item.value)}</b><span className="income">+{formatTHB(item.value - item.cost)}</span></div></div>)}</section>
      <section className="card span-6"><div className="card-head"><div><span className="eyebrow">Net worth</span><h3>{formatTHB(netWorth)}</h3></div></div>{accounts.map((item) => <div className="account" key={item.name}><div><b>{item.name}</b><span>{item.type}</span></div><strong className={item.value < 0 ? "expense" : ""}>{formatTHB(item.value)}</strong></div>)}</section></div></div>;
}

function Goals({ data, view, setView, updateTask, open }: { data: PersonalData; view: "Today" | "Upcoming" | "Completed"; setView: (value: "Today" | "Upcoming" | "Completed") => void; updateTask: (id: string) => void; open: (mode: ModalMode) => void }) {
  const shown = data.tasks.filter((task) => view === "Completed" ? task.status === "Completed" : view === "Today" ? task.due === "Today" && task.status !== "Completed" : task.due !== "Today" && task.status !== "Completed");
  return <div className="page-stack"><section><div className="section-head"><div><span className="eyebrow">Active goals</span><h2>Progress that matters</h2></div></div><div className="goal-grid">{data.goals.map((goal) => <article className={`goal-card ${goal.category.toLowerCase()}`} key={goal.id}><div className="goal-top"><span>{goal.category}</span><b>{goal.progress}%</b></div><h3>{goal.title}</h3><p>Deadline · {goal.deadline}</p><Progress value={goal.progress} tone={goal.category.toLowerCase()} /></article>)}</div></section>
    <section className="card"><div className="card-head"><div><span className="eyebrow">Tasks</span><h3>Keep momentum</h3></div><button className="primary small" onClick={() => open("task")}><Plus size={15} /> Add task</button></div><div className="tabs">{(["Today", "Upcoming", "Completed"] as const).map((tab) => <button key={tab} onClick={() => setView(tab)} className={view === tab ? "active" : ""}>{tab}</button>)}</div><div className="task-list">{shown.length ? shown.map((task) => <TaskRow key={task.id} task={task} goals={data.goals} toggle={updateTask} />) : <div className="empty"><Check size={24} /><b>Nothing here</b><span>Your list is clear for this view.</span></div>}</div></section></div>;
}

function Modal({ title, close, children }: { title: string; close: () => void; children: React.ReactNode }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.currentTarget === event.target) close(); }}><section className="modal" role="dialog" aria-modal="true" aria-label={title}><div className="modal-head"><h2>{title}</h2><button onClick={close} aria-label="Close"><X size={18} /></button></div>{children}</section></div>;
}
