// @/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/budgetMetrics.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet,
  TrendingUp,
  IndianRupee,
  TrendingDown,
  BarChart3,
  HelpCircle
} from 'lucide-react';
import { BudgetMetrics as BudgetMetricsType } from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/types';

interface CounterMetric {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  tooltip: string;
}

interface BudgetMetricsProps {
  metrics: BudgetMetricsType;
}

const BudgetMetrics: React.FC<BudgetMetricsProps> = ({ metrics }) => {
  const [hoveredCounterIndex, setHoveredCounterIndex] = useState<number | null>(null);

  const counterData: CounterMetric[] = [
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

            {/* Help icon + tooltip */}
            <div
              className="relative"
              onMouseEnter={() => setHoveredCounterIndex(idx)}
              onMouseLeave={() => setHoveredCounterIndex(null)}
            >
              <HelpCircle
                size={16}
                className="text-[#8B4513]/40 hover:text-[#8B4513] cursor-help transition-colors duration-200"
              />

              <AnimatePresence>
                {hoveredCounterIndex === idx && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute z-50 w-56 p-3 bottom-full right-0 mb-2 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-[#8B4513]/10"
                  >
                    <p className="text-xs text-[#2C1810] font-medium leading-tight">
                      {metric.tooltip}
                    </p>

                    {/* Arrow */}
                    <div className="absolute right-3 -bottom-1.5">
                      <div className="w-2 h-2 bg-white/95 border-l border-b border-[#8B4513]/10 rotate-45" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-0.5">
            <p className="text-xs text-[#8B4513] font-medium truncate">
              {metric.label}
            </p>
            <p className="text-lg font-bold text-[#2C1810] truncate">
              {metric.value}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default BudgetMetrics;
