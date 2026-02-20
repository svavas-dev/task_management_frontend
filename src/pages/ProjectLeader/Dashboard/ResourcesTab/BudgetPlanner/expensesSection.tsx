// @/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/expensesSection.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Receipt, FileUp } from 'lucide-react';
import { BudgetPlan, Expense } from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/types';

interface ExpensesSectionProps {
  expenses: Expense[];
  budgetPlans: BudgetPlan[];
  selectedBudgetPlanId: string;
  setSelectedBudgetPlanId: (id: string) => void;
  setShowNewExpenseModal: (show: boolean) => void;
  setSelectedExpense: (expense: Expense | null) => void;
  getStatusColor: (status: string) => string;
}

const ExpensesSection: React.FC<ExpensesSectionProps> = ({
  expenses,
  budgetPlans,
  selectedBudgetPlanId,
  setSelectedBudgetPlanId,
  setShowNewExpenseModal,
  setSelectedExpense,
  getStatusColor
}) => {
  // Filter expenses based on selected budget plan
  const filteredExpenses = selectedBudgetPlanId === 'all' 
    ? expenses 
    : expenses.filter(expense => expense.budgetPlanId === selectedBudgetPlanId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-[#8B4513]/10 p-5"
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-bold text-[#2C1810]">Expenses</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-[#8B4513]">Filter by budget plan:</span>
            <select
              className="px-3 py-1.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] text-xs"
              value={selectedBudgetPlanId}
              onChange={(e) => setSelectedBudgetPlanId(e.target.value)}
            >
              <option value="all">All Budget Plans</option>
              {budgetPlans.map((plan) => (
                <option key={plan.id} value={plan.id}>{plan.name}</option>
              ))}
            </select>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowNewExpenseModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white rounded-lg font-medium text-sm flex items-center gap-1.5"
        >
          <Plus size={16} />
          <span>Add Expense</span>
        </motion.button>
      </div>

      <div className="space-y-3">
        {filteredExpenses.length > 0 ? (
          filteredExpenses.map((expense) => {
            const budgetPlan = budgetPlans.find(p => p.id === expense.budgetPlanId);
            return (
              <motion.div
                key={expense.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -1 }}
                onClick={() => setSelectedExpense(expense)}
                className="p-4 bg-white border border-[#8B4513]/10 hover:border-[#8B4513]/30 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-[#8B4513]/10 rounded-lg mt-0.5">
                        <Receipt size={16} className="text-[#8B4513]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-[#2C1810] text-sm truncate">{expense.description}</h4>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="text-xs text-[#8B4513] bg-[#8B4513]/5 px-2 py-0.5 rounded">
                            {expense.category}
                          </span>
                          <span className="text-xs text-[#8B4513]">{expense.date}</span>
                          {budgetPlan && (
                            <>
                              <span className="text-xs text-[#8B4513]">•</span>
                              <span className="text-xs text-[#8B4513] px-2 py-0.5 bg-[#8B4513]/5 rounded">
                                {budgetPlan.name}
                              </span>
                            </>
                          )}
                          {expense.receiptUrl && (
                            <span className="text-xs text-[#228B22] flex items-center gap-1">
                              <FileUp size={12} />
                              Receipt
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 ml-4">
                    <p className="text-base font-bold text-[#2C1810] whitespace-nowrap">${expense.amount.toLocaleString()}</p>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(expense.status)} whitespace-nowrap`}>
                      {expense.status}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="text-center py-10">
            <Receipt className="mx-auto mb-3 text-[#8B4513]/20" size={48} />
            <p className="text-base font-medium text-[#2C1810]">No expenses found</p>
            <p className="text-xs text-[#8B4513] mt-1">
              {selectedBudgetPlanId === 'all' 
                ? "Start by adding your first expense" 
                : "No expenses for the selected budget plan"}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ExpensesSection;