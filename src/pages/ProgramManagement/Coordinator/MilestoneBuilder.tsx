import React, { useState } from 'react';
import { Plus, GripVertical, Settings2, FileText, CheckCircle, Target, Users, LayoutList } from 'lucide-react';

const MILESTONES = [
  { id: 1, name: 'Problem Understanding', date: 'Oct 15, 2026' },
  { id: 2, name: 'Literature Review', date: 'Oct 30, 2026' },
  { id: 3, name: 'Prototype Design', date: 'Nov 15, 2026' },
];

const MilestoneBuilder: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'submission' | 'assessment' | 'outcomes' | 'deliverables'>('timeline');

  return (
    <div className="w-full h-full flex gap-6">
      {/* Left Panel: Milestone List */}
      <div className="w-72 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-4">
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="font-bold text-[#2A2B2A]">Milestones</h3>
          <button className="p-1.5 bg-[#E3EFE8] text-[#435C4A] rounded-lg hover:bg-[#688E75] hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {MILESTONES.map((m, idx) => (
            <div key={m.id} className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
              idx === 0 ? 'bg-[#F4F1EA] border-[#D4B57E]' : 'border-transparent hover:bg-[#F9F8F6]'
            }`}>
              <GripVertical className="w-4 h-4 text-[#C3B39C] cursor-grab" />
              <div>
                <h4 className={`text-sm font-bold ${idx === 0 ? 'text-[#2A2B2A]' : 'text-[#6E6259]'}`}>{m.name}</h4>
                <p className="text-[10px] text-[#8B7E74] font-semibold mt-0.5">{m.date}</p>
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
            <h2 className="text-xl font-bold text-[#2A2B2A] mb-1">Problem Understanding</h2>
            <p className="text-[#6E6259] text-sm">Configure settings and requirements for this milestone.</p>
          </div>
          <button className="bg-[#2A2B2A] hover:bg-black text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors">
            Save Milestone
          </button>
        </div>

        {/* Config Tabs */}
        <div className="flex px-6 pt-4 space-x-6 border-b border-[#E8DFD1]">
          {[
            { id: 'timeline', label: 'Timeline', icon: Settings2 },
            { id: 'submission', label: 'Submission', icon: FileText },
            { id: 'deliverables', label: 'Checklist', icon: CheckCircle },
            { id: 'assessment', label: 'Assessment', icon: Users },
            { id: 'outcomes', label: 'Outcomes', icon: Target },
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
            {activeTab === 'timeline' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <FormGroup label="Opening Date"><input type="date" className="form-input bg-white" defaultValue="2026-10-01" /></FormGroup>
                  <FormGroup label="Submission Deadline"><input type="date" className="form-input bg-white" defaultValue="2026-10-15" /></FormGroup>
                  <FormGroup label="Review Window Starts"><input type="date" className="form-input bg-white" defaultValue="2026-10-16" /></FormGroup>
                  <FormGroup label="Score Publication Date"><input type="date" className="form-input bg-white" defaultValue="2026-10-20" /></FormGroup>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E8DFD1]">
                  <FormGroup label="Late Submission Policy">
                    <select className="form-select">
                      <option>Strict (No late submissions)</option>
                      <option>Grace Period (24 hours)</option>
                      <option>Penalty (-10% per day)</option>
                    </select>
                  </FormGroup>
                </div>
              </div>
            )}

            {activeTab === 'submission' && (
              <div className="space-y-6">
                <FormGroup label="Allowed Formats (Multiple)">
                  <div className="flex flex-wrap gap-2">
                    {['PDF Reports', 'PPT Presentations', 'Git Repository', 'Videos', 'Images'].map(fmt => (
                      <label key={fmt} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-[#E8DFD1] cursor-pointer">
                        <input type="checkbox" className="form-checkbox text-[#C66344] rounded" defaultChecked={fmt === 'PDF Reports'} />
                        <span className="text-sm font-semibold">{fmt}</span>
                      </label>
                    ))}
                  </div>
                </FormGroup>
                <div className="grid grid-cols-2 gap-6 bg-white p-4 rounded-xl border border-[#E8DFD1]">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm font-bold text-[#2A2B2A]">Allow Multiple Files</span>
                    <input type="checkbox" className="form-checkbox text-[#688E75] w-5 h-5 rounded" defaultChecked />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm font-bold text-[#2A2B2A]">Final Submission Lock</span>
                    <input type="checkbox" className="form-checkbox text-[#688E75] w-5 h-5 rounded" defaultChecked />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'assessment' && (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-6">
                  <FormGroup label="Total Marks"><input type="number" className="form-input bg-white" defaultValue={20} /></FormGroup>
                  <FormGroup label="Weightage (%)"><input type="number" className="form-input bg-white" defaultValue={10} /></FormGroup>
                  <FormGroup label="Evaluation Type">
                    <select className="form-select bg-white">
                      <option>Formative</option>
                      <option>Summative</option>
                    </select>
                  </FormGroup>
                </div>
                <FormGroup label="Rubric Template">
                  <select className="form-select bg-white">
                    <option>Problem Analysis Rubric v1</option>
                    <option>Innovation & Design Rubric</option>
                  </select>
                </FormGroup>
                <FormGroup label="Assigned Reviewers (Multi-source)">
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 bg-white border border-[#E8DFD1] rounded-xl">
                      <input type="checkbox" className="form-checkbox text-[#C66344] w-5 h-5 rounded" defaultChecked />
                      <span className="font-bold text-[#2A2B2A]">Faculty Mentor</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-white border border-[#E8DFD1] rounded-xl">
                      <input type="checkbox" className="form-checkbox text-[#C66344] w-5 h-5 rounded" defaultChecked />
                      <span className="font-bold text-[#2A2B2A]">Industry Mentor</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-white border border-[#E8DFD1] rounded-xl">
                      <input type="checkbox" className="form-checkbox text-[#C66344] w-5 h-5 rounded" />
                      <span className="font-bold text-[#2A2B2A]">Peer Review</span>
                    </label>
                  </div>
                </FormGroup>
              </div>
            )}

            {activeTab === 'outcomes' && (
              <div className="bg-white p-6 rounded-xl border border-[#E8DFD1] space-y-6">
                <p className="text-sm text-[#6E6259] font-semibold mb-4">Map this milestone to program outcomes for accreditation analytics.</p>
                
                <FormGroup label="Course Outcomes (CO)">
                  <input type="text" className="form-input" placeholder="e.g. CO1, CO2" defaultValue="CO1, CO3" />
                </FormGroup>
                <FormGroup label="Programme Outcomes (PO)">
                  <input type="text" className="form-input" placeholder="e.g. PO1, PO2" defaultValue="PO2" />
                </FormGroup>
                <FormGroup label="Bloom's Taxonomy Levels">
                  <select className="form-select" multiple size={3}>
                    <option>Remember</option>
                    <option>Understand</option>
                    <option selected>Apply</option>
                    <option selected>Analyze</option>
                    <option>Evaluate</option>
                  </select>
                </FormGroup>
              </div>
            )}

            {activeTab === 'deliverables' && (
              <div className="space-y-4">
                <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-[#E8DFD1]">
                  <input type="text" className="form-input flex-1" placeholder="e.g. Design Document" />
                  <button className="bg-[#688E75] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#435C4A]">Add</button>
                </div>
                
                <div className="space-y-2">
                  {['Problem Definition PDF', 'Reference Links Array', 'Initial Gantt Chart'].map((item) => (
                    <div key={item} className="flex justify-between items-center p-4 bg-white border border-[#E8DFD1] rounded-xl">
                      <div className="flex items-center gap-3">
                        <LayoutList className="w-4 h-4 text-[#8B7E74]" />
                        <span className="font-bold text-[#2A2B2A]">{item}</span>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#C66344] bg-[#F4F1EA] px-2 py-1 rounded">Mandatory</span>
                    </div>
                  ))}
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

export default MilestoneBuilder;
