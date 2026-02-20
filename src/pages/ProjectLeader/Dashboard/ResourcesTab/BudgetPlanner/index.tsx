// budgetPlanner.tsx
import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import BudgetMetrics from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/budgetMetrics';
import BudgetPlansSection from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/budgetPlansSection';
import ExpensesSection from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/expensesSection';
import BudgetModal from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/budgetModal';
import ExpenseModal from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/expenseModal';
import ExpenseDetailModal from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/expenseDetailModal';
import { BudgetPlan, Expense, NewBudget, NewExpense, BudgetMetrics as BudgetMetricsType } from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/types';

interface BudgetPlannerTabProps {
  budgetPlans: BudgetPlan[];
  expenses: Expense[];
  newBudget: NewBudget;
  newExpense: NewExpense;
  showNewBudgetModal: boolean;
  showNewExpenseModal: boolean;
  setShowNewBudgetModal: (show: boolean) => void;
  setShowNewExpenseModal: (show: boolean) => void;
  setNewBudget: (budget: NewBudget) => void;
  setNewExpense: (expense: NewExpense) => void;
  handleAddBudgetPlan: () => void;
  handleAddExpense: () => void;
  getStatusColor: (status: string) => string;
  calculateBudgetMetrics: () => BudgetMetricsType;
  selectedBudgetPlanId: string;
  setSelectedBudgetPlanId: (id: string) => void;
}

const BudgetPlannerTab: React.FC<BudgetPlannerTabProps> = ({
  budgetPlans,
  expenses,
  newBudget,
  newExpense,
  showNewBudgetModal,
  showNewExpenseModal,
  setShowNewBudgetModal,
  setShowNewExpenseModal,
  setNewBudget,
  setNewExpense,
  handleAddBudgetPlan,
  handleAddExpense,
  getStatusColor,
  calculateBudgetMetrics,
  selectedBudgetPlanId,
  setSelectedBudgetPlanId
}) => {
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const metrics = calculateBudgetMetrics();

  return (
    <div className="space-y-5">
      {/* Budget Metrics */}
      <BudgetMetrics metrics={metrics} />

      {/* Budget Plans Section */}
      <BudgetPlansSection
        budgetPlans={budgetPlans}
        selectedBudgetPlanId={selectedBudgetPlanId}
        setSelectedBudgetPlanId={setSelectedBudgetPlanId}
        setShowNewBudgetModal={setShowNewBudgetModal}
        getStatusColor={getStatusColor}
      />

      {/* Expenses Section */}
      <ExpensesSection
        expenses={expenses}
        budgetPlans={budgetPlans}
        selectedBudgetPlanId={selectedBudgetPlanId}
        setSelectedBudgetPlanId={setSelectedBudgetPlanId}
        setShowNewExpenseModal={setShowNewExpenseModal}
        setSelectedExpense={setSelectedExpense}
        getStatusColor={getStatusColor}
      />

      {/* Budget Modal */}
      <BudgetModal
        showNewBudgetModal={showNewBudgetModal}
        setShowNewBudgetModal={setShowNewBudgetModal}
        newBudget={newBudget}
        setNewBudget={setNewBudget}
        handleAddBudgetPlan={handleAddBudgetPlan}
      />

      {/* Expense Modal */}
      <ExpenseModal
        showNewExpenseModal={showNewExpenseModal}
        setShowNewExpenseModal={setShowNewExpenseModal}
        newExpense={newExpense}
        setNewExpense={setNewExpense}
        handleAddExpense={handleAddExpense}
        budgetPlans={budgetPlans}
      />

      {/* Expense Detail Modal */}
      <AnimatePresence>
        {selectedExpense && (
          <ExpenseDetailModal
            expense={selectedExpense}
            onClose={() => setSelectedExpense(null)}
            getStatusColor={getStatusColor}
            budgetPlan={budgetPlans.find(p => p.id === selectedExpense.budgetPlanId)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default BudgetPlannerTab;