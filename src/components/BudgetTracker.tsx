import React, { useEffect, useState } from "react";
import type { Summary, Transaction } from "../types";
const money = (n: number) => `$${n.toFixed(2)}`;
// React/TypeScript version of the same tracker served as a zero-install demo in public/.
export function BudgetTracker() {
  const [month, setMonth] = useState("2026-12");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [rows, setRows] = useState<Transaction[]>([]);
  useEffect(() => {
    fetch(`/api/summary?month=${month}`).then(r => r.json()).then(d => setSummary(d.summary));
    fetch(`/api/transactions?month=${month}`).then(r => r.json()).then(d => setRows(d.transactions));
  }, [month]);
  const max = Math.max(1, ...Object.values(summary?.byCategory ?? {}));
  return (<main>
    <h1>Premium &amp; Budget Tracker</h1>
    <label htmlFor="month">Month</label>
    <input id="month" type="month" value={month} onChange={e => setMonth(e.target.value)} />
    {summary && <section aria-live="polite" aria-label="Monthly summary">
      <p>Income {money(summary.income)} · Expenses {money(summary.expenses)} · Net {money(summary.net)}</p>
      <p>Premiums {money(summary.premiums)} ({summary.premiumShareOfIncomePercent}% of income) · Savings rate {summary.savingsRatePercent}%</p>
      <h2>Spending by category</h2>
      {Object.entries(summary.byCategory).map(([k, v]) => (
        <div key={k}><span>{k}</span><div aria-hidden="true" style={{ width: `${(v / max) * 100}%`, background: "#c8102e", height: 16 }} /><span>{money(v)}</span></div>))}
      <h2>Budget vs actual</h2>
      <table><thead><tr><th>Category</th><th>Budget</th><th>Actual</th><th>Remaining</th></tr></thead>
      <tbody>{summary.budgetStatus.map(b => <tr key={b.category}><td>{b.category}</td><td>{money(b.budget)}</td><td>{money(b.actual)}</td><td>{money(b.remaining)}{b.overBudget ? " (over budget)" : ""}</td></tr>)}</tbody></table>
    </section>}
    <h2>Transactions</h2>
    <ul>{rows.map(t => <li key={t.id}>{t.date} — {t.description} ({t.category}) {money(t.amount)}</li>)}</ul>
  </main>);
}
