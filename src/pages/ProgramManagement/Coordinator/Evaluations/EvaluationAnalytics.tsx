import React from 'react';
import { Target, TrendingUp, BarChart2, Award } from 'lucide-react';

const EvaluationAnalytics: React.FC = () => {
  return (
    <div className="w-full h-full space-y-6 overflow-y-auto pb-10 custom-scrollbar">
      
      {/* Top Overview Cards */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-[#688E75] text-white p-6 rounded-[24px] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#E3EFE8]">Avg Programme Score</h4>
            <Award className="w-6 h-6 text-[#E3EFE8]" />
          </div>
          <div className="text-4xl font-black">78.5%</div>
        </div>
        
        <div className="bg-white border border-[#E8DFD1] p-6 rounded-[24px] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#8B7E74]">Pass Percentage</h4>
            <TrendingUp className="w-6 h-6 text-[#688E75]" />
          </div>
          <div className="text-4xl font-black text-[#2A2B2A]">94%</div>
        </div>
        
        <div className="bg-white border border-[#E8DFD1] p-6 rounded-[24px] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#8B7E74]">Evaluations Completed</h4>
            <Target className="w-6 h-6 text-[#C66344]" />
          </div>
          <div className="text-4xl font-black text-[#2A2B2A]">142<span className="text-lg text-[#8B7E74] font-bold">/150</span></div>
        </div>

        <div className="bg-white border border-[#E8DFD1] p-6 rounded-[24px] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#8B7E74]">CO Attainment Avg</h4>
            <BarChart2 className="w-6 h-6 text-[#D4B57E]" />
          </div>
          <div className="text-4xl font-black text-[#2A2B2A]">2.8<span className="text-lg text-[#8B7E74] font-bold">/3.0</span></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Outcome Attainment (COs/POs) */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-xl font-bold text-[#2A2B2A] mb-6">Outcome Attainment (CO)</h3>
          
          <div className="space-y-4">
            {[
              { id: 'CO1', label: 'Problem Identification', value: 90 },
              { id: 'CO2', label: 'Design Methodology', value: 75 },
              { id: 'CO3', label: 'Implementation Skills', value: 82 },
              { id: 'CO4', label: 'Testing & Validation', value: 65 },
              { id: 'CO5', label: 'Communication & Ethics', value: 88 },
            ].map(co => (
              <div key={co.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-[#2A2B2A]">{co.id} <span className="text-[#8B7E74] font-semibold">- {co.label}</span></span>
                  <span className="font-bold text-[#688E75]">{co.value}%</span>
                </div>
                <div className="w-full bg-[#F4F1EA] h-3 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${co.value > 80 ? 'bg-[#688E75]' : co.value > 70 ? 'bg-[#D4B57E]' : 'bg-[#C66344]'}`} 
                    style={{ width: `${co.value}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Team Performance Trends */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-xl font-bold text-[#2A2B2A] mb-6">Team Performance Trends</h3>
          
          <div className="relative h-64 w-full flex items-end justify-between px-4 pb-8 pt-4 border-l border-b border-[#E8DFD1]">
            {/* Mock Chart Columns */}
            {[
              { milestone: 'M1', score: 65 },
              { milestone: 'M2', score: 72 },
              { milestone: 'M3', score: 68 },
              { milestone: 'M4', score: 85 },
              { milestone: 'M5', score: 92 },
            ].map(data => (
              <div key={data.milestone} className="relative flex flex-col items-center w-12 h-full justify-end group">
                <span className="absolute -top-6 text-xs font-bold text-[#688E75] opacity-0 group-hover:opacity-100 transition-opacity">
                  {data.score}%
                </span>
                <div 
                  className="w-full bg-[#E3EFE8] border-2 border-[#688E75] rounded-t-lg hover:bg-[#688E75] transition-colors" 
                  style={{ height: `${data.score}%` }} 
                />
                <span className="absolute -bottom-6 text-xs font-bold text-[#8B7E74]">{data.milestone}</span>
              </div>
            ))}
            
            {/* Chart Grid Lines */}
            <div className="absolute top-0 left-0 w-full border-t border-dashed border-[#E8DFD1] -z-10" />
            <div className="absolute top-1/2 left-0 w-full border-t border-dashed border-[#E8DFD1] -z-10" />
          </div>
        </div>
      </div>

    </div>
  );
};

export default EvaluationAnalytics;
