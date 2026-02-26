import React, { useState } from 'react';
import { X, Plus, Trash2, Save, CheckCircle, AlertCircle, Shield } from 'lucide-react';
import { colors, CharterVersion, UserRole, Stakeholder, CriticalSuccessFactor } from './types';
import { CSFTable } from '@/pages/ProjectLeader/ProjectCharter/components/csfTable';

interface Props {
  initialData?: CharterVersion;
  userRole: UserRole;
  isCreatingNewVersion?: boolean;
  onSubmit: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
}

export const CharterEditor: React.FC<Props> = ({ 
  initialData, 
  userRole, 
  isCreatingNewVersion = false, 
  onSubmit, 
  onCancel 
}) => {
  const [formData, setFormData] = useState({
    projectAim: initialData?.projectAim || '',
    approvalDate: initialData?.approvalDate || '',
    risksAndChallenges: initialData?.risksAndChallenges || '',
    stakeholders: initialData?.stakeholders || [],
    successFactors: initialData?.successFactors || [],
    projectstart: initialData?.projectstart || '',
    projectend: initialData?.projectend || '',
  });

  const [risks, setRisks] = useState<string[]>(
    initialData?.risksAndChallenges 
      ? initialData.risksAndChallenges.split('\n').filter(r => r.trim() !== '')
      : ['']
  );

  const [newStakeholder, setNewStakeholder] = useState<Partial<Stakeholder>>({
    name: '',
    role: '',
    email: '',
    organization: ''
  });

  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  if (!isLeader) {
    return (
      <div className="text-center p-8" style={{ backgroundColor: colors.surface }}>
        <Shield size={48} className="mx-auto mb-4" style={{ color: colors.danger.DEFAULT }} />
        <h3 className="text-lg font-medium mb-2" style={{ color: colors.neutral[800] }}>Access Denied</h3>
        <p className="text-sm mb-4" style={{ color: colors.neutral[500] }}>
          Only project leaders can edit charters.
        </p>
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg text-sm font-medium"
          style={{ border: `1px solid ${colors.border}` }}
        >
          Go Back
        </button>
      </div>
    );
  }

  const handleAddStakeholder = () => {
    if (!newStakeholder.name || !newStakeholder.role || !newStakeholder.email) return;
    
    const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    setFormData(prev => ({
      ...prev,
      stakeholders: [...prev.stakeholders, {
        ...newStakeholder as Stakeholder,
        id: generateId()
      }]
    }));
    
    setNewStakeholder({
      name: '',
      role: '',
      email: '',
      organization: ''
    });
  };

  const handleRemoveStakeholder = (id: string) => {
    setFormData(prev => ({
      ...prev,
      stakeholders: prev.stakeholders.filter(s => s.id !== id)
    }));
  };

  const handleAddRisk = () => {
    setRisks(prev => [...prev, '']);
  };

  const handleUpdateRisk = (index: number, value: string) => {
    const newRisks = [...risks];
    newRisks[index] = value;
    setRisks(newRisks);
  };

  const handleRemoveRisk = (index: number) => {
    setRisks(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdateCSFs = (csfs: CriticalSuccessFactor[]) => {
    setFormData(prev => ({ ...prev, successFactors: csfs }));
  };

  const handleSubmit = () => {
    const cleanedRisks = risks.filter(risk => risk.trim() !== '');
    const risksText = cleanedRisks.join('\n');
    
    const transformedData = {
      projectAim: formData.projectAim,
      approvalDate: formData.approvalDate,
      risksAndChallenges: risksText,
      stakeholders: formData.stakeholders,
      projectstart: formData.projectstart,
      projectend: formData.projectend,
      csfs: formData.successFactors.map(csf => ({
        objective: csf.objective,
        targetOutcome: csf.keyDeliverables,
        weight: csf.weight,
        projectedTRL: csf.trl,
        startDate: csf.startDate,
        endDate: csf.deadline,
        projectedBudget: csf.budget
      }))
    };
    
    onSubmit(transformedData);
  };

  const totalWeight = formData.successFactors.reduce((sum, csf) => sum + csf.weight, 0);
  const isWeightValid = totalWeight === 100;
  const isFormValid = formData.projectAim.trim() !== '' && formData.stakeholders.length > 0 && isWeightValid;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-light tracking-tight" style={{ color: colors.neutral[800] }}>
          {isCreatingNewVersion ? 'Create New Version' : initialData ? 'Edit Charter' : 'Create Charter'}
        </h2>
        <button
          onClick={onCancel}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X size={20} style={{ color: colors.neutral[400] }} />
        </button>
      </div>

      {/* Project Aim */}
      <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
        <label className="block text-xs font-medium mb-2" style={{ color: colors.neutral[500] }}>
          PROJECT AIM
        </label>
        <textarea
          value={formData.projectAim}
          onChange={(e) => setFormData(prev => ({ ...prev, projectAim: e.target.value }))}
          className="w-full text-lg p-3 border rounded-lg focus:outline-none focus:ring-2"
          style={{ 
            borderColor: colors.border,
            minHeight: '120px'
          }}
          placeholder="Describe the project's purpose and objectives..."
        />
      </div>

      {/* Timeline */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
          <label className="block text-xs font-medium mb-2" style={{ color: colors.neutral[500] }}>
            START DATE
          </label>
          <input
            type="date"
            value={formData.projectstart}
            onChange={(e) => setFormData(prev => ({ ...prev, projectstart: e.target.value }))}
            className="w-full text-sm p-2 border rounded-lg"
            style={{ borderColor: colors.border }}
          />
        </div>
        <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
          <label className="block text-xs font-medium mb-2" style={{ color: colors.neutral[500] }}>
            END DATE
          </label>
          <input
            type="date"
            value={formData.projectend}
            onChange={(e) => setFormData(prev => ({ ...prev, projectend: e.target.value }))}
            className="w-full text-sm p-2 border rounded-lg"
            style={{ borderColor: colors.border }}
          />
        </div>
      </div>

      {/* Stakeholders */}
      <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
        <label className="block text-xs font-medium mb-3" style={{ color: colors.neutral[500] }}>
          STAKEHOLDERS
        </label>
        
        <div className="space-y-2 mb-4">
          {formData.stakeholders.map((stakeholder) => (
            <div key={stakeholder.id} className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: colors.neutral[50] }}>
              <div>
                <p className="text-sm font-medium" style={{ color: colors.neutral[800] }}>{stakeholder.name}</p>
                <p className="text-xs" style={{ color: colors.neutral[500] }}>{stakeholder.role} • {stakeholder.organization}</p>
              </div>
              <button
                onClick={() => handleRemoveStakeholder(stakeholder.id)}
                className="p-1 rounded hover:bg-red-50"
                style={{ color: colors.danger.DEFAULT }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            value={newStakeholder.name}
            onChange={(e) => setNewStakeholder(prev => ({ ...prev, name: e.target.value }))}
            className="text-sm p-2 border rounded-lg"
            style={{ borderColor: colors.border }}
            placeholder="Name *"
          />
          <input
            type="text"
            value={newStakeholder.role}
            onChange={(e) => setNewStakeholder(prev => ({ ...prev, role: e.target.value }))}
            className="text-sm p-2 border rounded-lg"
            style={{ borderColor: colors.border }}
            placeholder="Role *"
          />
          <input
            type="email"
            value={newStakeholder.email}
            onChange={(e) => setNewStakeholder(prev => ({ ...prev, email: e.target.value }))}
            className="text-sm p-2 border rounded-lg"
            style={{ borderColor: colors.border }}
            placeholder="Email *"
          />
          <input
            type="text"
            value={newStakeholder.organization}
            onChange={(e) => setNewStakeholder(prev => ({ ...prev, organization: e.target.value }))}
            className="text-sm p-2 border rounded-lg"
            style={{ borderColor: colors.border }}
            placeholder="Organization"
          />
        </div>
        <button
          onClick={handleAddStakeholder}
          className="mt-3 w-full px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all hover:shadow-md"
          style={{ 
            backgroundColor: colors.primary.DEFAULT,
            color: 'white'
          }}
          disabled={!newStakeholder.name || !newStakeholder.role || !newStakeholder.email}
        >
          <Plus size={16} />
          Add Stakeholder
        </button>
      </div>

      {/* Risks */}
      <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-medium" style={{ color: colors.neutral[500] }}>
            RISKS & CHALLENGES
          </label>
          <button
            onClick={handleAddRisk}
            className="text-xs flex items-center gap-1"
            style={{ color: colors.primary.DEFAULT }}
          >
            <Plus size={12} />
            Add Risk
          </button>
        </div>
        
        <div className="space-y-2">
          {risks.map((risk, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="text"
                value={risk}
                onChange={(e) => handleUpdateRisk(index, e.target.value)}
                className="flex-1 text-sm p-2 border rounded-lg"
                style={{ borderColor: colors.border }}
                placeholder="Describe a risk..."
              />
              {risks.length > 1 && (
                <button
                  onClick={() => handleRemoveRisk(index)}
                  className="p-2 rounded-lg hover:bg-red-50"
                  style={{ color: colors.danger.DEFAULT }}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* CSFs Editor */}
      <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
        <label className="block text-xs font-medium mb-3" style={{ color: colors.neutral[500] }}>
          CRITICAL SUCCESS FACTORS
        </label>
        <CSFTable 
          successFactors={formData.successFactors} 
          readOnly={false}
          onUpdate={handleUpdateCSFs}
        />
      </div>

      {/* Validation & Submit */}
      <div className="flex items-center justify-between p-4 rounded-xl" style={{ backgroundColor: colors.neutral[50] }}>
        <div className="flex items-center gap-3">
          {isWeightValid ? (
            <CheckCircle size={20} style={{ color: colors.success.DEFAULT }} />
          ) : (
            <AlertCircle size={20} style={{ color: colors.danger.DEFAULT }} />
          )}
          <span className="text-sm" style={{ color: colors.neutral[600] }}>
            {isWeightValid 
              ? 'All good! CSF weights total 100%' 
              : `CSF weights must total 100% (currently ${totalWeight}%)`}
          </span>
        </div>
        <button
          onClick={handleSubmit}
          disabled={!isFormValid}
          className={`px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md ${
            isFormValid ? 'opacity-100' : 'opacity-50 cursor-not-allowed'
          }`}
          style={{ 
            backgroundColor: colors.success.DEFAULT,
            color: 'white'
          }}
        >
          <Save size={16} />
          {isCreatingNewVersion ? 'Create Version' : 'Save Charter'}
        </button>
      </div>
    </div>
  );
};