import React, { useState } from 'react';
import { Plus, GripVertical, Settings2, Calendar, Target, EyeOff } from 'lucide-react';

const EVALUATIONS = [
  { id: 1, name: 'Mid-Term Presentation', type: 'Internal', milestone: 'Mid-Term Review' },
  { id: 2, name: 'Final Prototype Evaluation', type: 'External', milestone: 'Final Demonstration' },
  { id: 3, name: 'Industry Mentor Review', type: 'Industry', milestone: 'Prototype Assessment' },
];

const EvaluationSetup: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'details' | 'scoring' | 'blind' | 'publishing'>('details');

  return (
    <div className="w-full h-full flex gap-6">
      {/* Left Panel: Evaluations List */}
      <div className="w-80 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-4">
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="font-bold text-[#2A2B2A]">Evaluations</h3>
          <button className="p-1.5 bg-[#E3EFE8] text-[#435C4A] rounded-lg hover:bg-[#688E75] hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {EVALUATIONS.map((e, idx) => (
            <div key={e.id} className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
              idx === 0 ? 'bg-[#F4F1EA] border-[#D4B57E]' : 'border-transparent hover:bg-[#F9F8F6]'
            }`}>
              <GripVertical className="w-4 h-4 text-[#C3B39C] cursor-grab shrink-0 mt-1" />
              <div>
                <h4 className={`text-sm font-bold ${idx === 0 ? 'text-[#2A2B2A]' : 'text-[#6E6259]'}`}>{e.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] bg-white border border-[#E8DFD1] px-1.5 py-0.5 rounded font-bold text-[#8B7E74]">{e.type}</span>
                  <span className="text-[10px] text-[#8B7E74] truncate max-w-[120px]">{e.milestone}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel: Configuration */}
      <div className="flex-1 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[#E8DFD1] flex justify-between items-end">
          <div>
            <h2 className="text-xl font-bold text-[#2A2B2A] mb-1">Mid-Term Presentation</h2>
            <p className="text-[#6E6259] text-sm">Configure evaluation parameters and assessment rules.</p>
          </div>
          <button className="bg-[#688E75] hover:bg-[#435C4A] text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors">
            Save Setup
          </button>
        </div>

        {/* Config Tabs */}
        <div className="flex px-6 pt-4 space-x-6 border-b border-[#E8DFD1]">
          {[
            { id: 'details', label: 'Basic Details', icon: Settings2 },
            { id: 'scoring', label: 'Scoring Rules', icon: Target },
            { id: 'blind', label: 'Blind Eval & Moderation', icon: EyeOff },
            { id: 'publishing', label: 'Schedule & Publishing', icon: Calendar },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 pb-3 px-1 text-sm font-bold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[#688E75] text-[#2A2B2A]'
                  : 'border-transparent text-[#8B7E74] hover:text-[#2A2B2A]'
              }`}
            >
              <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-[#688E75]' : ''}`} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Config Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F4F1EA]/30">
          <div className="max-w-3xl">
            {activeTab === 'details' && (
              <div className="space-y-6">
                <FormGroup label="Evaluation Name">
                  <input type="text" className="form-input bg-white" defaultValue="Mid-Term Presentation" />
                </FormGroup>
                <div className="grid grid-cols-2 gap-6">
                  <FormGroup label="Associated Milestone">
                    <select className="form-select bg-white">
                      <option>Problem Understanding</option>
                      <option>Literature Review</option>
                      <option selected>Mid-Term Review</option>
                      <option>Final Demonstration</option>
                    </select>
                  </FormGroup>
                  <FormGroup label="Evaluation Type">
                    <select className="form-select bg-white">
                      <option selected>Internal Assessment</option>
                      <option>External Assessment</option>
                      <option>Industry Evaluation</option>
                      <option>Peer Assessment</option>
                      <option>Self Assessment</option>
                      <option>Viva Evaluation</option>
                    </select>
                  </FormGroup>
                  <FormGroup label="Evaluation Mode">
                    <select className="form-select bg-white">
                      <option>Individual</option>
                      <option selected>Team</option>
                      <option>Hybrid (Individual + Team)</option>
                      <option>Presentation-based</option>
                    </select>
                  </FormGroup>
                </div>
              </div>
            )}

            {activeTab === 'scoring' && (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-6">
                  <FormGroup label="Total Marks"><input type="number" className="form-input bg-white" defaultValue={50} /></FormGroup>
                  <FormGroup label="Passing Criteria"><input type="number" className="form-input bg-white" defaultValue={25} /></FormGroup>
                  <FormGroup label="Weightage (%)"><input type="number" className="form-input bg-white" defaultValue={20} /></FormGroup>
                </div>
                
                <div className="bg-white p-6 rounded-xl border border-[#E8DFD1] space-y-4">
                  <h3 className="font-bold text-[#2A2B2A]">Multi-Evaluator Score Aggregation</h3>
                  <p className="text-sm text-[#6E6259]">How should final scores be calculated if multiple evaluators assess the same team?</p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      'Weighted Average',
                      'Average of Evaluators',
                      'Best Score',
                      'Highest & Lowest Removed'
                    ].map(method => (
                      <label key={method} className="flex items-center gap-3 p-3 border border-[#E8DFD1] rounded-lg cursor-pointer hover:bg-[#F4F1EA]">
                        <input type="radio" name="aggregation" className="form-radio text-[#688E75]" defaultChecked={method === 'Average of Evaluators'} />
                        <span className="text-sm font-semibold">{method}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'blind' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border border-[#E8DFD1] space-y-4">
                  <h3 className="font-bold text-[#2A2B2A]">Anonymous & Blind Evaluation</h3>
                  
                  <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F4F1EA] rounded">
                    <div>
                      <span className="text-sm font-bold text-[#2A2B2A] block">Anonymous Student Identities</span>
                      <span className="text-xs text-[#8B7E74]">Hide student names and IDs from evaluators</span>
                    </div>
                    <input type="checkbox" className="form-checkbox text-[#688E75] w-5 h-5 rounded" />
                  </label>
                  
                  <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F4F1EA] rounded">
                    <div>
                      <span className="text-sm font-bold text-[#2A2B2A] block">Anonymous Evaluator Identities</span>
                      <span className="text-xs text-[#8B7E74]">Hide evaluator names from students (feedback)</span>
                    </div>
                    <input type="checkbox" className="form-checkbox text-[#688E75] w-5 h-5 rounded" defaultChecked />
                  </label>
                </div>
                
                <div className="bg-white p-6 rounded-xl border border-[#E8DFD1] space-y-4">
                  <h3 className="font-bold text-[#2A2B2A]">Moderation & Outlier Detection</h3>
                  <FormGroup label="Auto-flag Score Discrepancies (%)">
                    <input type="number" className="form-input bg-white w-32" defaultValue={15} />
                    <span className="text-xs text-[#8B7E74] mt-1">Flags evaluations where multiple reviewers differ by more than this percentage.</span>
                  </FormGroup>
                </div>
              </div>
            )}

            {activeTab === 'publishing' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <FormGroup label="Evaluation Window Starts"><input type="date" className="form-input bg-white" defaultValue="2026-10-18" /></FormGroup>
                  <FormGroup label="Evaluation Window Ends"><input type="date" className="form-input bg-white" defaultValue="2026-10-25" /></FormGroup>
                </div>
                
                <div className="bg-white p-6 rounded-xl border border-[#E8DFD1] space-y-4">
                  <h3 className="font-bold text-[#2A2B2A]">Result Publication Workflow</h3>
                  <FormGroup label="Auto-Publish Results Date">
                    <input type="date" className="form-input bg-white" />
                  </FormGroup>
                  
                  <label className="flex items-center justify-between cursor-pointer mt-4 border-t border-[#E8DFD1] pt-4">
                    <div>
                      <span className="text-sm font-bold text-[#2A2B2A] block">Require Programme Manager Approval</span>
                      <span className="text-xs text-[#8B7E74]">Scores remain in "Draft" state until explicitly published</span>
                    </div>
                    <input type="checkbox" className="form-checkbox text-[#688E75] w-5 h-5 rounded" defaultChecked />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const FormGroup = ({ label, children }: { label: string, children: React.ReactNode }) => (
  <div className="flex flex-col gap-2">
    <label className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider">{label}</label>
    {children}
  </div>
);

export default EvaluationSetup;
