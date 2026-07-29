import React, { useState } from 'react';
import { Plus, GripVertical, Settings2, Calendar, Target, EyeOff, Trash2 } from 'lucide-react';

interface Evaluation {
  id: number;
  name: string;
  type: string;
  milestone: string;
}

const EvaluationSetup: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'details' | 'scoring' | 'blind' | 'publishing'>('details');
  const [evaluations, setEvaluations] = useState<Evaluation[]>([
    { id: 1, name: 'Mid-Term Presentation', type: 'Internal', milestone: 'Mid-Term Review' },
    { id: 2, name: 'Final Prototype Evaluation', type: 'External', milestone: 'Final Demonstration' },
    { id: 3, name: 'Industry Mentor Review', type: 'Industry', milestone: 'Prototype Assessment' },
  ]);
  const [selectedEvalId, setSelectedEvalId] = useState<number>(1);

  const selectedEval = evaluations.find(e => e.id === selectedEvalId);

  const handleAddEvaluation = () => {
    const id = Date.now();
    setEvaluations([
      ...evaluations,
      { id, name: 'New Evaluation', type: 'Internal Assessment', milestone: 'Problem Understanding' }
    ]);
    setSelectedEvalId(id);
  };

  const handleUpdateEvaluation = (id: number, field: keyof Evaluation, value: string) => {
    setEvaluations(evaluations.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const handleDeleteEvaluation = (id: number) => {
    const updated = evaluations.filter(e => e.id !== id);
    setEvaluations(updated);
    if (selectedEvalId === id && updated.length > 0) {
      setSelectedEvalId(updated[0].id);
    }
  };

  return (
    <div className="w-full h-full flex gap-6">
      {/* Left Panel: Evaluations List */}
      <div className="w-80 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-4">
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="font-bold text-[#2A2B2A]">Evaluations</h3>
          <button type="button" onClick={handleAddEvaluation} className="p-1.5 bg-[#E3EFE8] text-[#435C4A] rounded-lg hover:bg-[#688E75] hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {evaluations.map((e) => (
            <div 
              key={e.id} 
              onClick={() => setSelectedEvalId(e.id)}
              className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all group ${
                selectedEvalId === e.id ? 'bg-[#F4F1EA] border-[#D4B57E]' : 'border-transparent hover:bg-[#F9F8F6]'
              }`}
            >
              <GripVertical className="w-4 h-4 text-[#C3B39C] cursor-grab shrink-0 mt-1" />
              <div className="flex-1">
                <h4 className={`text-sm font-bold ${selectedEvalId === e.id ? 'text-[#2A2B2A]' : 'text-[#6E6259]'}`}>{e.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] bg-white border border-[#E8DFD1] px-1.5 py-0.5 rounded font-bold text-[#8B7E74]">{e.type}</span>
                  <span className="text-[10px] text-[#8B7E74] truncate max-w-[120px]">{e.milestone}</span>
                </div>
              </div>
              <button type="button" onClick={(ev) => { ev.stopPropagation(); handleDeleteEvaluation(e.id); }} className="text-[#C66344] hover:bg-[#FFEAE4] p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity self-center">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
          {evaluations.length === 0 && (
            <p className="text-center text-[#8B7E74] text-xs font-bold mt-4">No evaluations defined.</p>
          )}
        </div>
      </div>

      {/* Right Panel: Configuration */}
      <div className="flex-1 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden">
        {selectedEval ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-[#E8DFD1] flex justify-between items-end">
              <div className="flex-1 max-w-md">
                <input 
                  type="text" 
                  className="text-xl font-bold text-[#2A2B2A] mb-1 bg-transparent border-b border-dashed border-[#A39A8D] focus:border-[#688E75] outline-none w-full pb-1" 
                  value={selectedEval.name}
                  onChange={(e) => handleUpdateEvaluation(selectedEval.id, 'name', e.target.value)}
                />
                <p className="text-[#6E6259] text-sm mt-1">Configure evaluation parameters and assessment rules.</p>
              </div>
              <button type="button" className="bg-[#688E75] hover:bg-[#435C4A] text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors">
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
                  type="button"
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
                      <input 
                        type="text" 
                        className="form-input bg-white" 
                        value={selectedEval.name} 
                        onChange={(e) => handleUpdateEvaluation(selectedEval.id, 'name', e.target.value)}
                      />
                    </FormGroup>
                    <div className="grid grid-cols-2 gap-6">
                      <FormGroup label="Associated Milestone">
                        <select 
                          className="form-select bg-white"
                          value={selectedEval.milestone}
                          onChange={(e) => handleUpdateEvaluation(selectedEval.id, 'milestone', e.target.value)}
                        >
                          <option>Problem Understanding</option>
                          <option>Literature Review</option>
                          <option>Mid-Term Review</option>
                          <option>Final Demonstration</option>
                          <option>Prototype Assessment</option>
                        </select>
                      </FormGroup>
                      <FormGroup label="Evaluation Type">
                        <select 
                          className="form-select bg-white"
                          value={selectedEval.type}
                          onChange={(e) => handleUpdateEvaluation(selectedEval.id, 'type', e.target.value)}
                        >
                          <option>Internal Assessment</option>
                          <option>External Assessment</option>
                          <option>Industry Evaluation</option>
                          <option>Peer Assessment</option>
                        </select>
                      </FormGroup>
                    </div>
                    <FormGroup label="Instructions for Evaluators">
                      <textarea className="form-textarea bg-white h-24" placeholder="Specific guidelines or focus areas for the reviewers..." />
                    </FormGroup>
                  </div>
                )}

                {activeTab === 'scoring' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-3 gap-6">
                      <FormGroup label="Total Marks"><input type="number" className="form-input bg-white" defaultValue={100} /></FormGroup>
                      <FormGroup label="Passing Criteria (%)"><input type="number" className="form-input bg-white" defaultValue={40} /></FormGroup>
                      <FormGroup label="Overall Weightage (%)"><input type="number" className="form-input bg-white" defaultValue={30} /></FormGroup>
                    </div>
                    <FormGroup label="Assessment Mode">
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 p-3 bg-white border border-[#E8DFD1] rounded-xl flex-1 cursor-pointer hover:bg-[#F9F8F6]">
                          <input type="radio" name="mode" className="form-radio text-[#688E75]" defaultChecked />
                          <span className="text-sm font-bold text-[#2A2B2A]">Rubric-based</span>
                        </label>
                        <label className="flex items-center gap-2 p-3 bg-white border border-[#E8DFD1] rounded-xl flex-1 cursor-pointer hover:bg-[#F9F8F6]">
                          <input type="radio" name="mode" className="form-radio text-[#688E75]" />
                          <span className="text-sm font-bold text-[#2A2B2A]">Direct Scoring</span>
                        </label>
                      </div>
                    </FormGroup>
                    <FormGroup label="Select Rubric Template">
                      <select className="form-select bg-white">
                        <option>Innovation & Design Rubric</option>
                        <option>Presentation Skills Rubric</option>
                        <option>Technical Implementation Rubric</option>
                      </select>
                    </FormGroup>
                  </div>
                )}

                {activeTab === 'blind' && (
                  <div className="space-y-6">
                    <div className="bg-white p-5 rounded-xl border border-[#E8DFD1] space-y-4">
                      <h4 className="font-bold text-[#2A2B2A]">Blind Evaluation Settings</h4>
                      <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F9F8F6] rounded">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-[#2A2B2A]">Enable Blind Review</span>
                          <span className="text-xs text-[#8B7E74]">Hide student and team identities from evaluators.</span>
                        </div>
                        <input type="checkbox" className="form-checkbox text-[#688E75] w-5 h-5 rounded" defaultChecked />
                      </label>
                      <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F9F8F6] rounded">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-[#2A2B2A]">Hide Peer Scores</span>
                          <span className="text-xs text-[#8B7E74]">Evaluators cannot see scores given by other evaluators.</span>
                        </div>
                        <input type="checkbox" className="form-checkbox text-[#688E75] w-5 h-5 rounded" defaultChecked />
                      </label>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-[#E8DFD1] space-y-4">
                      <h4 className="font-bold text-[#2A2B2A]">Moderation Triggers</h4>
                      <FormGroup label="Flag for Moderation if Variance Exceeds (%)">
                        <input type="number" className="form-input max-w-[150px]" defaultValue={15} />
                      </FormGroup>
                      <label className="flex items-center gap-3 p-2 hover:bg-[#F9F8F6] rounded cursor-pointer mt-2">
                        <input type="checkbox" className="form-checkbox text-[#C66344] rounded" defaultChecked />
                        <span className="text-sm font-semibold text-[#2A2B2A]">Require Head Coordinator approval for finalized scores</span>
                      </label>
                    </div>
                  </div>
                )}

                {activeTab === 'publishing' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <FormGroup label="Evaluation Start Date">
                        <input type="datetime-local" className="form-input bg-white" defaultValue="2026-10-16T09:00" />
                      </FormGroup>
                      <FormGroup label="Evaluation End Date">
                        <input type="datetime-local" className="form-input bg-white" defaultValue="2026-10-20T17:00" />
                      </FormGroup>
                    </div>
                    
                    <div className="bg-white p-5 rounded-xl border border-[#E8DFD1] space-y-4">
                      <h4 className="font-bold text-[#2A2B2A]">Result Publication Rules</h4>
                      <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-[#F9F8F6] rounded border-b border-[#E8DFD1] pb-4">
                        <span className="text-sm font-bold text-[#2A2B2A]">Auto-publish results upon completion</span>
                        <input type="checkbox" className="form-checkbox text-[#688E75] w-5 h-5 rounded" />
                      </label>
                      <div className="pt-2">
                        <FormGroup label="Scheduled Publication Date (Optional)">
                          <input type="datetime-local" className="form-input bg-white" defaultValue="2026-10-22T10:00" />
                        </FormGroup>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-[#8B7E74] font-bold">
            Select or create an evaluation to configure.
          </div>
        )}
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
