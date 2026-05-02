import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, CheckCircle, AlertCircle, Shield, Target, Briefcase, UserCheck, Calendar, Edit2, Check, Layers } from 'lucide-react';
import { colors, CharterVersion, UserRole, RoleResponsibility, ProjectType, KRA, CriticalSuccessFactor } from './types';
import { getProjectmeta } from "@/services/pis.service";

interface Props {
  initialData?: CharterVersion;
  userRole: UserRole;
  isCreatingNewVersion?: boolean;
  projectId?: string;
  onSubmit: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
}

export const CharterEditor: React.FC<Props> = ({ 
  initialData, 
  userRole, 
  isCreatingNewVersion = false, 
  projectId,
  onSubmit, 
  onCancel 
}) => {
  const [fetchedProjectName, setFetchedProjectName] = useState('');
  const [fetchedIndustry, setFetchedIndustry] = useState('');
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);

  // Helper function to safely get kras array
  const safeGetKras = (item: any): KRA[] => {
    if (item.kras && Array.isArray(item.kras)) {
      return item.kras;
    }
    return [];
  };

  const [formData, setFormData] = useState({
    projectName: initialData?.projectName || '',
    projectType: initialData?.projectType || 'PRODUCT' as ProjectType,
    industry: initialData?.industry || '',
    aim: initialData?.aim || initialData?.projectAim || '',
    mission: initialData?.mission || '',
    vision: initialData?.vision || '',
    problemIdentified: initialData?.problemIdentified || '',
    timeline: {
      startDate: initialData?.projectstart || initialData?.timeline?.startDate || '',
      endDate: initialData?.projectend || initialData?.timeline?.endDate || '',
      milestones: initialData?.timeline?.milestones || []
    },
    rolesAndResponsibilities: initialData?.rolesAndResponsibilities || [],
    risksAndAssumptions: initialData?.risksAndAssumptions || initialData?.risksAndChallenges || '',
    successFactors: (() => {
      try {
        // Check if we have successFactors
        if (initialData?.successFactors && Array.isArray(initialData.successFactors) && initialData.successFactors.length > 0) {
          // Ensure each success factor has kras array
          return initialData.successFactors.map((factor: any) => ({
            id: factor.id || `csf-${Date.now()}-${Math.random()}`,
            csf: factor.csf || factor.objective || '',
            kras: safeGetKras(factor),
            weight: factor.weight || 0,
            trl: factor.trl || 1,
            startDate: factor.startDate || '',
            deadline: factor.deadline || '',
            budget: factor.budget || 0
          }));
        }
        
        // Check if we have csfs (legacy)
        if (initialData?.csfs && Array.isArray(initialData.csfs) && initialData.csfs.length > 0) {
          return initialData.csfs.map((csf: any, index: number) => ({
            id: csf.id || `csf-${index}`,
            csf: csf.objective || csf.csf || '',
            kras: safeGetKras(csf),
            weight: csf.weight || 0,
            trl: csf.projectedTRL || csf.trl || 1,
            startDate: csf.startDate || '',
            deadline: csf.endDate || csf.deadline || '',
            budget: csf.projectedBudget || csf.budget || 0
          }));
        }
        
        return [];
      } catch (error) {
        console.error("Error parsing successFactors:", error);
        return [];
      }
    })(),
  });

  const [risks, setRisks] = useState<string[]>(() => {
    const risksStr = formData.risksAndAssumptions;
    if (risksStr && typeof risksStr === 'string') {
      const filtered = risksStr.split('\n').filter((r: string) => r.trim() !== '');
      return filtered.length > 0 ? filtered : [''];
    }
    return [''];
  });

  const [newRole, setNewRole] = useState({
    role: '',
    responsibilities: [''],
    expectations: ['']
  });

  // CSF Editor States
  const [editingCSFId, setEditingCSFId] = useState<string | null>(null);
  const [editingKRAId, setEditingKRAId] = useState<{ csfId: string; kraId: string } | null>(null);
  const [editCSFForm, setEditCSFForm] = useState<Partial<CriticalSuccessFactor>>({});
  const [editKRAForm, setEditKRAForm] = useState<Partial<KRA>>({});

  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  useEffect(() => {
    const fetchProjectMeta = async () => {
      if (!projectId) return;
      
      setIsLoadingMeta(true);
      try {
        const metaData = await getProjectmeta(projectId);
        if (metaData) {
          const projectNameValue = metaData.projectTitle || metaData.name || '';
          const industryValue = metaData.industry || metaData.sector || '';
          
          setFetchedProjectName(projectNameValue);
          setFetchedIndustry(industryValue);
          
          setFormData(prev => ({
            ...prev,
            projectName: prev.projectName || projectNameValue,
            industry: prev.industry || industryValue,
          }));
        }
      } catch (error) {
        console.error("Failed to fetch project metadata:", error);
      } finally {
        setIsLoadingMeta(false);
      }
    };

    fetchProjectMeta();
  }, [projectId]);

  const formatDate = (dateString: string): string | null => {
    if (!dateString || dateString.trim() === '') {
      return null;
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date.toISOString().split('T')[0];
  };

  if (!isLeader) {
    return (
      <div className="text-center p-8 rounded-xl" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
        <Shield size={48} className="mx-auto mb-4" style={{ color: colors.danger }} />
        <h3 className="text-lg font-medium mb-2" style={{ color: colors.textPrimary }}>Access Denied</h3>
        <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
          Only project leaders can edit charters.
        </p>
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md"
          style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
        >
          Go Back
        </button>
      </div>
    );
  }

  // CSF Handlers
  const handleAddCSF = () => {
    const newCSF: CriticalSuccessFactor = {
      id: `csf-${Date.now()}-${Math.random()}`,
      csf: '',
      kras: [],
      weight: 0,
      trl: 1,
      startDate: '',
      deadline: '',
      budget: 0,
    };
    setFormData(prev => ({
      ...prev,
      successFactors: [...prev.successFactors, newCSF]
    }));
    setEditingCSFId(newCSF.id);
    setEditCSFForm(newCSF);
  };

  const handleUpdateCSF = () => {
    if (!editingCSFId || !editCSFForm.csf) return;
    
    const updatedFactors = formData.successFactors.map(factor => 
      factor.id === editingCSFId 
        ? { 
            ...factor, 
            ...editCSFForm, 
            weight: Number(editCSFForm.weight) || 0, 
            trl: Number(editCSFForm.trl) || 1, 
            budget: Number(editCSFForm.budget) || 0,
            kras: factor.kras || []
          }
        : factor
    );
    setFormData(prev => ({ ...prev, successFactors: updatedFactors }));
    setEditingCSFId(null);
    setEditCSFForm({});
  };

  const handleDeleteCSF = (id: string) => {
    setFormData(prev => ({
      ...prev,
      successFactors: prev.successFactors.filter(factor => factor.id !== id)
    }));
  };

  const handleAddKRA = (csfId: string) => {
    const newKRA: KRA = {
      id: `kra-${Date.now()}-${Math.random()}`,
      description: '',
      targetDate: null,
      status: 'NOT_STARTED'
    };
    
    const updatedFactors = formData.successFactors.map(factor =>
      factor.id === csfId
        ? { ...factor, kras: [...(factor.kras || []), newKRA] }
        : factor
    );
    setFormData(prev => ({ ...prev, successFactors: updatedFactors }));
    setEditingKRAId({ csfId, kraId: newKRA.id });
    setEditKRAForm(newKRA);
  };

  const handleUpdateKRA = () => {
    if (!editingKRAId || !editKRAForm.description) return;
    
    const updatedFactors = formData.successFactors.map(factor =>
      factor.id === editingKRAId.csfId
        ? {
            ...factor,
            kras: (factor.kras || []).map((kra: KRA) =>
              kra.id === editingKRAId.kraId
                ? { ...kra, ...editKRAForm }
                : kra
            )
          }
        : factor
    );
    setFormData(prev => ({ ...prev, successFactors: updatedFactors }));
    setEditingKRAId(null);
    setEditKRAForm({});
  };

  const handleDeleteKRA = (csfId: string, kraId: string) => {
    const updatedFactors = formData.successFactors.map(factor =>
      factor.id === csfId
        ? {
            ...factor,
            kras: (factor.kras || []).filter((kra: KRA) => kra.id !== kraId)
          }
        : factor
    );
    setFormData(prev => ({ ...prev, successFactors: updatedFactors }));
  };

  const handleStartEditKRA = (csfId: string, kra: KRA) => {
    setEditingKRAId({ csfId, kraId: kra.id });
    setEditKRAForm(kra);
  };

  // Risk Handlers
  const handleAddRisk = () => {
    setRisks(prev => [...prev, '']);
  };

  const handleUpdateRisk = (index: number, value: string) => {
    const newRisks = [...risks];
    newRisks[index] = value;
    setRisks(newRisks);
  };

  const handleRemoveRisk = (index: number) => {
    setRisks(prev => prev.filter((_: string, i: number) => i !== index));
  };

  // Role Handlers
  const handleAddResponsibility = () => {
    setNewRole(prev => ({
      ...prev,
      responsibilities: [...prev.responsibilities, '']
    }));
  };

  const handleUpdateResponsibility = (index: number, value: string) => {
    const newResponsibilities = [...newRole.responsibilities];
    newResponsibilities[index] = value;
    setNewRole(prev => ({ ...prev, responsibilities: newResponsibilities }));
  };

  const handleRemoveResponsibility = (index: number) => {
    setNewRole(prev => ({
      ...prev,
      responsibilities: prev.responsibilities.filter((_: string, i: number) => i !== index)
    }));
  };

  const handleAddExpectation = () => {
    setNewRole(prev => ({
      ...prev,
      expectations: [...prev.expectations, '']
    }));
  };

  const handleUpdateExpectation = (index: number, value: string) => {
    const newExpectations = [...newRole.expectations];
    newExpectations[index] = value;
    setNewRole(prev => ({ ...prev, expectations: newExpectations }));
  };

  const handleRemoveExpectation = (index: number) => {
    setNewRole(prev => ({
      ...prev,
      expectations: prev.expectations.filter((_: string, i: number) => i !== index)
    }));
  };

  const handleAddRole = () => {
    if (!newRole.role) return;
    
    const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const newRoleData: RoleResponsibility = {
      id: generateId(),
      role: newRole.role,
      stakeholderId: '',
      stakeholderName: '',
      responsibilities: newRole.responsibilities.filter((r: string) => r.trim() !== ''),
      expectations: newRole.expectations.filter((e: string) => e.trim() !== '')
    };
    
    setFormData(prev => ({
      ...prev,
      rolesAndResponsibilities: [...prev.rolesAndResponsibilities, newRoleData]
    }));
    
    setNewRole({
      role: '',
      responsibilities: [''],
      expectations: ['']
    });
  };

  const handleRemoveRole = (id: string) => {
    setFormData(prev => ({
      ...prev,
      rolesAndResponsibilities: prev.rolesAndResponsibilities.filter((r: RoleResponsibility) => r.id !== id)
    }));
  };

  const handleSubmit = () => {
    const cleanedRisks = risks.filter((risk: string) => risk.trim() !== '');
    const risksText = cleanedRisks.join('\n');
    
    const transformedData: Partial<CharterVersion> = {
      projectName: fetchedProjectName || formData.projectName,
      projectType: formData.projectType,
      industry: fetchedIndustry || formData.industry,
      projectAim: formData.aim,
      mission: formData.mission,
      vision: formData.vision,
      problemIdentified: formData.problemIdentified,
      projectstart: formatDate(formData.timeline.startDate),
      projectend: formatDate(formData.timeline.endDate),
      rolesAndResponsibilities: formData.rolesAndResponsibilities,
      risksAndAssumptions: risksText || null,
      successFactors: formData.successFactors,
      approvalDate: new Date().toISOString(),
      stakeholders: []
    };
    
    onSubmit(transformedData);
  };

  const totalWeight = formData.successFactors.reduce((sum: number, csf: CriticalSuccessFactor) => sum + (csf.weight || 0), 0);
  const isWeightValid = totalWeight === 100;
  const isFormValid = formData.aim.trim() !== '' && isWeightValid;

  const displayProjectName = fetchedProjectName || formData.projectName || initialData?.projectName || '';
  const displayIndustry = fetchedIndustry || formData.industry || initialData?.industry || '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-light tracking-tight" style={{ color: colors.textPrimary }}>
          {isCreatingNewVersion ? 'Create New Version' : initialData ? 'Edit Charter' : 'Create Charter'}
        </h2>
        <button
          onClick={onCancel}
          className="p-2 rounded-lg transition-colors"
          style={{ color: colors.textTertiary }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.highlight}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <X size={20} />
        </button>
      </div>

      {/* Basic Information */}
      <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
          <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
            <Briefcase size={16} style={{ color: colors.primary }} />
            Basic Information
          </h3>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                PROJECT NAME *
              </label>
              <div 
                className="w-full text-sm p-2 rounded-lg border cursor-not-allowed"
                style={{ borderColor: colors.border, backgroundColor: colors.highlight }}
              >
                {isLoadingMeta ? (
                  <span style={{ color: colors.textTertiary }}>Loading...</span>
                ) : (
                  <span style={{ color: colors.textPrimary }}>{displayProjectName || 'Not set'}</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                PROJECT TYPE
              </label>
              <select
                value={formData.projectType}
                onChange={(e) => setFormData(prev => ({ ...prev, projectType: e.target.value as ProjectType }))}
                className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
              >
                <option value="PRODUCT">📦 Product Development</option>
                <option value="SERVICE">⚙️ Service Delivery</option>
                <option value="RESEARCH_INNOVATION">🔬 Research & Innovation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                INDUSTRY
              </label>
              <div 
                className="w-full text-sm p-2 rounded-lg border cursor-not-allowed"
                style={{ borderColor: colors.border, backgroundColor: colors.highlight }}
              >
                {isLoadingMeta ? (
                  <span style={{ color: colors.textTertiary }}>Loading...</span>
                ) : (
                  <span style={{ color: colors.textPrimary }}>{displayIndustry || 'Not set'}</span>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
              PROJECT AIM *
            </label>
            <textarea
              value={formData.aim}
              onChange={(e) => setFormData(prev => ({ ...prev, aim: e.target.value }))}
              className="w-full text-base p-3 rounded-lg border focus:outline-none focus:ring-2"
              style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary, minHeight: '100px' }}
              placeholder="Describe the project's main purpose and objectives..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                MISSION
              </label>
              <textarea
                value={formData.mission}
                onChange={(e) => setFormData(prev => ({ ...prev, mission: e.target.value }))}
                className="w-full text-sm p-3 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary, minHeight: '80px' }}
                placeholder="What is the team's mission?"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                VISION
              </label>
              <textarea
                value={formData.vision}
                onChange={(e) => setFormData(prev => ({ ...prev, vision: e.target.value }))}
                className="w-full text-sm p-3 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary, minHeight: '80px' }}
                placeholder="What is the long-term vision?"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
              PROBLEM IDENTIFIED
            </label>
            <textarea
              value={formData.problemIdentified}
              onChange={(e) => setFormData(prev => ({ ...prev, problemIdentified: e.target.value }))}
              className="w-full text-sm p-3 rounded-lg border focus:outline-none focus:ring-2"
              style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary, minHeight: '80px' }}
              placeholder="What problem does this project solve?"
            />
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
          <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
            <Target size={16} style={{ color: colors.primary }} />
            Project Timeline
          </h3>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                START DATE
              </label>
              <input
                type="date"
                value={formData.timeline.startDate}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  timeline: { ...prev.timeline, startDate: e.target.value }
                }))}
                className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                END DATE
              </label>
              <input
                type="date"
                value={formData.timeline.endDate}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  timeline: { ...prev.timeline, endDate: e.target.value }
                }))}
                className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Roles & Responsibilities Section */}
      <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
              <UserCheck size={16} style={{ color: colors.accentWarm }} />
              Roles & Responsibilities
            </h3>
            <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.border, color: colors.textTertiary }}>
              {formData.rolesAndResponsibilities.length} Role{formData.rolesAndResponsibilities.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        <div className="p-5">
          <div className="space-y-3 mb-6">
            {formData.rolesAndResponsibilities.map((role: RoleResponsibility) => (
              <div key={role.id} className="p-4 rounded-lg transition-all hover:shadow-sm" style={{ backgroundColor: colors.highlight, border: `1px solid ${colors.border}` }}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-base font-semibold" style={{ color: colors.textPrimary }}>{role.role}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveRole(role.id)}
                    className="p-1.5 rounded-lg transition-colors"
                    style={{ color: colors.danger }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(200, 130, 120, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                
                {role.responsibilities && role.responsibilities.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold mb-2 flex items-center gap-1" style={{ color: colors.textSecondary }}>
                      <span style={{ color: colors.success }}>✓</span> Responsibilities
                    </p>
                    <ul className="space-y-1 pl-2">
                      {role.responsibilities.map((resp: string, idx: number) => (
                        <li key={idx} className="text-sm flex items-start gap-2" style={{ color: colors.textTertiary }}>
                          <span style={{ color: colors.success }} className="mt-0.5">•</span>
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {role.expectations && role.expectations.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold mb-2 flex items-center gap-1" style={{ color: colors.textSecondary }}>
                      <span style={{ color: colors.accentWarm }}>→</span> Expectations
                    </p>
                    <ul className="space-y-1 pl-2">
                      {role.expectations.map((exp: string, idx: number) => (
                        <li key={idx} className="text-sm flex items-start gap-2" style={{ color: colors.textTertiary }}>
                          <span style={{ color: colors.accentWarm }} className="mt-0.5">•</span>
                          <span>{exp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
            
            {formData.rolesAndResponsibilities.length === 0 && (
              <div className="text-center py-8 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                <UserCheck size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
                <p className="text-sm" style={{ color: colors.textSecondary }}>No roles defined yet</p>
                <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>Add roles to define project responsibilities</p>
              </div>
            )}
          </div>

          <div className="border-t pt-5" style={{ borderColor: colors.divider }}>
            <p className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: colors.textSecondary }}>
              <Plus size={14} style={{ color: colors.primary }} />
              Add New Role
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                  ROLE NAME *
                </label>
                <input
                  type="text"
                  value={newRole.role}
                  onChange={(e) => setNewRole(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                  placeholder="e.g., Project Manager, Technical Lead, QA Coordinator"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                  RESPONSIBILITIES
                </label>
                {newRole.responsibilities.map((resp: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 mb-2">
                    <input
                      type="text"
                      value={resp}
                      onChange={(e) => handleUpdateResponsibility(idx, e.target.value)}
                      className="flex-1 text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                      placeholder={`Responsibility ${idx + 1}`}
                    />
                    {newRole.responsibilities.length > 1 && (
                      <button
                        onClick={() => handleRemoveResponsibility(idx)}
                        className="p-2 rounded-lg transition-colors"
                        style={{ color: colors.danger }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(200, 130, 120, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={handleAddResponsibility}
                  className="text-xs flex items-center gap-1 mt-2 transition-colors hover:opacity-80"
                  style={{ color: colors.primary }}
                >
                  <Plus size={12} /> Add Responsibility
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                  EXPECTATIONS
                </label>
                {newRole.expectations.map((exp: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 mb-2">
                    <input
                      type="text"
                      value={exp}
                      onChange={(e) => handleUpdateExpectation(idx, e.target.value)}
                      className="flex-1 text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                      placeholder={`Expectation ${idx + 1}`}
                    />
                    {newRole.expectations.length > 1 && (
                      <button
                        onClick={() => handleRemoveExpectation(idx)}
                        className="p-2 rounded-lg transition-colors"
                        style={{ color: colors.danger }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(200, 130, 120, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={handleAddExpectation}
                  className="text-xs flex items-center gap-1 mt-2 transition-colors hover:opacity-80"
                  style={{ color: colors.primary }}
                >
                  <Plus size={12} /> Add Expectation
                </button>
              </div>

              <button
                onClick={handleAddRole}
                className="w-full px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all hover:shadow-md"
                style={{ 
                  background: colors.gradientPrimary,
                  color: 'white'
                }}
                disabled={!newRole.role}
              >
                <Plus size={16} />
                Add Role
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Risks & Challenges */}
      <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
          <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
            <AlertCircle size={16} style={{ color: colors.warning }} />
            Risks & Assumptions
          </h3>
        </div>
        <div className="p-5">
          <div className="space-y-2">
            {risks.map((risk: string, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={risk}
                  onChange={(e) => handleUpdateRisk(index, e.target.value)}
                  className="flex-1 text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                  placeholder="Describe a risk or assumption..."
                />
                {risks.length > 1 && (
                  <button
                    onClick={() => handleRemoveRisk(index)}
                    className="p-2 rounded-lg transition-colors"
                    style={{ color: colors.danger }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(200, 130, 120, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={handleAddRisk}
              className="text-xs flex items-center gap-1 mt-2 transition-colors hover:opacity-80"
              style={{ color: colors.primary }}
            >
              <Plus size={12} /> Add Risk/Assumption
            </button>
          </div>
        </div>
      </div>

      {/* CSFs Editor with KRAs */}
      <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
              <Target size={16} style={{ color: colors.primary }} />
              Critical Success Factors & Key Result Areas (KRAs)
            </h3>
            <button
              onClick={handleAddCSF}
              className="text-xs flex items-center gap-1 px-2 py-1 rounded-lg transition-all hover:shadow-md"
              style={{ backgroundColor: colors.primary, color: 'white' }}
            >
              <Plus size={12} /> Add CSF
            </button>
          </div>
        </div>
        <div className="p-5">
          <div className="space-y-6">
            {formData.successFactors.length === 0 && (
              <div className="text-center py-8 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                <Target size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
                <p className="text-sm" style={{ color: colors.textSecondary }}>No Critical Success Factors defined yet</p>
                <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>Click "Add CSF" to define success factors and their KRAs</p>
              </div>
            )}
            
            {formData.successFactors.map((csf: CriticalSuccessFactor) => (
              <div key={csf.id} className="rounded-lg border p-4" style={{ backgroundColor: colors.highlight, borderColor: colors.border }}>
                {editingCSFId === csf.id ? (
                  // Edit Mode for CSF
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editCSFForm.csf || ''}
                      onChange={(e) => setEditCSFForm({ ...editCSFForm, csf: e.target.value })}
                      className="w-full text-base font-semibold p-2 rounded-lg border focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary }}
                      placeholder="Enter CSF name (e.g., Improve Customer Satisfaction)"
                    />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Weight (%)</label>
                        <input
                          type="number"
                          value={editCSFForm.weight || 0}
                          onChange={(e) => setEditCSFForm({ ...editCSFForm, weight: parseInt(e.target.value) || 0 })}
                          className="w-full text-sm p-2 rounded-lg border"
                          style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                          min="0"
                          max="100"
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
                        <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Deadline</label>
                        <input
                          type="date"
                          value={editCSFForm.deadline || ''}
                          onChange={(e) => setEditCSFForm({ ...editCSFForm, deadline: e.target.value })}
                          className="w-full text-sm p-2 rounded-lg border"
                          style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs mb-1" style={{ color: colors.textTertiary }}>Budget ($)</label>
                        <input
                          type="number"
                          value={editCSFForm.budget || 0}
                          onChange={(e) => setEditCSFForm({ ...editCSFForm, budget: parseInt(e.target.value) || 0 })}
                          className="w-full text-sm p-2 rounded-lg border"
                          style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                          min="0"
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
                ) : (
                  // View Mode for CSF
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>{csf.csf || 'Unnamed CSF'}</h4>
                        <div className="flex flex-wrap gap-4 mt-2 text-xs">
                          <span style={{ color: colors.textTertiary }}>Weight: <strong style={{ color: colors.primary }}>{csf.weight}%</strong></span>
                          <span style={{ color: colors.textTertiary }}>TRL: <strong style={{ color: colors.primary }}>{csf.trl}</strong></span>
                          {csf.startDate && <span style={{ color: colors.textTertiary }}>Start: <strong>{csf.startDate}</strong></span>}
                          {csf.deadline && <span style={{ color: colors.textTertiary }}>Deadline: <strong>{csf.deadline}</strong></span>}
                          {csf.budget > 0 && <span style={{ color: colors.textTertiary }}>Budget: <strong>${csf.budget.toLocaleString()}</strong></span>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingCSFId(csf.id);
                            setEditCSFForm(csf);
                          }}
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
                    <div className="mt-4 pl-4 border-l-2" style={{ borderColor: colors.border }}>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
                          <Layers size={14} style={{ color: colors.accentWarm }} />
                          Key Result Areas (KRAs)
                        </p>
                        <button
                          onClick={() => handleAddKRA(csf.id)}
                          className="text-xs flex items-center gap-1 px-2 py-1 rounded-lg transition-colors hover:opacity-80"
                          style={{ color: colors.primary }}
                        >
                          <Plus size={12} /> Add KRA
                        </button>
                      </div>
                      
                      <div className="space-y-2">
                        {(!csf.kras || csf.kras.length === 0) && (
                          <p className="text-xs italic py-2" style={{ color: colors.textTertiary }}>No KRAs defined. Click "Add KRA" to add key result areas.</p>
                        )}
                        
                        {csf.kras && csf.kras.map((kra: KRA) => (
                          <div key={kra.id} className="flex items-start gap-2 p-2 rounded-lg" style={{ backgroundColor: colors.surface }}>
                            {editingKRAId?.csfId === csf.id && editingKRAId?.kraId === kra.id ? (
                              // Edit KRA Mode
                              <div className="flex-1 space-y-2">
                                <input
                                  type="text"
                                  value={editKRAForm.description || ''}
                                  onChange={(e) => setEditKRAForm({ ...editKRAForm, description: e.target.value })}
                                  className="w-full text-sm p-2 rounded-lg border focus:outline-none focus:ring-2"
                                  style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                                  placeholder="Enter KRA description (e.g., Reduce response time by 50%)"
                                  autoFocus
                                />
                                <div className="flex gap-2">
                                  <input
                                    type="date"
                                    value={editKRAForm.targetDate || ''}
                                    onChange={(e) => setEditKRAForm({ ...editKRAForm, targetDate: e.target.value })}
                                    className="text-sm p-1 rounded-lg border"
                                    style={{ borderColor: colors.border }}
                                    placeholder="Target date"
                                  />
                                  <select
                                    value={editKRAForm.status || 'NOT_STARTED'}
                                    onChange={(e) => setEditKRAForm({ ...editKRAForm, status: e.target.value as any })}
                                    className="text-sm p-1 rounded-lg border"
                                    style={{ borderColor: colors.border }}
                                  >
                                    <option value="NOT_STARTED">Not Started</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="DELAYED">Delayed</option>
                                  </select>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={handleUpdateKRA}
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
                              </div>
                            ) : (
                              // View KRA Mode
                              <>
                                <div className="flex-1">
                                  <p className="text-sm" style={{ color: colors.textPrimary }}>{kra.description}</p>
                                  <div className="flex gap-3 mt-1 text-xs">
                                    {kra.targetDate && (
                                      <span style={{ color: colors.textTertiary }}>
                                        <Calendar size={10} className="inline mr-1" />
                                        Target: {kra.targetDate}
                                      </span>
                                    )}
                                    {kra.status && (
                                      <span 
                                        className="px-1.5 py-0.5 rounded text-xs"
                                        style={{
                                          backgroundColor: kra.status === 'COMPLETED' ? colors.success : 
                                                         kra.status === 'IN_PROGRESS' ? colors.accentWarm :
                                                         kra.status === 'DELAYED' ? colors.danger : colors.border,
                                          color: kra.status === 'COMPLETED' ? 'white' : colors.textSecondary
                                        }}
                                      >
                                        {kra.status.replace('_', ' ')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => handleStartEditKRA(csf.id, kra)}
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
          </div>

          {/* Weight Validation */}
          {formData.successFactors.length > 0 && (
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
                  ? `Total CSF weight: ${totalWeight}% - Perfect!`
                  : `Total CSF weight must be 100% (currently ${totalWeight}%)`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Validation & Submit */}
      <div className="flex items-center justify-between p-4 rounded-xl" style={{ backgroundColor: colors.highlight }}>
        <div className="flex items-center gap-3">
          {isWeightValid && formData.aim.trim() !== '' ? (
            <CheckCircle size={20} style={{ color: colors.success }} />
          ) : (
            <AlertCircle size={20} style={{ color: colors.danger }} />
          )}
          <span className="text-sm" style={{ color: colors.textSecondary }}>
            {!formData.aim.trim() && 'Project aim is required. '}
            {!isWeightValid && `CSF weights must total 100% (currently ${totalWeight}%)`}
            {formData.aim.trim() !== '' && isWeightValid && 'All good! Ready to save.'}
          </span>
        </div>
        <button
          onClick={handleSubmit}
          disabled={!isFormValid}
          className={`px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md ${
            isFormValid ? 'opacity-100' : 'opacity-50 cursor-not-allowed'
          }`}
          style={{ 
            background: colors.gradientPrimary,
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

export default CharterEditor;