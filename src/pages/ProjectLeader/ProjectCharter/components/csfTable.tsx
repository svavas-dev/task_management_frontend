// @/pages/ProjectLeader/ProjectCharter/components/csfTable.tsx
import React, { useState } from 'react';
import { Plus, Target, Trash2 } from 'lucide-react';
import { colors, CriticalSuccessFactor } from '@/pages/ProjectLeader/ProjectCharter/types';
import { CSFItem } from '@/pages/ProjectLeader/ProjectCharter/components/csfItem';

interface Props {
  successFactors: CriticalSuccessFactor[];
  readOnly?: boolean;
  onUpdate?: (csfs: CriticalSuccessFactor[]) => void;
}

export const CSFTable: React.FC<Props> = ({ 
  successFactors, 
  readOnly = true, 
  onUpdate 
}) => {
  const [newCSF, setNewCSF] = useState<Partial<CriticalSuccessFactor>>({
    objective: '',
    keyDeliverables: '',
    weight: 0,
    trl: 1,
    startDate: '',
    deadline: '',
    budget: 0,
  });

  const safeCSFs: CriticalSuccessFactor[] = Array.isArray(successFactors)
    ? successFactors.map((csf) => ({
      id: csf.id,
      objective: csf.objective ?? "",
      keyDeliverables: csf.keyDeliverables ?? "",
      weight: Number(csf.weight) || 0,
      trl: Number(csf.trl) || 1,
      startDate: csf.startDate ?? "",
      deadline: csf.deadline ?? "",
      budget: Number(csf.budget) || 0,
    }))
    : [];

  const handleAddCSF = () => {
    if (!newCSF.objective || !newCSF.keyDeliverables) return;

    const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const updatedCSFs = [...safeCSFs, {
      ...newCSF as CriticalSuccessFactor,
      id: generateId(),
      weight: Number(newCSF.weight) || 0,
      trl: Number(newCSF.trl) || 1,
      budget: Number(newCSF.budget) || 0,
      startDate: newCSF.startDate || '',
      deadline: newCSF.deadline || '',
    }];

    onUpdate?.(updatedCSFs);
    setNewCSF({
      objective: '',
      keyDeliverables: '',
      weight: 0,
      trl: 1,
      startDate: '',
      deadline: '',
      budget: 0,
    });
  };

  const handleUpdateCSF = (
    id: string,
    field: keyof CriticalSuccessFactor,
    value: string | number
  ) => {
    const updatedCSFs = safeCSFs.map(csf =>
      csf.id === id
        ? {
          ...csf,
          [field]:
            field === "weight" || field === "budget" || field === "trl"
              ? Number(value) || 0
              : value,
        }
        : csf
    );

    onUpdate?.(updatedCSFs);
  };

  const handleDeleteCSF = (id: string) => {
    const updatedCSFs = safeCSFs.filter(csf => csf.id !== id);
    onUpdate?.(updatedCSFs);
  };

  if (readOnly) {
    if (safeCSFs.length === 0) {
      return (
        <div className="text-center py-8 rounded-lg" style={{ backgroundColor: colors.highlight }}>
          <Target size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
          <p className="text-sm" style={{ color: colors.textSecondary }}>No critical success factors defined</p>
          <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>CSFs help track project success metrics</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {safeCSFs.map((csf, index) => (
          <CSFItem key={csf.id} csf={csf} index={index} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {safeCSFs.map((csf, index) => (
        <div key={csf.id} className="group rounded-xl border transition-all hover:shadow-md" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0"
                style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
              >
                {index + 1}
              </div>
              
              <div className="flex-1 space-y-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                    Objective
                  </label>
                  <input
                    type="text"
                    value={csf.objective}
                    onChange={(e) => handleUpdateCSF(csf.id, 'objective', e.target.value)}
                    className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2 transition-all"
                    style={{ borderColor: colors.border }}
                    placeholder="e.g., Achieve market leadership in Q4"
                    aria-label="Objective"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                    Key Deliverables
                  </label>
                  <textarea
                    value={csf.keyDeliverables}
                    onChange={(e) => handleUpdateCSF(csf.id, 'keyDeliverables', e.target.value)}
                    className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2 transition-all"
                    style={{ borderColor: colors.border }}
                    rows={2}
                    placeholder="Describe the key deliverables..."
                    aria-label="Key Deliverables"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                      Weight (%)
                    </label>
                    <input
                      type="number"
                      value={csf.weight}
                      onChange={(e) => handleUpdateCSF(csf.id, 'weight', Number(e.target.value))}
                      className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border }}
                      min="0"
                      max="100"
                      step="5"
                      aria-label="Weight percentage"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                      Budget (₹)
                    </label>
                    <input
                      type="number"
                      value={csf.budget}
                      onChange={(e) => handleUpdateCSF(csf.id, 'budget', Number(e.target.value))}
                      className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border }}
                      min="0"
                      step="1000"
                      aria-label="Budget"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                      TRL (1-9)
                    </label>
                    <input
                      type="number"
                      value={csf.trl}
                      onChange={(e) => handleUpdateCSF(csf.id, 'trl', Number(e.target.value))}
                      className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border }}
                      min="1"
                      max="9"
                      aria-label="Technology Readiness Level"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={csf.startDate || ''}
                      onChange={(e) => handleUpdateCSF(csf.id, 'startDate', e.target.value)}
                      className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border }}
                      aria-label="Start Date"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                      Deadline
                    </label>
                    <input
                      type="date"
                      value={csf.deadline || ''}
                      onChange={(e) => handleUpdateCSF(csf.id, 'deadline', e.target.value)}
                      className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border }}
                      aria-label="Deadline"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleDeleteCSF(csf.id)}
                className="p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100 hover:bg-red-50"
                style={{ color: colors.danger }}
                aria-label="Delete CSF"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Add New CSF Section */}
      <div className="rounded-xl border-2 border-dashed transition-all hover:border-solid" 
        style={{ borderColor: colors.border, backgroundColor: colors.highlight }}>
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}
            >
              <Plus size={16} />
            </div>
            
            <div className="flex-1 space-y-3">
              <input
                type="text"
                value={newCSF.objective || ''}
                onChange={(e) => setNewCSF({ ...newCSF, objective: e.target.value })}
                className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border }}
                placeholder="Enter new objective..."
                aria-label="New objective"
              />
              
              <textarea
                value={newCSF.keyDeliverables || ''}
                onChange={(e) => setNewCSF({ ...newCSF, keyDeliverables: e.target.value })}
                className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border }}
                rows={2}
                placeholder="Describe key deliverables..."
                aria-label="New key deliverables"
              />
              
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <input
                  type="number"
                  value={newCSF.weight || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, weight: Number(e.target.value) })}
                  className="text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.border }}
                  placeholder="Weight %"
                  min="0"
                  max="100"
                  step="5"
                  aria-label="New weight"
                />
                <input
                  type="number"
                  value={newCSF.budget || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, budget: Number(e.target.value) })}
                  className="text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.border }}
                  placeholder="Budget ₹"
                  min="0"
                  step="1000"
                  aria-label="New budget"
                />
                <input
                  type="number"
                  value={newCSF.trl || 1}
                  onChange={(e) => setNewCSF({ ...newCSF, trl: Number(e.target.value) })}
                  className="text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.border }}
                  placeholder="TRL"
                  min="1"
                  max="9"
                  aria-label="New TRL"
                />
                <input
                  type="date"
                  value={newCSF.startDate || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, startDate: e.target.value })}
                  className="text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.border }}
                  aria-label="New start date"
                />
                <input
                  type="date"
                  value={newCSF.deadline || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, deadline: e.target.value })}
                  className="text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.border }}
                  aria-label="New deadline"
                />
              </div>
            </div>
            
            <button
              onClick={handleAddCSF}
              className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ 
                background: colors.gradientPrimary,
                color: 'white'
              }}
              disabled={!newCSF.objective || !newCSF.keyDeliverables}
              aria-label="Add CSF"
            >
              <Plus size={16} />
              Add CSF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};