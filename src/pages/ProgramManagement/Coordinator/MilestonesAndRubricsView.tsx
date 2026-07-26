import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarCheck, FileBadge } from 'lucide-react';
import MilestoneBuilder from './MilestoneBuilder';
import RubricBuilder from './RubricBuilder';

const MilestonesAndRubricsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'milestones' | 'rubrics'>('milestones');

  return (
    <div className="w-full h-full p-6 space-y-6 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
        <div>
          <h2 className="text-2xl font-bold text-[#2A2B2A]">Academics & Evaluation</h2>
          <p className="text-[#6E6259] text-sm mt-1">Configure project milestones and assessment rubrics.</p>
        </div>
        
        {/* Toggle Switch */}
        <div className="flex bg-[#F4F1EA] p-1.5 rounded-xl border border-[#E8DFD1]">
          <button
            onClick={() => setActiveTab('milestones')}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-sm transition-all ${
              activeTab === 'milestones'
                ? 'bg-white text-[#2A2B2A] shadow-sm'
                : 'text-[#8B7E74] hover:text-[#2A2B2A]'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            Milestones
          </button>
          <button
            onClick={() => setActiveTab('rubrics')}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-sm transition-all ${
              activeTab === 'rubrics'
                ? 'bg-white text-[#2A2B2A] shadow-sm'
                : 'text-[#8B7E74] hover:text-[#2A2B2A]'
            }`}
          >
            <FileBadge className="w-4 h-4" />
            Rubrics
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'milestones' ? (
            <motion.div
              key="milestones"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-0"
            >
              <MilestoneBuilder />
            </motion.div>
          ) : (
            <motion.div
              key="rubrics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute inset-0"
            >
              <RubricBuilder />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MilestonesAndRubricsView;
