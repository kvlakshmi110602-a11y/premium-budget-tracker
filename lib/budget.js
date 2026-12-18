// Shared budget logic used by the REST API and tests. Fictional sample data only.
const CATEGORIES = ["Income", "Insurance Premiums", "Housing", "Groceries", "Transport", "Utilities", "Health", "Savings", "Other"];
const TYPES = ["income", "expense"];
const PREMIUM_CATEGORIES = ["Insurance Premiums"];
// Monthly sample budget targets (expense categories only)
const BUDGETS = { "Insurance Premiums": 450, Housing: 1600, Groceries: 600, Transport: 300, Utilities: 250, Health: 200, Savings: 500, Other: 300 };

let seq = 100;
const transactions = [
  { id: "TXN-001", date: "2026-12-01", description: "Sample salary", category: "Income", type: "income", amount: 5200 },
  { id: "TXN-002", date: "2026-12-02", description: "Health insurance premium", category: "Insurance Premiums", type: "expense", amount: 285 },
  { id: "TXN-003", date: "2026-12-02", description: "Life insurance premium", category: "Insurance Premiums", type: "expense", amount: 64 },
  { id: "TXN-004", date: "2026-12-03", description: "Auto insurance premium", category: "Insurance Premiums", type: "expense", amount: 132 },
  { id: "TXN-005", date: "2026-12-01", description: "Rent (sample)", category: "Housing", type: "expense", amount: 1500 },
  { id: "TXN-006", date: "2026-12-05", description: "Groceries", category: "Groceries", type: "expense", amount: 214.4 },
  { id: "TXN-007", date: "2026-12-06", description: "Transit pass", category: "Transport", type: "expense", amount: 96 },
  { id: "TXN-008", date: "2026-12-07", description: "Electric bill", category: "Utilities", type: "expense", amount: 118.25 },
  { id: "TXN-009", date: "2026-12-08", description: "Pharmacy", category: "Health", type: "expense", amount: 42.8 },
  { id: "TXN-010", date: "2026-12-09", description: "Transfer to savings", category: "Savings", type: "expense", amount: 500 },
  { id: "TXN-011", date: "2026-11-01", description: "Sample salary", category: "Income", type: "income", amount: 5200 },
  { id: "TXN-012", date: "2026-11-02", description: "Health insurance premium", category: "Insurance Premiums", type: "expense", amount: 285 },
  { id: "TXN-013", date: "2026-11-15", description: "Freelance sample income", category: "Income", type: "income", amount: 350 },
];
const round2 = (n) => Math.round(n * 100) / 100;

function filterTransactions(list, { month, type, category, query } = {}) {
  return list.filter((t) =>
    (!month || t.date.startsWith(month)) &&
    (!type || t.type === type) &&
    (!category || t.category === category) &&
    (!query || t.description.toLowerCase().includes(String(query).toLowerCase()))
  ).sort((a, b) => b.date.localeCompare(a.date));
}

function summarize(list, month) {
  const rows = month ? list.filter((t) => t.date.startsWith(month)) : list;
  const income = round2(rows.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0));
  const expenses = round2(rows.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0));
  const premiums = round2(rows.filter((t) => PREMIUM_CATEGORIES.includes(t.category)).reduce((s, t) => s + t.amount, 0));
  const savings = round2(rows.filter((t) => t.category === "Savings").reduce((s, t) => s + t.amount, 0));
  const byCategory = {};
  for (const t of rows.filter((x) => x.type === "expense")) byCategory[t.category] = round2((byCategory[t.category] || 0) + t.amount);
  const budgetStatus = Object.entries(BUDGETS).map(([category, budget]) => {
    const actual = byCategory[category] || 0;
    return { category, budget, actual, remaining: round2(budget - actual), percentUsed: budget ? round2((actual / budget) * 100) : 0, overBudget: actual > budget };
  }).sort((a, b) => b.percentUsed - a.percentUsed);
  return {
    month: month || "all", income, expenses, net: round2(income - expenses), premiums, savings,
    premiumShareOfIncomePercent: income ? round2((premiums / income) * 100) : 0,
    savingsRatePercent: income ? round2((savings / income) * 100) : 0,
    byCategory, budgetStatus, transactionCount: rows.length,
  };
}

function validateTransaction(input = {}) {
  const errors = {};
  const description = String(input.description || "").trim();
  if (description.length < 2) errors.description = "Enter a description of at least 2 characters.";
  if (!CATEGORIES.includes(input.category)) errors.category = "Choose a valid category.";
  if (!TYPES.includes(input.type)) errors.type = "Type must be income or expense.";
  if (input.category === "Income" && input.type !== "income") errors.type = "Income category must be income type.";
  if (input.category !== "Income" && input.type === "income") errors.category = "Only the Income category can be income type.";
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) errors.amount = "Amount must be greater than 0 and at most 100000.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date || "") || Number.isNaN(Date.parse(input.date))) errors.date = "Enter a valid date (YYYY-MM-DD).";
  return { ok: Object.keys(errors).length === 0, errors };
}

function addTransaction(input) {
  const v = validateTransaction(input);
  if (!v.ok) return { ok: false, errors: v.errors };
  const txn = { id: `TXN-${++seq}`, date: input.date, description: String(input.description).trim(), category: input.category, type: input.type, amount: round2(Number(input.amount)) };
  transactions.unshift(txn);
  return { ok: true, transaction: txn };
}
function deleteTransaction(id) {
  const i = transactions.findIndex((t) => t.id === id);
  if (i === -1) return { ok: false, error: "Transaction not found." };
  const [removed] = transactions.splice(i, 1);
  return { ok: true, removed };
}
module.exports = { CATEGORIES, TYPES, BUDGETS, transactions, filterTransactions, summarize, validateTransaction, addTransaction, deleteTransaction, round2 };
