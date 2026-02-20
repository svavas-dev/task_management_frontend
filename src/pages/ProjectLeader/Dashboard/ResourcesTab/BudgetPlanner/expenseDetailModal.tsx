// ExpenseDetailModal.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { X, Tag, Calendar, FileUp, ExternalLink } from 'lucide-react';
import { Expense, BudgetPlan } from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/types';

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
                {expense.status}
              </span>
              <span className="text-lg font-bold text-[#2C1810]">${expense.amount.toLocaleString()}</span>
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
                    {budgetPlan.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="mt-2 text-xs text-[#8B4513]">
                  <div className="flex justify-between">
                    <span>Balance:</span>
                    <span className="font-medium">${budgetPlan.remaining.toLocaleString()}</span>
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

export default ExpenseDetailModal;