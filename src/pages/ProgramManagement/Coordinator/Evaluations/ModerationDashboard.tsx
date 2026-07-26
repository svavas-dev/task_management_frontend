import React from 'react';
import { AlertTriangle, CheckCircle, Search, Edit3, MessageSquare } from 'lucide-react';

const ModerationDashboard: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col space-y-6">
      
      {/* Top Stats */}
      <div className="grid grid-cols-4 gap-6">
        <StatCard title="Total Teams" value="45" />
        <StatCard title="Evaluations Completed" value="38" />
        <StatCard title="Pending Moderation" value="5" alert />
        <StatCard title="Flagged (Discrepancy)" value="2" alert />
      </div>

      <div className="flex-1 bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-[#E8DFD1] flex justify-between items-center bg-[#F9F8F6]">
          <div>
            <h3 className="text-xl font-bold text-[#2A2B2A]">Live Moderation & Results</h3>
            <p className="text-[#6E6259] text-sm mt-1">Review scores, resolve discrepancies, and finalize evaluation results.</p>
          </div>
          
          <div className="flex gap-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8B7E74] absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" placeholder="Search team or evaluator..." className="pl-9 pr-4 py-2 border border-[#E8DFD1] rounded-xl text-sm outline-none focus:border-[#688E75]" />
            </div>
            <button className="bg-[#688E75] text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-[#435C4A] transition-colors">
              Approve All Valid
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F4F1EA] sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1]">Team / Student</th>
                <th className="p-4 text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1]">Faculty Score</th>
                <th className="p-4 text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1]">Industry Score</th>
                <th className="p-4 text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1]">Calculated (Avg)</th>
                <th className="p-4 text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1]">Status</th>
                <th className="p-4 text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD1]">
              
              {/* Row 1: Valid */}
              <tr className="hover:bg-[#F9F8F6]">
                <td className="p-4">
                  <div className="font-bold text-[#2A2B2A]">Team Alpha</div>
                  <div className="text-xs text-[#8B7E74]">AI Healthcare</div>
                </td>
                <td className="p-4 font-semibold text-[#2A2B2A]">85/100</td>
                <td className="p-4 font-semibold text-[#2A2B2A]">88/100</td>
                <td className="p-4 font-bold text-[#688E75]">86.5/100</td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E3EFE8] text-[#435C4A] text-xs font-bold">
                    <CheckCircle className="w-3.5 h-3.5" /> Auto-Approved
                  </span>
                </td>
                <td className="p-4">
                  <button className="text-[#8B7E74] hover:text-[#2A2B2A] transition-colors"><MessageSquare className="w-5 h-5" /></button>
                </td>
              </tr>

              {/* Row 2: Flagged */}
              <tr className="bg-[#FFF5F2] hover:bg-[#FFEAE4]">
                <td className="p-4">
                  <div className="font-bold text-[#2A2B2A]">Team Beta</div>
                  <div className="text-xs text-[#8B7E74]">IoT Smart City</div>
                </td>
                <td className="p-4 font-semibold text-[#C66344]">92/100</td>
                <td className="p-4 font-semibold text-[#C66344]">65/100</td>
                <td className="p-4 font-bold text-[#A85135]">78.5/100</td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C66344] text-white text-xs font-bold shadow-sm">
                    <AlertTriangle className="w-3.5 h-3.5" /> High Discrepancy (27%)
                  </span>
                </td>
                <td className="p-4 flex gap-3">
                  <button className="text-[#C66344] hover:text-[#A85135] font-bold text-sm flex items-center gap-1">
                    <Edit3 className="w-4 h-4" /> Override
                  </button>
                </td>
              </tr>

              {/* Row 3: Pending */}
              <tr className="hover:bg-[#F9F8F6]">
                <td className="p-4">
                  <div className="font-bold text-[#2A2B2A]">Team Gamma</div>
                  <div className="text-xs text-[#8B7E74]">FinTech</div>
                </td>
                <td className="p-4 font-semibold text-[#2A2B2A]">78/100</td>
                <td className="p-4 font-semibold text-[#8B7E74] italic">Pending...</td>
                <td className="p-4 font-bold text-[#8B7E74]">-</td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F1EA] text-[#6E6259] text-xs font-bold">
                    In Progress
                  </span>
                </td>
                <td className="p-4">
                  <button className="text-[#8B7E74] hover:text-[#2A2B2A] transition-colors"><MessageSquare className="w-5 h-5" /></button>
                </td>
              </tr>

            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

const StatCard = ({ title, value, alert = false }: { title: string, value: string, alert?: boolean }) => (
  <div className={`p-6 rounded-[24px] border shadow-sm ${alert ? 'bg-[#FFF5F2] border-[#C66344]' : 'bg-white border-[#E8DFD1]'}`}>
    <h4 className={`text-sm font-bold uppercase tracking-wider mb-2 ${alert ? 'text-[#C66344]' : 'text-[#8B7E74]'}`}>{title}</h4>
    <div className={`text-4xl font-black ${alert ? 'text-[#A85135]' : 'text-[#2A2B2A]'}`}>{value}</div>
  </div>
);

export default ModerationDashboard;
