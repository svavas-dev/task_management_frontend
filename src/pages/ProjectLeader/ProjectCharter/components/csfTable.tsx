import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
        <div key={csf.id} className="p-4 rounded-xl border bg-white" style={{ borderColor: colors.divider }}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium shrink-0"
              style={{ backgroundColor: colors.primary.soft, color: colors.primary.DEFAULT }}
            >
              {index + 1}
            </div>
            <div className="flex-1 space-y-3">
              <input
                type="text"
                value={csf.objective}
                onChange={(e) => handleUpdateCSF(csf.id, 'objective', e.target.value)}
                className="w-full text-base p-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border }}
                placeholder="Objective"
              />
              <textarea
                value={csf.keyDeliverables}
                onChange={(e) => handleUpdateCSF(csf.id, 'keyDeliverables', e.target.value)}
                className="w-full text-sm p-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border }}
                rows={2}
                placeholder="Key deliverables..."
              />
              <div className="grid grid-cols-5 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.neutral[500] }}>Weight (%)</label>
                  <input
                    type="number"
                    value={csf.weight}
                    onChange={(e) => handleUpdateCSF(csf.id, 'weight', Number(e.target.value))}
                    className="w-full text-sm p-2 border rounded-lg"
                    style={{ borderColor: colors.border }}
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.neutral[500] }}>Budget (₹)</label>
                  <input
                    type="number"
                    value={csf.budget}
                    onChange={(e) => handleUpdateCSF(csf.id, 'budget', Number(e.target.value))}
                    className="w-full text-sm p-2 border rounded-lg"
                    style={{ borderColor: colors.border }}
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.neutral[500] }}>TRL (1-9)</label>
                  <input
                    type="number"
                    value={csf.trl}
                    onChange={(e) => handleUpdateCSF(csf.id, 'trl', Number(e.target.value))}
                    className="w-full text-sm p-2 border rounded-lg"
                    style={{ borderColor: colors.border }}
                    min="1"
                    max="9"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.neutral[500] }}>Start</label>
                  <input
                    type="date"
                    value={csf.startDate || ''}
                    onChange={(e) => handleUpdateCSF(csf.id, 'startDate', e.target.value)}
                    className="w-full text-sm p-2 border rounded-lg"
                    style={{ borderColor: colors.border }}
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.neutral[500] }}>Deadline</label>
                  <input
                    type="date"
                    value={csf.deadline || ''}
                    onChange={(e) => handleUpdateCSF(csf.id, 'deadline', e.target.value)}
                    className="w-full text-sm p-2 border rounded-lg"
                    style={{ borderColor: colors.border }}
                  />
                </div>
              </div>
            </div>
            <button
              onClick={() => handleDeleteCSF(csf.id)}
              className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
              style={{ color: colors.danger.DEFAULT }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}

      {/* Add New CSF */}
      <div className="p-4 rounded-xl border border-dashed" style={{ borderColor: colors.neutral[300] }}>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium shrink-0"
            style={{ backgroundColor: colors.neutral[100], color: colors.neutral[400] }}
          >
            <Plus size={16} />
          </div>
          <div className="flex-1 space-y-3">
            <input
              type="text"
              value={newCSF.objective || ''}
              onChange={(e) => setNewCSF({ ...newCSF, objective: e.target.value })}
              className="w-full text-base p-2 border rounded-lg"
              style={{ borderColor: colors.border }}
              placeholder="New objective..."
            />
            <textarea
              value={newCSF.keyDeliverables || ''}
              onChange={(e) => setNewCSF({ ...newCSF, keyDeliverables: e.target.value })}
              className="w-full text-sm p-2 border rounded-lg"
              style={{ borderColor: colors.border }}
              rows={2}
              placeholder="Key deliverables..."
            />
            <div className="grid grid-cols-5 gap-3">
              <input
                type="number"
                value={newCSF.weight || ''}
                onChange={(e) => setNewCSF({ ...newCSF, weight: Number(e.target.value) })}
                className="text-sm p-2 border rounded-lg"
                style={{ borderColor: colors.border }}
                placeholder="Weight %"
                min="0"
                max="100"
              />
              <input
                type="number"
                value={newCSF.budget || ''}
                onChange={(e) => setNewCSF({ ...newCSF, budget: Number(e.target.value) })}
                className="text-sm p-2 border rounded-lg"
                style={{ borderColor: colors.border }}
                placeholder="Budget ₹"
                min="0"
              />
              <input
                type="number"
                value={newCSF.trl || 1}
                onChange={(e) => setNewCSF({ ...newCSF, trl: Number(e.target.value) })}
                className="text-sm p-2 border rounded-lg"
                style={{ borderColor: colors.border }}
                placeholder="TRL"
                min="1"
                max="9"
              />
              <input
                type="date"
                value={newCSF.startDate || ''}
                onChange={(e) => setNewCSF({ ...newCSF, startDate: e.target.value })}
                className="text-sm p-2 border rounded-lg"
                style={{ borderColor: colors.border }}
              />
              <input
                type="date"
                value={newCSF.deadline || ''}
                onChange={(e) => setNewCSF({ ...newCSF, deadline: e.target.value })}
                className="text-sm p-2 border rounded-lg"
                style={{ borderColor: colors.border }}
              />
            </div>
          </div>
          <button
            onClick={handleAddCSF}
            className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md"
            style={{ 
              backgroundColor: colors.primary.DEFAULT,
              color: 'white'
            }}
            disabled={!newCSF.objective || !newCSF.keyDeliverables}
          >
            <Plus size={16} />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};