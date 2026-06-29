// @/pages/ProjectLeader/Dashboard/ResourcesTab/budgetPlanner.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus,
  Receipt,
  Wallet,
  TrendingDown,
  IndianRupee,
  BarChart3,
  Save,
  X,
  TrendingUp,
  FileUp,
  HelpCircle,
  Calendar,
  Tag,
  ExternalLink
} from 'lucide-react';
import { MaskedDateInput } from "@/components/MaskedDateInput";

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

interface BudgetPlannerTabProps {
  budgetPlans: BudgetPlan[];
  expenses: Expense[];
  newBudget: { name: string; category: string; allocated: number };
  newExpense: { 
    description: string; 
    amount: number; 
    category: string; 
    date: string; 
    budgetPlanId: string;
  };
  showNewBudgetModal: boolean;
  showNewExpenseModal: boolean;
  setShowNewBudgetModal: (show: boolean) => void;
  setShowNewExpenseModal: (show: boolean) => void;
  setNewBudget: (budget: { name: string; category: string; allocated: number }) => void;
  setNewExpense: (expense: { 
    description: string; 
    amount: number; 
    category: string; 
    date: string; 
    budgetPlanId: string;
  }) => void;
  handleAddBudgetPlan: () => void;
  handleAddExpense: () => void;
  getStatusColor: (status: string) => string;
  calculateBudgetMetrics: () => {
    totalProjectBudget: number;
    totalAllocated: number;
    remainingToAllocate: number;
    totalSpent: number;
    remainingToSpend: number;
  };
  selectedBudgetPlanId: string;
  setSelectedBudgetPlanId: (id: string) => void;
}

interface ExpenseDetailModalProps {
  expense: Expense | null;
  onClose: () => void;
  getStatusColor: (status: string) => string;
  budgetPlan?: BudgetPlan;
}

const ExpenseDetailModal: React.FC<ExpenseDetailModalProps> = ({ 
  expense, 
  onClose, 
  getStatusColor,
  budgetPlan 
}) => {
  if (!expense) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="flex justify-between items-center p-5 border-b border-[#8B4513]/10">
          <div>
            <h3 className="text-lg font-bold text-[#2C1810]">Expense Details</h3>
            <p className="text-sm text-[#8B4513]">View complete expense information</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="text-[#8B4513]" size={22} />
          </button>
        </div>
        
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          <div className="space-y-1">
            <h4 className="font-bold text-lg text-[#2C1810]">{expense.description}</h4>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-md text-xs font-medium ${getStatusColor(expense.status)}`}>
                {expense.status.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())}
              </span>
              <span className="text-lg font-bold text-[#2C1810]">₹{expense.amount.toLocaleString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-[#8B4513]">
                <Tag size={14} />
                <span className="font-medium">Category</span>
              </div>
              <p className="text-[#2C1810] font-medium">{expense.category}</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-[#8B4513]">
                <Calendar size={14} />
                <span className="font-medium">Date</span>
              </div>
              <p className="text-[#2C1810] font-medium">{expense.date}</p>
            </div>
          </div>

          {budgetPlan && (
            <div className="space-y-2">
              <div className="text-sm text-[#8B4513] font-medium">Budget Plan</div>
              <div className="p-3 bg-[#8B4513]/5 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-[#2C1810]">{budgetPlan.name}</p>
                    <p className="text-xs text-[#8B4513]">{budgetPlan.category}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(budgetPlan.status)}`}>
                    {budgetPlan.status.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                  </span>
                </div>
                <div className="mt-2 text-xs text-[#8B4513]">
                  <div className="flex justify-between">
                    <span>Balance:</span>
                    <span className="font-medium">₹{budgetPlan.remaining.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {expense.receiptUrl && (
            <div className="space-y-2">
              <div className="text-sm text-[#8B4513] font-medium">Receipt/Invoice</div>
              <a
                href={expense.receiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 bg-[#228B22]/5 hover:bg-[#228B22]/10 rounded-lg transition-colors duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#228B22]/10 rounded-lg">
                    <FileUp size={18} className="text-[#228B22]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#2C1810] group-hover:text-[#228B22] transition-colors">
                      View Document
                    </p>
                    <p className="text-xs text-[#8B4513]">Click to open receipt/invoice</p>
                  </div>
                </div>
                <ExternalLink size={16} className="text-[#8B4513]" />
              </a>
            </div>
          )}
        </div>
        
        <div className="p-5 border-t border-[#8B4513]/10">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClose}
            className="w-full px-4 py-2.5 bg-[#8B4513] text-white rounded-lg font-medium transition-colors duration-200 hover:bg-[#A0522D]"
          >
            Close
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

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
  const [hoveredCounterIndex, setHoveredCounterIndex] = useState<number | null>(null);
  const metrics = calculateBudgetMetrics();

  // Filter expenses based on selected budget plan
  const filteredExpenses = selectedBudgetPlanId === 'all' 
    ? expenses 
    : expenses.filter(expense => expense.budgetPlanId === selectedBudgetPlanId);

  const counterData = [
    { 
      label: 'Project Budget', 
      value: `₹${metrics.totalProjectBudget.toLocaleString()}`, 
      icon: <Wallet size={20} />, 
      color: 'from-[#8B4513] to-[#A0522D]',
      tooltip: 'Total budget available for the entire project from project charter'
    },
    { 
      label: 'Budget Allocated', 
      value: `₹${metrics.totalAllocated.toLocaleString()}`, 
      icon: <TrendingUp size={20} />, 
      color: 'from-[#228B22] to-[#32CD32]',
      tooltip: 'Total amount allocated across all budget plans'
    },
    { 
      label: 'Available to Allocate', 
      value: `₹${metrics.remainingToAllocate.toLocaleString()}`, 
      icon: <IndianRupee size={20} />, 
      color: 'from-[#D2691E] to-[#F4A460]',
      tooltip: 'Remaining project budget that can be allocated to new budget plans'
    },
    { 
      label: 'Actual Spending', 
      value: `₹${metrics.totalSpent.toLocaleString()}`, 
      icon: <TrendingDown size={20} />, 
      color: 'from-[#B22222] to-[#DC143C]',
      tooltip: 'Total amount actually spent on expenses'
    },
    { 
      label: 'Budget Balance', 
      value: `₹${metrics.remainingToSpend.toLocaleString()}`, 
      icon: <BarChart3 size={20} />, 
      color: 'from-[#DAA520] to-[#FFD700]',
      tooltip: 'Remaining allocated budget available for spending'
    }
  ];

  return (
    <div className="space-y-5">
      {/* Budget Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {counterData.map((metric, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-[#8B4513]/10 p-4 relative"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg bg-gradient-to-br ${metric.color}`}>
                <div className="text-white">{metric.icon}</div>
              </div>
              <div 
                className="relative"
                onMouseEnter={() => setHoveredCounterIndex(idx)}
                onMouseLeave={() => setHoveredCounterIndex(null)}
              >
                <HelpCircle 
                  className="text-[#8B4513]/40 hover:text-[#8B4513] cursor-help transition-colors duration-200" 
                  size={16} 
                />
                <AnimatePresence>
                  {hoveredCounterIndex === idx && (
                    <motion.div
                      initial={{ opacity: 0, y: 5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 5, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute z-50 w-56 p-3 -top-2 left-5 transform -translate-y-full bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-[#8B4513]/10"
                    >
                      <p className="text-xs text-[#2C1810] font-medium leading-tight">{metric.tooltip}</p>
                      <div className="absolute -right-1.5 top-1/2 transform -translate-y-1/2">
                        <div className="w-2 h-2 bg-white/95 border-r border-t border-[#8B4513]/10 rotate-45"></div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-[#8B4513] font-medium truncate">{metric.label}</p>
              <p className="text-lg font-bold text-[#2C1810] truncate">{metric.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Budget Plans Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-[#8B4513]/10 p-5"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-[#2C1810]">Budget Plans</h3>
            <p className="text-xs text-[#8B4513]">Create and manage your budget allocations</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowNewBudgetModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg font-medium text-sm flex items-center gap-1.5"
          >
            <Plus size={16} />
            <span>Create Budget Plan</span>
          </motion.button>
        </div>

        {/* Horizontal Budget Plans Scroll */}
        <div className="overflow-x-auto pb-3">
          <div className="flex space-x-3 min-w-max">
            {budgetPlans.map((plan) => {
              const utilization = (plan.spent / plan.allocated) * 100;
              const isSelected = selectedBudgetPlanId === plan.id;
              
              return (
                <motion.div
                  key={plan.id}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedBudgetPlanId(plan.id)}
                  className={`flex-shrink-0 w-56 p-4 rounded-lg cursor-pointer transition-all duration-200 border ${
                    isSelected 
                      ? 'border-[#8B4513] bg-gradient-to-br from-[#8B4513]/5 to-[#D2691E]/5' 
                      : 'border-[#8B4513]/20 hover:border-[#8B4513]/40 bg-white/50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-[#2C1810] text-sm truncate">{plan.name}</h4>
                      <p className="text-xs text-[#8B4513] truncate mt-0.5">{plan.category}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(plan.status)} whitespace-nowrap ml-2`}>
                      {plan.status.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#8B4513]">Spent / Allocated</span>
                      <span className="font-medium text-[#2C1810]">
                        ₹{plan.spent.toLocaleString()} / ₹{plan.allocated.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(utilization, 100)}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`h-full rounded-full ${
                          plan.status === 'over_budget' ? 'bg-[#B22222]' :
                          plan.status === 'under_budget' ? 'bg-[#DAA520]' :
                          'bg-[#228B22]'
                        }`}
                      />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[#228B22] font-medium">Balance: ₹{plan.remaining.toLocaleString()}</span>
                      <span className="text-[#8B4513]">{utilization.toFixed(1)}%</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Expenses Section */}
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
                      <p className="text-base font-bold text-[#2C1810] whitespace-nowrap">₹{expense.amount.toLocaleString()}</p>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(expense.status)} whitespace-nowrap`}>
                        {expense.status.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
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

      {/* Budget Modal */}
      <AnimatePresence>
        {showNewBudgetModal && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowNewBudgetModal(false);
              }
            }}
            style={{ overflow: 'hidden' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-center p-5 border-b border-[#8B4513]/10">
                <h3 className="text-lg font-bold text-[#2C1810]">Create Budget Plan</h3>
                <button 
                  onClick={() => setShowNewBudgetModal(false)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <X className="text-[#8B4513]" size={22} />
                </button>
              </div>
              <div className="p-5 overflow-y-auto flex-1">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">Plan Name *</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513]/20 text-sm"
                      value={newBudget.name}
                      onChange={(e) => setNewBudget({ ...newBudget, name: e.target.value })}
                      placeholder="e.g., Marketing Campaign Q1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">Category *</label>
                    <select
                      className="w-full px-3 py-2.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513]/20 text-sm"
                      value={newBudget.category}
                      onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                    >
                      <option value="">Select Category</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Development">Development</option>
                      <option value="Operations">Operations</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Personnel">Personnel</option>
                      <option value="Software">Software</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Training">Training</option>
                      <option value="Travel">Travel</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">Allocated Amount (INR) *</label>
                    <input
                      type="number"
                      className="w-full px-3 py-2.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513]/20 text-sm"
                      value={newBudget.allocated || ''}
                      onChange={(e) => setNewBudget({ ...newBudget, allocated: parseFloat(e.target.value) || 0 })}
                      placeholder="Enter amount"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-[#8B4513]/10">
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddBudgetPlan}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2"
                  >
                    <Save size={18} />
                    <span>Save Plan</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowNewBudgetModal(false)}
                    className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-800 rounded-lg font-medium text-sm"
                  >
                    Cancel
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Expense Modal */}
      <AnimatePresence>
        {showNewExpenseModal && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowNewExpenseModal(false);
              }
            }}
            style={{ overflow: 'hidden' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-center p-5 border-b border-[#8B4513]/10">
                <h3 className="text-lg font-bold text-[#2C1810]">Add New Expense</h3>
                <button 
                  onClick={() => setShowNewExpenseModal(false)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <X className="text-[#8B4513]" size={22} />
                </button>
              </div>
              <div className="p-5 overflow-y-auto flex-1">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">Description *</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513]/20 text-sm"
                      value={newExpense.description}
                      onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                      placeholder="e.g., AWS Monthly Bill"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2">Amount (INR) *</label>
                      <input
                        type="number"
                        className="w-full px-3 py-2.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513]/20 text-sm"
                        value={newExpense.amount || ''}
                        onChange={(e) => setNewExpense({ ...newExpense, amount: parseFloat(e.target.value) || 0 })}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2">Date *</label>
                    <MaskedDateInput
                      value={newExpense.date}
                      onChange={(val) => setNewExpense({ ...newExpense, date: val })}
                      className="w-full px-3 py-2.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513]/20 text-sm"
                    />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">Category *</label>
                    <select
                      className="w-full px-3 py-2.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513]/20 text-sm"
                      value={newExpense.category}
                      onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                    >
                      <option value="">Select Category</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Software">Software</option>
                      <option value="Team Building">Team Building</option>
                      <option value="Operations">Operations</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Development">Development</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Training">Training</option>
                      <option value="Travel">Travel</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">Budget Plan *</label>
                    <select
                      className="w-full px-3 py-2.5 bg-white border border-[#8B4513]/20 rounded-lg focus:outline-none focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513]/20 text-sm"
                      value={newExpense.budgetPlanId}
                      onChange={(e) => setNewExpense({ ...newExpense, budgetPlanId: e.target.value })}
                    >
                      <option value="">Select Budget Plan</option>
                      {budgetPlans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {plan.name} (₹{plan.remaining.toLocaleString()} remaining)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-[#8B4513]/10">
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddExpense}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2"
                  >
                    <Save size={18} />
                    <span>Save Expense</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowNewExpenseModal(false)}
                    className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-800 rounded-lg font-medium text-sm"
                  >
                    Cancel
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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