import React from 'react';
import { Plus, GripVertical } from 'lucide-react';

const RUBRICS = [
  { id: 1, name: 'Problem Analysis (B.Tech)', status: 'Published' },
  { id: 2, name: 'Innovation & Design', status: 'Draft' },
  { id: 3, name: 'Final Demo Evaluation', status: 'Published' },
];

const RubricBuilder: React.FC = () => {
  return (
    <div className="w-full h-full flex gap-6">
      {/* Left Panel: Rubrics List */}
      <div className="w-72 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-4">
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="font-bold text-[#2A2B2A]">Templates</h3>
          <button className="p-1.5 bg-[#E3EFE8] text-[#435C4A] rounded-lg hover:bg-[#688E75] hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {RUBRICS.map((r, idx) => (
            <div key={r.id} className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
              idx === 0 ? 'bg-[#F4F1EA] border-[#D4B57E]' : 'border-transparent hover:bg-[#F9F8F6]'
            }`}>
              <div>
                <h4 className={`text-sm font-bold ${idx === 0 ? 'text-[#2A2B2A]' : 'text-[#6E6259]'}`}>{r.name}</h4>
                <p className="text-[10px] text-[#8B7E74] font-semibold mt-0.5">{r.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel: Rubric Editor */}
      <div className="flex-1 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[#E8DFD1] flex justify-between items-end bg-[#F9F8F6]">
          <div className="w-full max-w-md">
            <input type="text" className="text-xl font-bold text-[#2A2B2A] bg-transparent border-b border-dashed border-[#A39A8D] focus:border-[#688E75] outline-none w-full pb-1 mb-2" defaultValue="Problem Analysis (B.Tech)" />
            <div className="flex gap-4 text-xs font-bold text-[#8B7E74] uppercase tracking-wider">
              <span>Marks-based (100)</span>
              <span>Faculty: 50% | Industry: 50%</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="bg-white border border-[#E8DFD1] text-[#2A2B2A] hover:bg-[#F4F1EA] px-4 py-2 rounded-xl text-sm font-bold transition-colors">
              Clone
            </button>
            <button className="bg-[#688E75] hover:bg-[#435C4A] text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors">
              Publish Template
            </button>
          </div>
        </div>

        {/* Matrix Editor */}
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-[#2A2B2A]">Criteria Matrix</h3>
            <button className="text-[#688E75] font-bold text-sm flex items-center gap-1 hover:text-[#435C4A]">
              <Plus className="w-4 h-4" /> Add Level
            </button>
          </div>

          <div className="w-full border border-[#E8DFD1] rounded-2xl overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-[250px_1fr_1fr_1fr] bg-[#F4F1EA] border-b border-[#E8DFD1]">
              <div className="p-4 font-bold text-sm text-[#6E6259]">Criteria</div>
              <div className="p-4 text-center border-l border-[#E8DFD1]">
                <div className="font-bold text-sm text-[#435C4A]">Excellent</div>
                <div className="text-[10px] font-bold text-[#8B7E74] mt-1">90-100%</div>
              </div>
              <div className="p-4 text-center border-l border-[#E8DFD1]">
                <div className="font-bold text-sm text-[#D4B57E]">Good</div>
                <div className="text-[10px] font-bold text-[#8B7E74] mt-1">70-89%</div>
              </div>
              <div className="p-4 text-center border-l border-[#E8DFD1]">
                <div className="font-bold text-sm text-[#C66344]">Developing</div>
                <div className="text-[10px] font-bold text-[#8B7E74] mt-1">0-69%</div>
              </div>
            </div>

            {/* Row 1 */}
            <div className="grid grid-cols-[250px_1fr_1fr_1fr] border-b border-[#E8DFD1]">
              <div className="p-4 bg-[#F9F8F6]">
                <div className="flex items-center gap-2 mb-2">
                  <GripVertical className="w-4 h-4 text-[#C3B39C] cursor-grab shrink-0" />
                  <input type="text" className="font-bold text-sm text-[#2A2B2A] bg-transparent outline-none w-full" defaultValue="Problem Understanding" />
                </div>
                <div className="flex items-center justify-between mt-3 text-xs">
                  <span className="text-[#6E6259] font-bold">Weightage:</span>
                  <input type="number" className="w-16 text-center border border-[#E8DFD1] rounded p-1" defaultValue={30} />
                  <span>%</span>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E8DFD1] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7E74]">Mapped Outcomes</span>
                  <div className="flex gap-1 flex-wrap">
                    <span className="px-2 py-0.5 bg-[#E3EFE8] text-[#435C4A] text-[10px] font-bold rounded">CO1</span>
                    <span className="px-2 py-0.5 bg-[#E3EFE8] text-[#435C4A] text-[10px] font-bold rounded">PO2</span>
                  </div>
                </div>
              </div>
              <div className="p-3 border-l border-[#E8DFD1]">
                <textarea className="w-full h-full min-h-[100px] bg-transparent text-sm text-[#6E6259] outline-none resize-none p-1" defaultValue="Clearly identifies and articulates a significant problem with thorough background research and well-defined scope." />
              </div>
              <div className="p-3 border-l border-[#E8DFD1]">
                <textarea className="w-full h-full min-h-[100px] bg-transparent text-sm text-[#6E6259] outline-none resize-none p-1" defaultValue="Identifies a problem but background research lacks depth or scope is slightly ambiguous." />
              </div>
              <div className="p-3 border-l border-[#E8DFD1]">
                <textarea className="w-full h-full min-h-[100px] bg-transparent text-sm text-[#6E6259] outline-none resize-none p-1" defaultValue="Vague problem definition, insufficient research, or overly broad scope." />
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-[250px_1fr_1fr_1fr]">
              <div className="p-4 bg-[#F9F8F6]">
                <div className="flex items-center gap-2 mb-2">
                  <GripVertical className="w-4 h-4 text-[#C3B39C] cursor-grab shrink-0" />
                  <input type="text" className="font-bold text-sm text-[#2A2B2A] bg-transparent outline-none w-full" defaultValue="Innovation" />
                </div>
                <div className="flex items-center justify-between mt-3 text-xs">
                  <span className="text-[#6E6259] font-bold">Weightage:</span>
                  <input type="number" className="w-16 text-center border border-[#E8DFD1] rounded p-1" defaultValue={70} />
                  <span>%</span>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E8DFD1] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7E74]">Mapped Outcomes</span>
                  <div className="flex gap-1 flex-wrap">
                    <span className="px-2 py-0.5 bg-[#E3EFE8] text-[#435C4A] text-[10px] font-bold rounded">CO3</span>
                    <span className="px-2 py-0.5 bg-[#E3EFE8] text-[#435C4A] text-[10px] font-bold rounded">Bloom: Create</span>
                  </div>
                </div>
              </div>
              <div className="p-3 border-l border-[#E8DFD1]">
                <textarea className="w-full h-full min-h-[100px] bg-transparent text-sm text-[#6E6259] outline-none resize-none p-1" defaultValue="Highly original approach that significantly improves upon existing solutions." />
              </div>
              <div className="p-3 border-l border-[#E8DFD1]">
                <textarea className="w-full h-full min-h-[100px] bg-transparent text-sm text-[#6E6259] outline-none resize-none p-1" defaultValue="Shows some novelty but largely adapts existing solutions." />
              </div>
              <div className="p-3 border-l border-[#E8DFD1]">
                <textarea className="w-full h-full min-h-[100px] bg-transparent text-sm text-[#6E6259] outline-none resize-none p-1" defaultValue="Standard approach with little to no original contribution." />
              </div>
            </div>
          </div>

          <button className="mt-6 text-[#2A2B2A] border-2 border-dashed border-[#C3B39C] hover:border-[#688E75] hover:text-[#688E75] w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors">
            <Plus className="w-4 h-4" /> Add Criterion
          </button>
        </div>
      </div>
    </div>
  );
};

export default RubricBuilder;
