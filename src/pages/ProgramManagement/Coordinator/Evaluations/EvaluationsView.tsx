import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Users, Activity, BarChart2 } from 'lucide-react';
import EvaluationSetup from './EvaluationSetup';
import EvaluatorAssignment from './EvaluatorAssignment';
import ModerationDashboard from './ModerationDashboard';
import EvaluationAnalytics from './EvaluationAnalytics';

type Tab = 'setup' | 'assignment' | 'moderation' | 'analytics';

const EvaluationsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('setup');

  const tabs = [
    { id: 'setup', label: 'Evaluation Setup', icon: Settings },
    { id: 'assignment', label: 'Workflows & Assignment', icon: Users },
    { id: 'moderation', label: 'Live Moderation', icon: Activity },
    { id: 'analytics', label: 'Attainment & Analytics', icon: BarChart2 },
  ];

  return (
    <div className="w-full h-full p-6 space-y-6 flex flex-col">
      {/* Header & Navigation */}
      <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#2A2B2A]">Evaluations Dashboard</h2>
            <p className="text-[#6E6259] text-sm mt-1">Manage assessment lifecycles, evaluator assignments, and outcome attainment.</p>
          </div>
        </div>

        {/* Custom Tab Bar */}
        <div className="flex gap-2 bg-[#F4F1EA] p-1.5 rounded-xl border border-[#E8DFD1] w-fit">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all ${
                  isActive
                    ? 'bg-white text-[#2A2B2A] shadow-sm border border-[#E8DFD1]'
                    : 'text-[#8B7E74] hover:text-[#2A2B2A]'
                }`}
              >
                <tab.icon className={`w-4 h-4 ${isActive ? 'text-[#688E75]' : ''}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'setup' && (
            <motion.div key="setup" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute inset-0">
              <EvaluationSetup />
            </motion.div>
          )}
          {activeTab === 'assignment' && (
            <motion.div key="assignment" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute inset-0">
              <EvaluatorAssignment />
            </motion.div>
          )}
          {activeTab === 'moderation' && (
            <motion.div key="moderation" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute inset-0">
              <ModerationDashboard />
            </motion.div>
          )}
          {activeTab === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute inset-0">
              <EvaluationAnalytics />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EvaluationsView;
