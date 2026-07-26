import React from 'react';
import { Network, Users, ArrowRight, UserPlus, Shield } from 'lucide-react';

const EvaluatorAssignment: React.FC = () => {
  return (
    <div className="w-full h-full space-y-6 overflow-y-auto pb-10 custom-scrollbar">
      {/* Workflow Builder Section */}
      <div className="bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-[#2A2B2A]">Multi-Level Evaluation Workflow</h3>
            <p className="text-[#6E6259] text-sm mt-1">Define the sequence of evaluation and approval stages.</p>
          </div>
          <button className="bg-[#E3EFE8] text-[#435C4A] hover:bg-[#688E75] hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
            Add Stage
          </button>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto pb-4">
          <WorkflowStage title="Faculty Evaluation" role="Faculty Mentor" isFirst />
          <ArrowRight className="w-5 h-5 text-[#C3B39C] shrink-0" />
          <WorkflowStage title="Industry Review" role="Industry Expert" />
          <ArrowRight className="w-5 h-5 text-[#C3B39C] shrink-0" />
          <WorkflowStage title="Moderator Review" role="Committee" />
          <ArrowRight className="w-5 h-5 text-[#C3B39C] shrink-0" />
          <WorkflowStage title="Result Publication" role="Programme Manager" isFinal />
        </div>
      </div>

      {/* Assignment Grid Section */}
      <div className="bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-6 flex flex-col h-[500px]">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-[#2A2B2A]">Evaluator Assignment</h3>
            <p className="text-[#6E6259] text-sm mt-1">Assign internal and external evaluators to specific teams.</p>
          </div>
          <div className="flex gap-2">
            <button className="border border-[#E8DFD1] text-[#2A2B2A] px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#F4F1EA] transition-colors">
              Auto-Allocate (Load Balance)
            </button>
            <button className="bg-[#688E75] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#435C4A] transition-colors">
              Save Assignments
            </button>
          </div>
        </div>

        <div className="flex-1 flex gap-6 min-h-0">
          {/* Teams List */}
          <div className="w-1/3 border border-[#E8DFD1] rounded-2xl flex flex-col overflow-hidden">
            <div className="bg-[#F4F1EA] p-3 border-b border-[#E8DFD1] font-bold text-sm text-[#2A2B2A]">Project Teams</div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {['Team Alpha (AI Healthcare)', 'Team Beta (IoT Smart City)', 'Team Gamma (FinTech)'].map((team, idx) => (
                <div key={idx} className={`p-3 border rounded-xl cursor-pointer ${idx === 0 ? 'bg-[#E3EFE8] border-[#688E75]' : 'border-[#E8DFD1] hover:bg-[#F9F8F6]'}`}>
                  <span className={`text-sm font-bold ${idx === 0 ? 'text-[#435C4A]' : 'text-[#2A2B2A]'}`}>{team}</span>
                  <div className="text-xs text-[#8B7E74] mt-1">4 Members</div>
                </div>
              ))}
            </div>
          </div>

          {/* Assigner Pane */}
          <div className="w-2/3 border border-[#E8DFD1] rounded-2xl flex flex-col overflow-hidden bg-[#F9F8F6]">
            <div className="bg-white p-4 border-b border-[#E8DFD1]">
              <h4 className="font-bold text-[#2A2B2A]">Assigned Evaluators for Team Alpha</h4>
            </div>
            <div className="flex-1 p-6 space-y-6">
              
              {/* Internal */}
              <div>
                <h5 className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider mb-3">Internal Evaluators (Faculty)</h5>
                <div className="flex gap-3">
                  <div className="bg-white border border-[#E8DFD1] px-4 py-3 rounded-xl flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#E3EFE8] rounded-full flex items-center justify-center">
                      <Users className="w-4 h-4 text-[#688E75]" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#2A2B2A]">Dr. Alan Turing</div>
                      <div className="text-[10px] text-[#C66344] font-bold">Load: 3 Teams</div>
                    </div>
                  </div>
                  <button className="border-2 border-dashed border-[#C3B39C] text-[#8B7E74] hover:border-[#688E75] hover:text-[#688E75] px-4 py-3 rounded-xl flex items-center gap-2 font-bold text-sm transition-colors">
                    <UserPlus className="w-4 h-4" /> Assign Faculty
                  </button>
                </div>
              </div>

              {/* External */}
              <div>
                <h5 className="text-[11px] font-bold text-[#8B7E74] uppercase tracking-wider mb-3">External / Industry</h5>
                <div className="flex gap-3">
                  <button className="border-2 border-dashed border-[#C3B39C] text-[#8B7E74] hover:border-[#688E75] hover:text-[#688E75] px-4 py-3 rounded-xl flex items-center gap-2 font-bold text-sm transition-colors">
                    <UserPlus className="w-4 h-4" /> Assign Industry Expert
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const WorkflowStage = ({ title, role, isFirst = false, isFinal = false }: { title: string, role: string, isFirst?: boolean, isFinal?: boolean }) => (
  <div className={`shrink-0 w-48 p-4 rounded-2xl border-2 ${isFirst ? 'border-[#688E75] bg-[#E3EFE8]' : isFinal ? 'border-[#C66344] bg-[#FFF5F2]' : 'border-[#E8DFD1] bg-white'}`}>
    <div className="flex justify-between items-start mb-2">
      <Network className={`w-5 h-5 ${isFirst ? 'text-[#435C4A]' : isFinal ? 'text-[#C66344]' : 'text-[#8B7E74]'}`} />
      {isFinal && <Shield className="w-4 h-4 text-[#C66344]" />}
    </div>
    <h4 className={`text-sm font-bold ${isFirst ? 'text-[#435C4A]' : isFinal ? 'text-[#A85135]' : 'text-[#2A2B2A]'}`}>{title}</h4>
    <span className={`text-[10px] uppercase font-bold tracking-wider mt-1 block ${isFirst ? 'text-[#688E75]' : isFinal ? 'text-[#C66344]' : 'text-[#8B7E74]'}`}>{role}</span>
  </div>
);

export default EvaluatorAssignment;
