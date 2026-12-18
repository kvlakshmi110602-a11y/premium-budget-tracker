export type TransactionType = "income" | "expense";
export interface Transaction { id: string; date: string; description: string; category: string; type: TransactionType; amount: number; }
export interface BudgetStatus { category: string; budget: number; actual: number; remaining: number; percentUsed: number; overBudget: boolean; }
export interface Summary { month: string; income: number; expenses: number; net: number; premiums: number; savings: number; premiumShareOfIncomePercent: number; savingsRatePercent: number; byCategory: Record<string, number>; budgetStatus: BudgetStatus[]; transactionCount: number; }
