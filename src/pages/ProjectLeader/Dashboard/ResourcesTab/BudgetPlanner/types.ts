// @/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/types.ts
export interface BudgetPlan {
  id: string;
  name: string;
  category: string;
  allocated: number;
  spent: number;
  remaining: number;
  status: 'on_track' | 'over_budget' | 'under_budget';
  lastUpdated: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  budgetPlanId: string;
  receiptUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface NewBudget {
  name: string;
  category: string;
  allocated: number;
}

export interface NewExpense {
  description: string;
  amount: number;
  category: string;
  date: string;
  budgetPlanId: string;
}

export interface BudgetMetrics {
  totalProjectBudget: number;
  totalAllocated: number;
  remainingToAllocate: number;
  totalSpent: number;
  remainingToSpend: number;
}