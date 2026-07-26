import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Plus, Target, Book, LayoutGrid, CheckSquare } from 'lucide-react';

const ProgramSetupView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'details' | 'outcomes' | 'pbl' | 'evaluation'>('details');

  return (
    <div className="w-full h-full p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
        <div>
          <h2 className="text-2xl font-bold text-[#2A2B2A]">Program Setup</h2>
          <p className="text-[#6E6259] text-sm mt-1">Define your program structure, outcomes, and PBL models.</p>
        </div>
        <button className="bg-[#688E75] hover:bg-[#435C4A] text-white px-6 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-2">
          <Save className="w-4 h-4" />
          Save Setup
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 bg-white p-2 rounded-2xl shadow-sm border border-[#E8DFD1] w-fit">
        {[
          { id: 'details', label: 'Basic Details', icon: Book },
          { id: 'outcomes', label: 'CO / PO / PEO', icon: Target },
          { id: 'pbl', label: 'PBL Model', icon: LayoutGrid },
          { id: 'evaluation', label: 'Evaluation Scheme', icon: CheckSquare },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-[#E3EFE8] text-[#435C4A]'
                : 'text-[#8B7E74] hover:bg-[#F4F1EA] hover:text-[#2A2B2A]'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-8">
        <AnimateTab tab={activeTab}>
          {activeTab === 'details' && (
            <div className="space-y-6 max-w-3xl">
              <div className="grid grid-cols-2 gap-6">
                <FormGroup label="Program Name">
                  <input type="text" className="form-input" placeholder="e.g. B.Tech Computer Science" />
                </FormGroup>
                <FormGroup label="Department">
                  <select className="form-select">
                    <option>Computer Science & Engineering</option>
                    <option>Electronics & Communication</option>
                  </select>
                </FormGroup>
                <FormGroup label="Academic Year">
                  <input type="text" className="form-input" placeholder="e.g. 2024-2025" />
                </FormGroup>
                <FormGroup label="Semester">
                  <select className="form-select">
                    <option>Semester 1</option>
                    <option>Semester 2</option>
                  </select>
                </FormGroup>
                <FormGroup label="Batch">
                  <input type="text" className="form-input" placeholder="e.g. 2024" />
                </FormGroup>
                <FormGroup label="Credits">
                  <input type="number" className="form-input" placeholder="e.g. 4" />
                </FormGroup>
              </div>
              <FormGroup label="Course Mapping">
                <textarea className="form-textarea h-24" placeholder="Enter course codes separated by commas..." />
              </FormGroup>
            </div>
          )}

          {activeTab === 'outcomes' && (
            <div className="space-y-8">
              <OutcomeSection title="Program Educational Objectives (PEO)" />
              <div className="w-full h-px bg-[#E8DFD1]" />
              <OutcomeSection title="Program Outcomes (PO)" />
              <div className="w-full h-px bg-[#E8DFD1]" />
              <OutcomeSection title="Course Outcomes (CO)" showBloom />
            </div>
          )}

          {activeTab === 'pbl' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['Individual', 'Group', 'Interdisciplinary', 'Industry-sponsored'].map((model) => (
                <label key={model} className="cursor-pointer">
                  <input type="radio" name="pblModel" className="peer sr-only" />
                  <div className="p-6 border-2 border-[#E8DFD1] rounded-2xl peer-checked:border-[#688E75] peer-checked:bg-[#E3EFE8] transition-all text-center">
                    <span className="font-bold text-[#2A2B2A]">{model}</span>
                  </div>
                </label>
              ))}
            </div>
          )}

          {activeTab === 'evaluation' && (
            <div className="space-y-6 max-w-3xl">
              <h3 className="text-lg font-bold text-[#2A2B2A] mb-4">Define Evaluation Scheme</h3>
              <div className="flex items-center gap-4 bg-[#F4F1EA] p-4 rounded-xl">
                <div className="flex-1">
                  <FormGroup label="Component Name">
                    <input type="text" className="form-input bg-white" placeholder="e.g. Mid-term Review" />
                  </FormGroup>
                </div>
                <div className="w-32">
                  <FormGroup label="Weightage (%)">
                    <input type="number" className="form-input bg-white" placeholder="20" />
                  </FormGroup>
                </div>
                <div className="pt-6">
                  <button className="p-2.5 bg-[#688E75] text-white rounded-xl hover:bg-[#435C4A] transition-colors">
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              {/* Mock Scheme List */}
              <div className="space-y-3">
                <div className="flex justify-between items-center p-4 border border-[#E8DFD1] rounded-xl">
                  <span className="font-bold text-[#2A2B2A]">Final Presentation</span>
                  <span className="text-[#688E75] font-black">50%</span>
                </div>
                <div className="flex justify-between items-center p-4 border border-[#E8DFD1] rounded-xl">
                  <span className="font-bold text-[#2A2B2A]">Continuous Assessment</span>
                  <span className="text-[#688E75] font-black">30%</span>
                </div>
              </div>
            </div>
          )}
        </AnimateTab>
      </div>
    </div>
  );
};

// Helper Components
const FormGroup = ({ label, children }: { label: string, children: React.ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider">{label}</label>
    {children}
  </div>
);

const OutcomeSection = ({ title, showBloom = false }: { title: string, showBloom?: boolean }) => (
  <div>
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-bold text-[#2A2B2A]">{title}</h3>
      <button className="text-[#688E75] hover:text-[#435C4A] font-bold text-sm flex items-center gap-1">
        <Plus className="w-4 h-4" /> Add Item
      </button>
    </div>
    <div className="space-y-3">
      <div className="flex gap-4">
        <input type="text" className="form-input flex-1" placeholder="Enter description..." />
        {showBloom && (
          <select className="form-select w-48">
            <option>Remember</option>
            <option>Understand</option>
            <option>Apply</option>
            <option>Analyze</option>
            <option>Evaluate</option>
            <option>Create</option>
          </select>
        )}
      </div>
    </div>
  </div>
);

const AnimateTab = ({ tab, children }: { tab: string, children: React.ReactNode }) => (
  <motion.div
    key={tab}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

export default ProgramSetupView;
