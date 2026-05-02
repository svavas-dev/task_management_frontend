import React, { useState } from 'react';
import { Plus, Target, Trash2, Edit2, Check, X, Layers, CheckCircle, AlertCircle } from 'lucide-react';
import { colors, CriticalSuccessFactor, KRA } from '@/pages/ProjectLeader/ProjectCharter/types';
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
    csf: '',
    kras: [],
    weight: 0,
    trl: 1,
    startDate: '',
    deadline: '',
    budget: 0,
  });

  const [editingCSFId, setEditingCSFId] = useState<string | null>(null);
  const [editingKRAId, setEditingKRAId] = useState<{ csfId: string; kraId: string } | null>(null);
  const [editCSFForm, setEditCSFForm] = useState<Partial<CriticalSuccessFactor>>({});
  const [editKRAForm, setEditKRAForm] = useState<Partial<KRA>>({});
  const [newKRAOutcome, setNewKRAOutcome] = useState<{ [key: string]: string }>({});

  const safeCSFs: CriticalSuccessFactor[] = Array.isArray(successFactors)
    ? successFactors.map((csf) => ({
        id: csf.id || `csf-${Date.now()}-${Math.random()}`,
        csf: csf.csf || "",
        kras: csf.kras || [],
        weight: Number(csf.weight) || 0,
        trl: Number(csf.trl) || 1,
        startDate: csf.startDate || "",
        deadline: csf.deadline || "",
        budget: Number(csf.budget) || 0,
      }))
    : [];

  // CSF Handlers
  const handleAddCSF = () => {
    if (!newCSF.csf) return;

    const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const updatedCSFs = [...safeCSFs, {
      id: generateId(),
      csf: newCSF.csf,
      kras: [],
      weight: Number(newCSF.weight) || 0,
      trl: Number(newCSF.trl) || 1,
      startDate: newCSF.startDate || '',
      deadline: newCSF.deadline || '',
      budget: Number(newCSF.budget) || 0,
    }];

    onUpdate?.(updatedCSFs);
    setNewCSF({
      csf: '',
      kras: [],
      weight: 0,
      trl: 1,
      startDate: '',
      deadline: '',
      budget: 0,
    });
  };

  const handleUpdateCSF = () => {
    if (!editingCSFId || !editCSFForm.csf) return;
    
    const updatedFactors = safeCSFs.map(factor => 
      factor.id === editingCSFId 
        ? { 
            ...factor, 
            ...editCSFForm, 
            weight: Number(editCSFForm.weight) || 0, 
            trl: Number(editCSFForm.trl) || 1, 
            budget: Number(editCSFForm.budget) || 0,
            startDate: editCSFForm.startDate || '',
            deadline: editCSFForm.deadline || '',
            kras: factor.kras || []
          }
        : factor
    );
    onUpdate?.(updatedFactors);
    setEditingCSFId(null);
    setEditCSFForm({});
  };

  const handleDeleteCSF = (id: string) => {
    const updatedCSFs = safeCSFs.filter(csf => csf.id !== id);
    onUpdate?.(updatedCSFs);
  };

  const startEditCSF = (csf: CriticalSuccessFactor) => {
    setEditingCSFId(csf.id);
    setEditCSFForm(csf);
  };

  // KRA Handlers
  const handleAddKRA = (csfId: string) => {
    const kraText = newKRAOutcome[csfId] || '';
    if (!kraText.trim()) return;

    const newKRAItem: KRA = {
      id: `kra-${Date.now()}-${Math.random()}`,
      description: kraText.trim(),
    };
    
    const updatedFactors = safeCSFs.map(factor =>
      factor.id === csfId
        ? { ...factor, kras: [...(factor.kras || []), newKRAItem] }
        : factor
    );
    onUpdate?.(updatedFactors);
    setNewKRAOutcome(prev => ({ ...prev, [csfId]: '' }));
  };

  const handleUpdateKRA = (csfId: string, kraId: string) => {
    if (!editKRAForm.description) return;
    
    const updatedFactors = safeCSFs.map(factor =>
      factor.id === csfId
        ? {
            ...factor,
            kras: (factor.kras || []).map((kra: KRA) =>
              kra.id === kraId
                ? { ...kra, description: editKRAForm.description || '' }
                : kra
            )
          }
        : factor
    );
    onUpdate?.(updatedFactors);
    setEditingKRAId(null);
    setEditKRAForm({});
  };

  const handleDeleteKRA = (csfId: string, kraId: string) => {
    const updatedFactors = safeCSFs.map(factor =>
      factor.id === csfId
        ? {
            ...factor,
            kras: (factor.kras || []).filter((kra: KRA) => kra.id !== kraId)
          }
        : factor
    );
    onUpdate?.(updatedFactors);
  };

  const startEditKRA = (csfId: string, kra: KRA) => {
    setEditingKRAId({ csfId, kraId: kra.id });
    setEditKRAForm(kra);
  };

  const totalWeight = safeCSFs.reduce((sum, csf) => sum + (csf.weight || 0), 0);
  const isWeightValid = totalWeight === 100;

  // Read-only mode using CSFItem component
  if (readOnly) {
    if (safeCSFs.length === 0) {
      return (
        <div className="text-center py-8 rounded-lg" style={{ backgroundColor: colors.highlight }}>
          <Target size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
          <p className="text-sm" style={{ color: colors.textSecondary }}>No Critical Success Factors defined</p>
          <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>CSFs help track project success metrics</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {safeCSFs.map((csf, index) => (
          <CSFItem key={csf.id} csf={csf} index={index} />
        ))}
        {safeCSFs.length > 0 && (
          <div className={`p-3 rounded-lg flex items-center gap-2 ${!isWeightValid ? 'border' : ''}`} 
               style={{ 
                 backgroundColor: isWeightValid ? colors.highlight : 'rgba(200, 130, 120, 0.1)',
                 borderColor: colors.danger
               }}>
            {isWeightValid ? (
              <CheckCircle size={18} style={{ color: colors.success }} />
            ) : (
              <AlertCircle size={18} style={{ color: colors.danger }} />
            )}
            <span className="text-sm" style={{ color: isWeightValid ? colors.textSecondary : colors.danger }}>
              {isWeightValid 
                ? `Total CSF weight: ${totalWeight}% - Perfect!`
                : `Total CSF weight must be 100% (currently ${totalWeight}%)`}
            </span>
          </div>
        )}
      </div>
    );
  }

  // Edit mode
  return (
    <div className="space-y-4">
      {safeCSFs.map((csf, index) => (
        <div key={csf.id} className="group rounded-xl border transition-all hover:shadow-md" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
          {editingCSFId === csf.id ? (
            // Edit Mode for CSF
            <div className="p-4">
              <div className="space-y-3">
                <input
                  type="text"
                  value={editCSFForm.csf || ''}
                  onChange={(e) => setEditCSFForm({ ...editCSFForm, csf: e.target.value })}
                  className="w-full text-base font-semibold p-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                  placeholder="Enter CSF name (e.g., Improve Customer Satisfaction)"
                />
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Weight (%) *</label>
                    <input
                      type="number"
                      value={editCSFForm.weight || 0}
                      onChange={(e) => setEditCSFForm({ ...editCSFForm, weight: parseInt(e.target.value) || 0 })}
                      className="w-full text-sm p-2 rounded-lg border"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                      min="0"
                      max="100"
                      step="5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>TRL Level</label>
                    <input
                      type="number"
                      value={editCSFForm.trl || 1}
                      onChange={(e) => setEditCSFForm({ ...editCSFForm, trl: parseInt(e.target.value) || 1 })}
                      className="w-full text-sm p-2 rounded-lg border"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                      min="1"
                      max="9"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Start Date</label>
                    <input
                      type="date"
                      value={editCSFForm.startDate || ''}
                      onChange={(e) => setEditCSFForm({ ...editCSFForm, startDate: e.target.value })}
                      className="w-full text-sm p-2 rounded-lg border"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>End Date</label>
                    <input
                      type="date"
                      value={editCSFForm.deadline || ''}
                      onChange={(e) => setEditCSFForm({ ...editCSFForm, deadline: e.target.value })}
                      className="w-full text-sm p-2 rounded-lg border"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Budget (₹)</label>
                    <input
                      type="number"
                      value={editCSFForm.budget || 0}
                      onChange={(e) => setEditCSFForm({ ...editCSFForm, budget: parseInt(e.target.value) || 0 })}
                      className="w-full text-sm p-2 rounded-lg border"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                      min="0"
                      step="1000"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={handleUpdateCSF}
                    className="px-3 py-1 rounded-lg text-sm flex items-center gap-1"
                    style={{ backgroundColor: colors.success, color: 'white' }}
                  >
                    <Check size={14} /> Save
                  </button>
                  <button
                    onClick={() => setEditingCSFId(null)}
                    className="px-3 py-1 rounded-lg text-sm flex items-center gap-1"
                    style={{ backgroundColor: colors.danger, color: 'white' }}
                  >
                    <X size={14} /> Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : (
            // View Mode for CSF
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0"
                      style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
                    >
                      {index + 1}
                    </div>
                    <h4 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>{csf.csf || 'Unnamed CSF'}</h4>
                  </div>
                  <div className="flex flex-wrap gap-4 mt-2 ml-11 text-xs">
                    <span style={{ color: colors.textTertiary }}>Weight: <strong style={{ color: colors.primary }}>{csf.weight}%</strong></span>
                    <span style={{ color: colors.textTertiary }}>TRL: <strong style={{ color: colors.primary }}>{csf.trl}</strong></span>
                    {csf.startDate && <span style={{ color: colors.textTertiary }}>Start: <strong>{csf.startDate}</strong></span>}
                    {csf.deadline && <span style={{ color: colors.textTertiary }}>Deadline: <strong>{csf.deadline}</strong></span>}
                    {csf.budget > 0 && <span style={{ color: colors.textTertiary }}>Budget: <strong>₹{csf.budget.toLocaleString()}</strong></span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEditCSF(csf)}
                    className="p-1.5 rounded-lg transition-colors"
                    style={{ color: colors.primary }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.highlight}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteCSF(csf.id)}
                    className="p-1.5 rounded-lg transition-colors"
                    style={{ color: colors.danger }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(200, 130, 120, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* KRAs Section */}
              <div className="mt-4 pl-11 border-l-2" style={{ borderColor: colors.border }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
                    <Layers size={14} style={{ color: colors.accentWarm }} />
                    Key Result Areas (KRAs)
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newKRAOutcome[csf.id] || ''}
                      onChange={(e) => setNewKRAOutcome(prev => ({ ...prev, [csf.id]: e.target.value }))}
                      className="text-sm p-1.5 rounded-lg border"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                      placeholder="Add new KRA..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddKRA(csf.id);
                        }
                      }}
                    />
                    <button
                      onClick={() => handleAddKRA(csf.id)}
                      className="text-xs flex items-center gap-1 px-2 py-1 rounded-lg transition-colors hover:opacity-80"
                      style={{ backgroundColor: colors.primary, color: 'white' }}
                    >
                      <Plus size={12} /> Add
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {(!csf.kras || csf.kras.length === 0) && (
                    <p className="text-xs italic py-2" style={{ color: colors.textTertiary }}>No KRAs defined. Add KRAs above.</p>
                  )}
                  
                  {csf.kras && csf.kras.map((kra: KRA) => (
                    <div key={kra.id} className="flex items-start gap-2 p-2 rounded-lg" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
                      {editingKRAId?.csfId === csf.id && editingKRAId?.kraId === kra.id ? (
                        // Edit KRA Mode
                        <div className="flex-1 flex gap-2">
                          <input
                            type="text"
                            value={editKRAForm.description || ''}
                            onChange={(e) => setEditKRAForm({ ...editKRAForm, description: e.target.value })}
                            className="flex-1 text-sm p-1 rounded-lg border focus:outline-none focus:ring-2"
                            style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                            placeholder="Enter KRA description"
                            autoFocus
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleUpdateKRA(csf.id, kra.id);
                              }
                            }}
                          />
                          <button
                            onClick={() => handleUpdateKRA(csf.id, kra.id)}
                            className="px-2 py-1 rounded text-xs"
                            style={{ backgroundColor: colors.success, color: 'white' }}
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingKRAId(null)}
                            className="px-2 py-1 rounded text-xs"
                            style={{ backgroundColor: colors.danger, color: 'white' }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        // View KRA Mode
                        <>
                          <div className="flex-1">
                            <p className="text-sm" style={{ color: colors.textPrimary }}>{kra.description}</p>
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={() => startEditKRA(csf.id, kra)}
                              className="p-1 rounded transition-colors"
                              style={{ color: colors.primary }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.highlight}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={() => handleDeleteKRA(csf.id, kra.id)}
                              className="p-1 rounded transition-colors"
                              style={{ color: colors.danger }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(200, 130, 120, 0.1)'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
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
                value={newCSF.csf || ''}
                onChange={(e) => setNewCSF({ ...newCSF, csf: e.target.value })}
                className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                placeholder="Enter new CSF name..."
              />
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Weight (%)</label>
                  <input
                    type="number"
                    value={newCSF.weight || ''}
                    onChange={(e) => setNewCSF({ ...newCSF, weight: Number(e.target.value) })}
                    className="text-sm p-2 rounded-lg border"
                    style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                    placeholder="Weight"
                    min="0"
                    max="100"
                    step="5"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>TRL Level</label>
                  <input
                    type="number"
                    value={newCSF.trl || 1}
                    onChange={(e) => setNewCSF({ ...newCSF, trl: Number(e.target.value) })}
                    className="text-sm p-2 rounded-lg border"
                    style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                    min="1"
                    max="9"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Start Date</label>
                  <input
                    type="date"
                    value={newCSF.startDate || ''}
                    onChange={(e) => setNewCSF({ ...newCSF, startDate: e.target.value })}
                    className="text-sm p-2 rounded-lg border"
                    style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>End Date</label>
                  <input
                    type="date"
                    value={newCSF.deadline || ''}
                    onChange={(e) => setNewCSF({ ...newCSF, deadline: e.target.value })}
                    className="text-sm p-2 rounded-lg border"
                    style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Budget (₹)</label>
                  <input
                    type="number"
                    value={newCSF.budget || 0}
                    onChange={(e) => setNewCSF({ ...newCSF, budget: Number(e.target.value) })}
                    className="text-sm p-2 rounded-lg border"
                    style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                    min="0"
                    step="1000"
                  />
                </div>
              </div>
            </div>
            
            <button
              onClick={handleAddCSF}
              className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ 
                background: colors.gradientPrimary,
                color: 'white'
              }}
              disabled={!newCSF.csf}
            >
              <Plus size={16} />
              Add CSF
            </button>
          </div>
        </div>
      </div>

      {/* Weight Validation Summary */}
      {safeCSFs.length > 0 && (
        <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${!isWeightValid ? 'border' : ''}`} 
             style={{ 
               backgroundColor: isWeightValid ? colors.highlight : 'rgba(200, 130, 120, 0.1)',
               borderColor: colors.danger
             }}>
          {isWeightValid ? (
            <CheckCircle size={18} style={{ color: colors.success }} />
          ) : (
            <AlertCircle size={18} style={{ color: colors.danger }} />
          )}
          <span className="text-sm" style={{ color: isWeightValid ? colors.textSecondary : colors.danger }}>
            {isWeightValid 
              ? `Total CSF weight: ${totalWeight}% - Perfect! Ready to submit.`
              : `Total CSF weight must be 100% (currently ${totalWeight}%). Distribute weights accordingly.`}
          </span>
        </div>
      )}
    </div>
  );
};

