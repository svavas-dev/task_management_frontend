// @/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/budgetPlansSection.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { BudgetPlan } from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/types';

interface BudgetPlansSectionProps {
  budgetPlans: BudgetPlan[];
  selectedBudgetPlanId: string;
  setSelectedBudgetPlanId: (id: string) => void;
  setShowNewBudgetModal: (show: boolean) => void;
  getStatusColor: (status: string) => string;
}

const BudgetPlansSection: React.FC<BudgetPlansSectionProps> = ({
  budgetPlans,
  selectedBudgetPlanId,
  setSelectedBudgetPlanId,
  setShowNewBudgetModal,
  getStatusColor
}) => {
  return (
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
                      ${plan.spent.toLocaleString()} / ${plan.allocated.toLocaleString()}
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
                    <span className="text-[#228B22] font-medium">Balance: ${plan.remaining.toLocaleString()}</span>
                    <span className="text-[#8B4513]">{utilization.toFixed(1)}%</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default BudgetPlansSection;