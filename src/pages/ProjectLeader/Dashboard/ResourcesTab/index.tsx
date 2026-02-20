// @/pages/ProjectLeader/Dashboard/ResourcesTab/index.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calculator,
  Folder,
  Layout,
  Layers
} from 'lucide-react';
import BudgetPlannerTab from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/index';
import DocumentsVaultTab from '@/pages/ProjectLeader/Dashboard/ResourcesTab/DocumentsVault/documentsVault';
import FormsTab from '@/pages/ProjectLeader/Dashboard/ResourcesTab/FormCreator/formCreator';

// Elegant brown color palette matching the DocumentsTab
const colors = {
  // Primary colors - Earthy, sophisticated browns
  primary: "rgb(139, 105, 73)",        // Rich cocoa brown
  primaryLight: "rgb(168, 135, 105)",  // Lighter cocoa
  primaryDark: "rgb(109, 84, 60)",     // Dark chocolate
  
  // Secondary colors - Warm neutrals
  secondary: "rgb(181, 153, 127)",     // Warm taupe
  tertiary: "rgb(198, 175, 154)",      // Soft beige
  
  // Background colors
  background: "rgb(245, 240, 233)",    // Warm cream background
  surface: "rgb(255, 253, 250)",       // Almost white surface
  cardBg: "rgb(251, 247, 242)",        // Slightly tinted card background
  
  // Text colors - All from the brown family
  textPrimary: "rgb(79, 60, 42)",      // Deep brown for primary text
  textSecondary: "rgb(124, 94, 66)",   // Medium brown
  textTertiary: "rgb(156, 133, 109)",  // Light brown for subtle text
  textLight: "rgb(198, 175, 154)",     // Very light brown for disabled
  
  // Accent colors - Subtle, harmonious
  accentWarm: "rgb(206, 158, 106)",    // Warm amber-brown
  accentCool: "rgb(156, 141, 124)",    // Cool taupe
  success: "rgb(135, 157, 115)",       // Muted sage green
  warning: "rgb(204, 160, 85)",        // Golden amber
  danger: "rgb(200, 130, 120)",        // Muted coral
  info: "rgb(138, 158, 188)",          // Muted blue
  
  // UI elements
  border: "rgba(139, 105, 73, 0.15)",  // Subtle cocoa borders
  divider: "rgba(139, 105, 73, 0.08)", // Very subtle dividers
  shadow: "rgba(0, 0, 0, 0.04)",       // Soft shadow
  shadowStrong: "rgba(0, 0, 0, 0.08)", // Stronger shadow
  
  // Gradients
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle: "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
  gradientWarm: "linear-gradient(135deg, rgb(206, 158, 106), rgb(181, 153, 127))",
};

// Import interfaces from components
import type { BudgetPlan, Expense } from '@/pages/ProjectLeader/Dashboard/ResourcesTab/BudgetPlanner/types';

const ResourcesTab: React.FC<{ projectId: string }> = ({ projectId }) => {
  // Load active tab from localStorage or default to 'budget'
  const [activeTab, setActiveTab] = useState<'budget' | 'documents' | 'forms'>(() => {
    const savedTab = localStorage.getItem('resources_active_tab');
    return (savedTab as 'budget' | 'documents' | 'forms') || 'budget';
  });

  // Save active tab to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('resources_active_tab', activeTab);
  }, [activeTab]);

  // Total project budget (this would come from project charter in a real app)
  const [totalProjectBudget] = useState<number>(200000); // Example: $200,000

  // Budget Planner State
  const [budgetPlans, setBudgetPlans] = useState<BudgetPlan[]>([
    { id: '1', name: 'Q1 Marketing Campaign', category: 'Marketing', allocated: 50000, spent: 32000, remaining: 18000, status: 'on_track', lastUpdated: '2024-02-01' },
    { id: '2', name: 'Development Team', category: 'Personnel', allocated: 120000, spent: 95000, remaining: 25000, status: 'under_budget', lastUpdated: '2024-02-01' },
    { id: '3', name: 'Infrastructure', category: 'IT', allocated: 30000, spent: 28000, remaining: 2000, status: 'over_budget', lastUpdated: '2024-02-01' },
    { id: '4', name: 'Office Supplies', category: 'Operations', allocated: 5000, spent: 4800, remaining: 200, status: 'over_budget', lastUpdated: '2024-02-01' },
  ]);

  // Expenses State
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: '1', description: 'AWS Monthly Bill', amount: 1200, category: 'Infrastructure', date: '2024-02-01', budgetPlanId: '3', receiptUrl: 'https://example.com/receipt1.pdf', status: 'approved' },
    { id: '2', description: 'Team Lunch', amount: 350, category: 'Team Building', date: '2024-02-01', budgetPlanId: '4', status: 'pending' },
    { id: '3', description: 'Software Licenses', amount: 2400, category: 'Software', date: '2024-01-28', budgetPlanId: '1', receiptUrl: 'https://example.com/receipt2.pdf', status: 'approved' },
    { id: '4', description: 'Office Rent', amount: 5000, category: 'Operations', date: '2024-02-01', budgetPlanId: '4', receiptUrl: 'https://example.com/receipt3.pdf', status: 'approved' },
  ]);

  const [showNewBudgetModal, setShowNewBudgetModal] = useState(false);
  const [showNewExpenseModal, setShowNewExpenseModal] = useState(false);
  const [newBudget, setNewBudget] = useState({ name: '', category: '', allocated: 0 });
  const [newExpense, setNewExpense] = useState({ 
    description: '', 
    amount: 0, 
    category: '', 
    date: '', 
    budgetPlanId: ''
  });
  const [selectedBudgetPlanId, setSelectedBudgetPlanId] = useState<string>('all');

  const getStatusColor = (status: string): string => {
    const statusColors: Record<string, { bg: string; text: string }> = {
      // Success states
      available: { bg: `${colors.success}15`, text: colors.success },
      on_track: { bg: `${colors.success}15`, text: colors.success },
      approved: { bg: `${colors.success}15`, text: colors.success },
      
      // Warning states
      allocated: { bg: `${colors.warning}15`, text: colors.warning },
      under_budget: { bg: `${colors.warning}15`, text: colors.warning },
      pending: { bg: `${colors.warning}15`, text: colors.warning },
      
      // Danger states
      low: { bg: `${colors.danger}15`, text: colors.danger },
      over_budget: { bg: `${colors.danger}15`, text: colors.danger },
      rejected: { bg: `${colors.danger}15`, text: colors.danger },
      depleted: { bg: `${colors.danger}15`, text: colors.danger },
    };

    const defaultStyle = { bg: `${colors.primary}10`, text: colors.textSecondary };
    const style = statusColors[status] || defaultStyle;
    
    return `${style.bg} ${style.text}`;
  };

  const calculateBudgetMetrics = () => {
    const totalAllocated = budgetPlans.reduce((sum, plan) => sum + plan.allocated, 0);
    const totalSpent = budgetPlans.reduce((sum, plan) => sum + plan.spent, 0);
    const remainingToAllocate = Math.max(0, totalProjectBudget - totalAllocated);
    const remainingToSpend = Math.max(0, totalAllocated - totalSpent);
    
    return { 
      totalProjectBudget, 
      totalAllocated, 
      remainingToAllocate, 
      totalSpent, 
      remainingToSpend 
    };
  };

  const handleAddBudgetPlan = () => {
    if (newBudget.name && newBudget.category && newBudget.allocated > 0) {
      const newPlan: BudgetPlan = {
        id: Date.now().toString(),
        name: newBudget.name,
        category: newBudget.category,
        allocated: newBudget.allocated,
        spent: 0,
        remaining: newBudget.allocated,
        status: 'on_track',
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      setBudgetPlans([...budgetPlans, newPlan]);
      setNewBudget({ name: '', category: '', allocated: 0 });
      setShowNewBudgetModal(false);
    }
  };

  const handleAddExpense = () => {
    if (newExpense.description && newExpense.amount > 0 && newExpense.category && newExpense.date && newExpense.budgetPlanId) {
      const newExpenseItem: Expense = {
        id: Date.now().toString(),
        description: newExpense.description,
        amount: newExpense.amount,
        category: newExpense.category,
        date: newExpense.date,
        budgetPlanId: newExpense.budgetPlanId,
        status: 'pending'
      };
      
      // Update the budget plan's spent amount
      setBudgetPlans(prevPlans => 
        prevPlans.map(plan => {
          if (plan.id === newExpense.budgetPlanId) {
            const newSpent = plan.spent + newExpense.amount;
            const newRemaining = Math.max(0, plan.allocated - newSpent);
            const newStatus = newSpent > plan.allocated ? 'over_budget' : 
                             newSpent < plan.allocated * 0.8 ? 'under_budget' : 'on_track';
            
            return {
              ...plan,
              spent: newSpent,
              remaining: newRemaining,
              status: newStatus,
              lastUpdated: new Date().toISOString().split('T')[0]
            };
          }
          return plan;
        })
      );
      
      setExpenses([...expenses, newExpenseItem]);
      setNewExpense({ 
        description: '', 
        amount: 0, 
        category: '', 
        date: '', 
        budgetPlanId: ''
      });
      setShowNewExpenseModal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="rounded-2xl overflow-hidden"
        style={{ 
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: `0 8px 30px ${colors.shadow}`
        }}
      >
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ 
                background: colors.gradientSubtle,
                border: `1px solid ${colors.border}`,
              }}
            >
              <Layers size={24} color={colors.primary} />
            </div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                Resource Management
              </h2>
              <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Monitor and allocate project resources efficiently
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pb-6">
          <div className="flex gap-2 p-1 rounded-lg" style={{ backgroundColor: colors.background }}>
            {[
              { id: 'budget', label: 'Budget Planner', icon: <Calculator size={16} />, count: budgetPlans.length },
              { id: 'documents', label: 'Documents Vault', icon: <Folder size={16} /> },
              { id: 'forms', label: 'Forms', icon: <Layout size={16} /> }
            ].map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all`}
                style={{
                  backgroundColor: activeTab === tab.id ? colors.surface : 'transparent',
                  color: activeTab === tab.id ? colors.primary : colors.textSecondary,
                  boxShadow: activeTab === tab.id ? `0 2px 8px ${colors.shadow}` : 'none',
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.count !== undefined && activeTab === 'budget' && (
                  <span 
                    className="px-1.5 py-0.5 rounded text-xs"
                    style={{ 
                      backgroundColor: activeTab === tab.id ? `${colors.primary}10` : colors.cardBg,
                      color: activeTab === tab.id ? colors.primary : colors.textTertiary
                    }}
                  >
                    {tab.count}
                  </span>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Content based on active tab */}
      {activeTab === 'budget' ? (
        <BudgetPlannerTab
          budgetPlans={budgetPlans}
          expenses={expenses}
          newBudget={newBudget}
          newExpense={newExpense}
          showNewBudgetModal={showNewBudgetModal}
          showNewExpenseModal={showNewExpenseModal}
          setShowNewBudgetModal={setShowNewBudgetModal}
          setShowNewExpenseModal={setShowNewExpenseModal}
          setNewBudget={setNewBudget}
          setNewExpense={setNewExpense}
          handleAddBudgetPlan={handleAddBudgetPlan}
          handleAddExpense={handleAddExpense}
          getStatusColor={getStatusColor}
          calculateBudgetMetrics={calculateBudgetMetrics}
          selectedBudgetPlanId={selectedBudgetPlanId}
          setSelectedBudgetPlanId={setSelectedBudgetPlanId}
        />
      ) : activeTab === 'documents' ? (
        <DocumentsVaultTab projectId={projectId} />
      ) : (
        <FormsTab projectId={projectId} />
      )}
    </div>
  );
};

export default ResourcesTab;