import React, { useState } from 'react';
import { Plus, GripVertical, Trash2 } from 'lucide-react';

interface RubricLevel {
  id: number;
  name: string;
  range: string;
}

interface RubricCriteria {
  id: number;
  name: string;
  weightage: number;
  co: string[];
  po: string[];
  descriptions: Record<number, string>;
}

interface RubricTemplate {
  id: number;
  name: string;
  status: string;
  levels: RubricLevel[];
  criteria: RubricCriteria[];
}

const RubricBuilder: React.FC = () => {
  const [rubrics, setRubrics] = useState<RubricTemplate[]>([
    {
      id: 1,
      name: 'Problem Analysis (B.Tech)',
      status: 'Published',
      levels: [
        { id: 1, name: 'Excellent', range: '90-100%' },
        { id: 2, name: 'Good', range: '70-89%' },
        { id: 3, name: 'Developing', range: '0-69%' },
      ],
      criteria: [
        {
          id: 1,
          name: 'Problem Understanding',
          weightage: 30,
          co: ['CO1'],
          po: ['PO2'],
          descriptions: {
            1: 'Clear, comprehensive understanding of the problem context and constraints.',
            2: 'Adequate understanding but lacks depth in constraints.',
            3: 'Superficial understanding of the core problem.'
          }
        },
        {
          id: 2,
          name: 'Literature Review',
          weightage: 20,
          co: ['CO2'],
          po: ['PO1', 'PO4'],
          descriptions: {
            1: 'Extensive and highly relevant literature reviewed.',
            2: 'Basic literature reviewed, some key papers missing.',
            3: 'Inadequate review of existing literature.'
          }
        }
      ]
    },
    { id: 2, name: 'Innovation & Design', status: 'Draft', levels: [], criteria: [] }
  ]);
  const [selectedRubricId, setSelectedRubricId] = useState<number>(1);

  const selectedRubric = rubrics.find(r => r.id === selectedRubricId);

  const handleAddRubric = () => {
    const id = Date.now();
    setRubrics([
      ...rubrics,
      {
        id,
        name: 'New Rubric Template',
        status: 'Draft',
        levels: [
          { id: 1, name: 'Excellent', range: '90-100%' },
          { id: 2, name: 'Good', range: '70-89%' },
          { id: 3, name: 'Developing', range: '0-69%' },
        ],
        criteria: []
      }
    ]);
    setSelectedRubricId(id);
  };

  const handleUpdateRubric = (id: number, field: keyof RubricTemplate, value: any) => {
    setRubrics(rubrics.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleDeleteRubric = (id: number) => {
    const updated = rubrics.filter(r => r.id !== id);
    setRubrics(updated);
    if (selectedRubricId === id && updated.length > 0) setSelectedRubricId(updated[0].id);
  };

  const handleAddLevel = () => {
    if (!selectedRubric) return;
    const newLevels = [...selectedRubric.levels, { id: Date.now(), name: 'New Level', range: '0-0%' }];
    handleUpdateRubric(selectedRubric.id, 'levels', newLevels);
  };

  const handleDeleteLevel = (levelId: number) => {
    if (!selectedRubric) return;
    const newLevels = selectedRubric.levels.filter(l => l.id !== levelId);
    handleUpdateRubric(selectedRubric.id, 'levels', newLevels);
  };

  const handleAddCriteria = () => {
    if (!selectedRubric) return;
    const newCriteria = [
      ...selectedRubric.criteria, 
      { id: Date.now(), name: 'New Criteria', weightage: 10, co: ['CO1'], po: [], descriptions: {} }
    ];
    handleUpdateRubric(selectedRubric.id, 'criteria', newCriteria);
  };

  const handleDeleteCriteria = (criteriaId: number) => {
    if (!selectedRubric) return;
    const newCriteria = selectedRubric.criteria.filter(c => c.id !== criteriaId);
    handleUpdateRubric(selectedRubric.id, 'criteria', newCriteria);
  };

  const handleUpdateCriteria = (criteriaId: number, field: keyof RubricCriteria, value: any) => {
    if (!selectedRubric) return;
    const newCriteria = selectedRubric.criteria.map(c => c.id === criteriaId ? { ...c, [field]: value } : c);
    handleUpdateRubric(selectedRubric.id, 'criteria', newCriteria);
  };

  const handleUpdateCriteriaDesc = (criteriaId: number, levelId: number, value: string) => {
    if (!selectedRubric) return;
    const newCriteria = selectedRubric.criteria.map(c => {
      if (c.id === criteriaId) {
        return { ...c, descriptions: { ...c.descriptions, [levelId]: value } };
      }
      return c;
    });
    handleUpdateRubric(selectedRubric.id, 'criteria', newCriteria);
  };

  return (
    <div className="w-full h-full flex gap-6">
      {/* Left Panel: Rubrics List */}
      <div className="w-72 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-4">
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="font-bold text-[#2A2B2A]">Templates</h3>
          <button type="button" onClick={handleAddRubric} className="p-1.5 bg-[#E3EFE8] text-[#435C4A] rounded-lg hover:bg-[#688E75] hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {rubrics.map((r) => (
            <div 
              key={r.id} 
              onClick={() => setSelectedRubricId(r.id)}
              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                selectedRubricId === r.id ? 'bg-[#F4F1EA] border-[#D4B57E]' : 'border-transparent hover:bg-[#F9F8F6]'
              }`}
            >
              <div className="flex-1">
                <h4 className={`text-sm font-bold ${selectedRubricId === r.id ? 'text-[#2A2B2A]' : 'text-[#6E6259]'}`}>{r.name}</h4>
                <p className="text-[10px] text-[#8B7E74] font-semibold mt-0.5">{r.status}</p>
              </div>
              <button type="button" onClick={(e) => { e.stopPropagation(); handleDeleteRubric(r.id); }} className="text-[#C66344] hover:bg-[#FFEAE4] p-1.5 rounded-lg opacity-0 hover:opacity-100 transition-opacity">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
          {rubrics.length === 0 && (
            <p className="text-center text-[#8B7E74] text-xs font-bold mt-4">No templates defined.</p>
          )}
        </div>
      </div>

      {/* Right Panel: Rubric Editor */}
      <div className="flex-1 flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden">
        {selectedRubric ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-[#E8DFD1] flex justify-between items-end bg-[#F9F8F6]">
              <div className="w-full max-w-md">
                <input 
                  type="text" 
                  className="text-xl font-bold text-[#2A2B2A] bg-transparent border-b border-dashed border-[#A39A8D] focus:border-[#688E75] outline-none w-full pb-1 mb-2" 
                  value={selectedRubric.name}
                  onChange={(e) => handleUpdateRubric(selectedRubric.id, 'name', e.target.value)}
                />
                <div className="flex gap-4 text-xs font-bold text-[#8B7E74] uppercase tracking-wider">
                  <span>Marks-based (100)</span>
                  <span>Faculty: 50% | Industry: 50%</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" className="bg-white border border-[#E8DFD1] text-[#2A2B2A] hover:bg-[#F4F1EA] px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                  Clone
                </button>
                <button type="button" onClick={() => handleUpdateRubric(selectedRubric.id, 'status', 'Published')} className="bg-[#688E75] hover:bg-[#435C4A] text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors">
                  Publish Template
                </button>
              </div>
            </div>

            {/* Matrix Editor */}
            <div className="flex-1 overflow-y-auto p-6 bg-white">
              
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-[#2A2B2A]">Criteria Matrix</h3>
                <div className="flex gap-4">
                  <button type="button" onClick={handleAddCriteria} className="text-[#688E75] font-bold text-sm flex items-center gap-1 hover:text-[#435C4A]">
                    <Plus className="w-4 h-4" /> Add Criteria
                  </button>
                  <button type="button" onClick={handleAddLevel} className="text-[#688E75] font-bold text-sm flex items-center gap-1 hover:text-[#435C4A]">
                    <Plus className="w-4 h-4" /> Add Level
                  </button>
                </div>
              </div>

              <div className="w-full border border-[#E8DFD1] rounded-2xl overflow-x-auto min-w-max">
                {/* Table Header */}
                <div className="flex bg-[#F4F1EA] border-b border-[#E8DFD1]">
                  <div className="w-64 shrink-0 p-4 font-bold text-sm text-[#6E6259]">Criteria</div>
                  {selectedRubric.levels.map(level => (
                    <div key={level.id} className="flex-1 min-w-[200px] p-4 text-center border-l border-[#E8DFD1] relative group">
                      <input 
                        type="text" 
                        className="font-bold text-sm text-center bg-transparent outline-none w-full text-[#435C4A]" 
                        value={level.name} 
                        onChange={(e) => {
                          const newLevels = selectedRubric.levels.map(l => l.id === level.id ? { ...l, name: e.target.value } : l);
                          handleUpdateRubric(selectedRubric.id, 'levels', newLevels);
                        }}
                      />
                      <input 
                        type="text" 
                        className="text-[10px] font-bold text-center bg-transparent outline-none w-full text-[#8B7E74] mt-1" 
                        value={level.range} 
                        onChange={(e) => {
                          const newLevels = selectedRubric.levels.map(l => l.id === level.id ? { ...l, range: e.target.value } : l);
                          handleUpdateRubric(selectedRubric.id, 'levels', newLevels);
                        }}
                      />
                      <button type="button" onClick={() => handleDeleteLevel(level.id)} className="absolute top-2 right-2 text-[#C66344] opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Rows */}
                {selectedRubric.criteria.map(crit => (
                  <div key={crit.id} className="flex border-b border-[#E8DFD1] min-h-[120px] group">
                    <div className="w-64 shrink-0 p-4 bg-[#F9F8F6] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2 relative">
                          <GripVertical className="w-4 h-4 text-[#C3B39C] cursor-grab shrink-0" />
                          <input 
                            type="text" 
                            className="font-bold text-sm text-[#2A2B2A] bg-transparent outline-none w-full" 
                            value={crit.name} 
                            onChange={(e) => handleUpdateCriteria(crit.id, 'name', e.target.value)}
                          />
                          <button type="button" onClick={() => handleDeleteCriteria(crit.id)} className="absolute -left-6 top-1 text-[#C66344] opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between mt-3 text-xs">
                          <span className="text-[#6E6259] font-bold">Weightage:</span>
                          <div className="flex items-center gap-1">
                            <input 
                              type="number" 
                              className="w-16 text-center border border-[#E8DFD1] rounded p-1 bg-white" 
                              value={crit.weightage} 
                              onChange={(e) => handleUpdateCriteria(crit.id, 'weightage', parseInt(e.target.value) || 0)}
                            />
                            <span>%</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#E8DFD1] space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7E74]">Mapped Outcomes</span>
                        <div className="flex gap-1 flex-wrap">
                          {crit.co.map(co => (
                            <span key={co} className="px-2 py-0.5 bg-[#E3EFE8] text-[#435C4A] text-[10px] font-bold rounded">{co}</span>
                          ))}
                          {crit.po.map(po => (
                            <span key={po} className="px-2 py-0.5 bg-[#688E75] text-white text-[10px] font-bold rounded">{po}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    {/* Level Descriptions */}
                    {selectedRubric.levels.map(level => (
                      <div key={level.id} className="flex-1 min-w-[200px] p-4 border-l border-[#E8DFD1]">
                        <textarea 
                          className="w-full h-full text-xs text-[#6E6259] resize-none outline-none bg-transparent"
                          placeholder="Describe expectations for this level..."
                          value={crit.descriptions[level.id] || ''}
                          onChange={(e) => handleUpdateCriteriaDesc(crit.id, level.id, e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                ))}
                
                {selectedRubric.criteria.length === 0 && (
                  <div className="p-8 text-center text-[#8B7E74] text-sm font-bold bg-[#F9F8F6]">
                    No criteria defined. Add criteria to build the matrix.
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-[#8B7E74] font-bold">
            Select or create a template to configure.
          </div>
        )}
      </div>
    </div>
  );
};

export default RubricBuilder;
