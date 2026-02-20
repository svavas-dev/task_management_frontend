// @/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/budgetModal.tsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, X } from 'lucide-react';
import { NewBudget } from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/types';

interface BudgetModalProps {
  showNewBudgetModal: boolean;
  setShowNewBudgetModal: (show: boolean) => void;
  newBudget: NewBudget;
  setNewBudget: (budget: NewBudget) => void;
  handleAddBudgetPlan: () => void;
}

const BudgetModal: React.FC<BudgetModalProps> = ({
  showNewBudgetModal,
  setShowNewBudgetModal,
  newBudget,
  setNewBudget,
  handleAddBudgetPlan
}) => {
  return (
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
                  <label className="block text-sm font-medium text-[#8B4513] mb-2">Allocated Amount ($) *</label>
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
  );
};

export default BudgetModal;