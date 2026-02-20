import React, { useState, useEffect } from 'react';
import {
  Target,
  AlertCircle,
  UserCheck,
  CheckCircle,
  Edit,
  Plus,
  FileText,
  Check,
  X,
  Trash2,
  Save,
  ArrowLeft,
  History,
  Shield,
  BarChart,
  Eye} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getProjectById,
  createProjectCharter,
  getProjectCharterVersions,
  createNewCharterVersion,
  updatecharterVersion,
  getCharterVersionById,
  acceptCharterVersion
} from "@/services/pis.service";

// Types
export type CharterStatus = 'DRAFT' | 'SUBMITTED' | 'NEEDS_REVISION' | 'REJECTED' | 'ACCEPTED';
export type UserRole = 'LEADER' | 'CO_LEADER' | 'MEMBER';

export interface Stakeholder {
  id: string;
  name: string;
  role: string;
  email: string;
  organization: string;
}

export interface CriticalSuccessFactor {
  id: string;
  objective: string;
  keyDeliverables: string;
  weight: number;
  startDate: string;
  deadline: string;
  budget: number;
}

export interface CharterVersion {
  id: string;
  version: string;
  versionNumber: number;
  status: CharterStatus;
  projectAim: string;
  stakeholders: Stakeholder[];
  approvalDate: string;
  risksAndChallenges: string;
  successFactors: CriticalSuccessFactor[];
  validationFeedback?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  versionDate?: string;
  isActive?: boolean;
}

export interface ProjectCharterState {
  activeVersionId: string | null;
  versions: CharterVersion[];
  isLoading: boolean;
  error: string | null;
}

// Colors from your palette
const colors = {
  primary: "rgb(67, 97, 73)",
  secondary: "rgb(125, 110, 89)",
  tertiary: "rgb(181, 170, 149)",
  background: "rgb(242, 237, 228)",
  
  success: "rgb(76, 125, 80)",
  warning: "rgb(178, 134, 86)",
  danger: "rgb(183, 84, 87)",
  
  textPrimary: "rgb(51, 51, 51)",
  textSecondary: "rgb(102, 102, 102)",
  textTertiary: "rgb(153, 153, 153)",
  
  surface: "rgb(255, 255, 255)",
  border: "rgba(125, 110, 89, 0.12)",
  divider: "rgba(125, 110, 89, 0.06)",
  shadow: "rgba(0, 0, 0, 0.05)",
  highlight: "rgba(242, 237, 228, 0.6)",
};

// Helper Components
const ValidationPanel: React.FC<{ validation: any | null }> = ({ validation }) => {
  if (!validation) return null;
  const hasIssues = validation.issues && validation.issues.length > 0;
  const smartScore = validation.smartScore || 0;

  return (
    <div className={`rounded-xl p-4 ${hasIssues ? 'border border-red-200' : 'border border-green-200'}`}
      style={{
        backgroundColor: hasIssues ? `${colors.danger}15` : `${colors.success}15`,
        borderColor: hasIssues ? `${colors.danger}30` : `${colors.success}30`
      }}
    >
      <div className="flex items-start mb-3">
        <div className={`p-1.5 rounded-lg mr-3 ${hasIssues ? 'bg-red-100' : 'bg-green-100'}`}
          style={{ 
            backgroundColor: hasIssues ? `${colors.danger}20` : `${colors.success}20`,
            color: hasIssues ? colors.danger : colors.success
          }}
        >
          {hasIssues ? <AlertCircle size={14} /> : <CheckCircle size={14} />}
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold mb-1" style={{ color: colors.textPrimary }}>
            {hasIssues ? 'Issues Found' : 'All Good'}
          </h3>
          <p className="text-xs" style={{ color: colors.textTertiary }}>
            Validated on {new Date(validation.validatedAt).toLocaleDateString()}
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs mb-1" style={{ color: colors.textTertiary }}>Score</div>
          <div className={`text-lg font-bold ${
            smartScore >= 80 ? 'text-green-600' :
            smartScore >= 60 ? 'text-yellow-600' :
            'text-red-600'
          }`}>
            {smartScore}
          </div>
        </div>
      </div>

      {hasIssues && validation.issues.slice(0, 2).map((issue: string, index: number) => (
        <div key={index} className="flex items-start text-sm mb-2 last:mb-0">
          <div className="w-1.5 h-1.5 rounded-full mt-1.5 mr-2" style={{ backgroundColor: colors.danger }}></div>
          <span style={{ color: colors.textSecondary }}>{issue}</span>
        </div>
      ))}

      {!hasIssues && (
        <div className="p-2 rounded-lg text-sm" style={{ 
          backgroundColor: `${colors.success}10`,
          color: colors.success
        }}>
          <div className="flex items-center">
            <CheckCircle size={14} className="mr-1.5" />
            Charter meets all validation criteria
          </div>
        </div>
      )}
    </div>
  );
};

const VersionList: React.FC<{
  versions: CharterVersion[];
  activeVersionId: string | null;
  userRole: UserRole;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}> = ({ versions, activeVersionId, userRole, onViewVersion, onEditVersion, onMakeActive, onDeleteVersion }) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  const getStatusColor = (status: CharterStatus) => {
    switch (status) {
      case 'ACCEPTED': return colors.success;
      case 'DRAFT': return 'rgb(59, 130, 246)';
      case 'NEEDS_REVISION': return colors.warning;
      case 'REJECTED': return colors.danger;
      case 'SUBMITTED': return 'rgb(147, 51, 234)';
      default: return colors.textTertiary;
    }
  };

  return (
    <div className="space-y-2">
      {versions.slice(0, 5).map((version) => (
        <div 
          key={version.id} 
          className={`p-3 rounded-lg ${version.id === activeVersionId 
            ? 'border-l-4' 
            : 'border'}`}
          style={{ 
            backgroundColor: version.id === activeVersionId ? `${colors.primary}08` : colors.surface,
            borderColor: version.id === activeVersionId ? colors.primary : colors.border,
            borderLeftColor: version.id === activeVersionId ? colors.primary : colors.border
          }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                {version.version}
              </span>
              {version.id === activeVersionId && (
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
                  backgroundColor: `${colors.primary}15`,
                  color: colors.primary
                }}>
                  Active
                </span>
              )}
              <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
                backgroundColor: `${getStatusColor(version.status)}15`,
                color: getStatusColor(version.status)
              }}>
                {version.status.replace('_', ' ')}
              </span>
            </div>
            <div className="text-xs" style={{ color: colors.textTertiary }}>
              {version.versionDate}
            </div>
          </div>
          
          <div className="text-xs mb-2 truncate" style={{ color: colors.textSecondary }}>
            {version.projectAim.substring(0, 60)}...
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-xs" style={{ color: colors.textTertiary }}>
              {version.successFactors.length} CSFs • {version.stakeholders.length} Stakeholders
            </div>
            
            <div className="flex items-center space-x-1">
              <button
                onClick={() => onViewVersion(version.id)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                style={{ color: colors.textSecondary }}
                title="View"
              >
                <Eye size={12} />
              </button>
              
              {isLeader && (
                <>
                  {version.status === 'DRAFT' && (
                    <button
                      onClick={() => onEditVersion(version.id)}
                      className="p-1 hover:bg-blue-50 rounded"
                      style={{ color: colors.primary }}
                      title="Edit"
                    >
                      <Edit size={12} />
                    </button>
                  )}
                  
                  {version.status === 'ACCEPTED' && version.id !== activeVersionId && (
                    <button
                      onClick={() => onMakeActive(version.id)}
                      className="p-1 hover:bg-green-50 rounded"
                      style={{ color: colors.success }}
                      title="Make Active"
                    >
                      <Check size={12} />
                    </button>
                  )}
                  
                  {version.status === 'DRAFT' && (
                    <button
                      onClick={() => onDeleteVersion(version.id)}
                      className="p-1 hover:bg-red-50 rounded"
                      style={{ color: colors.danger }}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      ))}
      
      {versions.length === 0 && (
        <div className="text-center py-4 text-sm" style={{ color: colors.textTertiary }}>
          No versions yet
        </div>
      )}
    </div>
  );
};

const CharterHeader: React.FC<{
  charter: CharterVersion;
  userRole: UserRole;
  onCreateNewVersion: () => void;
  onEditDraft: () => void;
  onStatusChange?: (newStatus: CharterStatus) => void;
}> = ({ charter, userRole, onCreateNewVersion, onEditDraft, onStatusChange }) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';
  const isDraft = charter.status === 'DRAFT';
  const isActive = charter.isActive;
  const canAccept = isLeader && (isDraft || charter.status === 'SUBMITTED');
  
  const getStatusColor = (status: CharterStatus) => {
    switch (status) {
      case 'ACCEPTED': return colors.success;
      case 'DRAFT': return 'rgb(59, 130, 246)';
      case 'NEEDS_REVISION': return colors.warning;
      case 'REJECTED': return colors.danger;
      case 'SUBMITTED': return 'rgb(147, 51, 234)';
      default: return colors.textTertiary;
    }
  };
  
  const handleAcceptCharter = async () => {
    if (!canAccept) return;
    
    try {
      const confirmed = window.confirm(
        `Accept version ${charter.version} as active charter?`
      );
      
      if (!confirmed) return;
      
      await acceptCharterVersion(charter.id);
      
      if (onStatusChange) {
        onStatusChange('ACCEPTED');
      }
      
      alert(`Version ${charter.version} accepted!`);
      
    } catch (error) {
      console.error('Failed to accept:', error);
      alert('Failed to accept. Please try again.');
    }
  };
  
  return (
    <div className="rounded-xl p-4 mb-4" style={{ 
      backgroundColor: colors.surface,
      border: `1px solid ${colors.border}`,
    }}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}15` }}>
            <FileText size={20} style={{ color: colors.primary }} />
          </div>
          <div>
            <h2 className="text-lg font-bold" style={{ color: colors.textPrimary }}>Project Charter</h2>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-xs" style={{ color: colors.textSecondary }}>v{charter.versionNumber}</span>
              <span className="text-xs" style={{ color: colors.textTertiary }}>{charter.versionDate}</span>
              <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
                backgroundColor: `${getStatusColor(charter.status)}15`,
                color: getStatusColor(charter.status)
              }}>
                {charter.status.replace('_', ' ')}
              </span>
              {isActive && (
                <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
                  backgroundColor: `${colors.primary}15`,
                  color: colors.primary
                }}>
                  Active
                </span>
              )}
            </div>
          </div>
        </div>

        {isLeader && (
          <div className="flex flex-wrap gap-2">
            {isDraft || charter.status === 'NEEDS_REVISION' ? (
              <>
                {canAccept && (
                  <button
                    onClick={handleAcceptCharter}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1"
                    style={{ 
                      backgroundColor: colors.success,
                      color: 'white'
                    }}
                  >
                    <Check size={12} />
                    Accept
                  </button>
                )}
                <button
                  onClick={onEditDraft}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1"
                  style={{ 
                    backgroundColor: colors.primary,
                    color: 'white'
                  }}
                >
                  <Edit size={12} />
                  Edit
                </button>
              </>
            ) : (
              <>
                {!isActive && canAccept && (
                  <button
                    onClick={handleAcceptCharter}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1"
                    style={{ 
                      backgroundColor: colors.success,
                      color: 'white'
                    }}
                  >
                    <Check size={12} />
                    Accept
                  </button>
                )}
                <button
                  onClick={onCreateNewVersion}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1"
                  style={{ 
                    backgroundColor: colors.secondary,
                    color: 'white'
                  }}
                >
                  <Plus size={12} />
                  New Version
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t" style={{ borderColor: colors.divider }}>
        <div>
          <div className="text-xs mb-1" style={{ color: colors.textTertiary }}>Created</div>
          <div className="text-sm" style={{ color: colors.textPrimary }}>{new Date(charter.createdAt).toLocaleDateString()}</div>
        </div>
        <div>
          <div className="text-xs mb-1" style={{ color: colors.textTertiary }}>Updated</div>
          <div className="text-sm" style={{ color: colors.textPrimary }}>{new Date(charter.updatedAt).toLocaleDateString()}</div>
        </div>
        <div>
          <div className="text-xs mb-1" style={{ color: colors.textTertiary }}>CSFs</div>
          <div className="text-sm" style={{ color: colors.textPrimary }}>{charter.successFactors.length}</div>
        </div>
        <div>
          <div className="text-xs mb-1" style={{ color: colors.textTertiary }}>Stakeholders</div>
          <div className="text-sm" style={{ color: colors.textPrimary }}>{charter.stakeholders.length}</div>
        </div>
      </div>
    </div>
  );
};

const CharterContent: React.FC<{ charter: CharterVersion; readOnly?: boolean }> = ({ charter, readOnly = true }) => {
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const totalWeight = charter.successFactors.reduce((sum, csf) => sum + csf.weight, 0);
  const totalBudget = charter.successFactors.reduce((sum, csf) => sum + csf.budget, 0);

  const risksArray = charter.risksAndChallenges
    ? charter.risksAndChallenges.split('\n').filter(r => r.trim() !== '')
    : [];

  return (
    <div className="space-y-4">
      {/* Project Aim */}
      <div className="rounded-xl p-4" style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
      }}>
        <div className="flex items-start mb-3">
          <div className="p-2 rounded-lg mr-3" style={{ 
            backgroundColor: `${colors.primary}15`
          }}>
            <Target size={16} style={{ color: colors.primary }} />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold mb-2" style={{ color: colors.textPrimary }}>Project Aim</h3>
            <p className="text-sm" style={{ color: colors.textSecondary }}>
              {charter.projectAim}
            </p>
          </div>
        </div>
      </div>

      {/* Stakeholders & Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Stakeholders */}
        <div className="rounded-xl p-4" style={{ 
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
        }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>Stakeholders</h3>
            <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
              backgroundColor: `${colors.primary}15`,
              color: colors.primary
            }}>
              {charter.stakeholders.length}
            </span>
          </div>

          <div className="space-y-2">
            {charter.stakeholders.slice(0, 3).map(stakeholder => (
              <div
                key={stakeholder.id}
                className="flex items-center justify-between p-2 rounded-lg"
                style={{ backgroundColor: colors.highlight }}
              >
                <div className="flex items-center">
                  <UserCheck size={12} className="mr-2" style={{ color: colors.textTertiary }} />
                  <div>
                    <div className="text-xs font-medium" style={{ color: colors.textPrimary }}>{stakeholder.name}</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>{stakeholder.role}</div>
                  </div>
                </div>
                <div className="text-xs truncate" style={{ 
                  color: colors.textTertiary,
                  maxWidth: '40%'
                }}>
                  {stakeholder.organization}
                </div>
              </div>
            ))}
            {charter.stakeholders.length > 3 && (
              <div className="text-xs text-center pt-1" style={{ color: colors.textTertiary }}>
                +{charter.stakeholders.length - 3} more
              </div>
            )}
          </div>
        </div>

        {/* Risks */}
        {risksArray.length > 0 && (
          <div className="rounded-xl p-4" style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}>
            <h3 className="text-sm font-semibold mb-3" style={{ color: colors.textPrimary }}>Risks & Challenges</h3>
            <div className="space-y-2">
              {risksArray.slice(0, 2).map((risk, i) => (
                <div key={i} className="flex items-start">
                  <div className="w-1.5 h-1.5 rounded-full mt-1 mr-2" style={{ backgroundColor: colors.warning }}></div>
                  <p className="text-xs flex-1" style={{ color: colors.textSecondary }}>{risk}</p>
                </div>
              ))}
              {risksArray.length > 2 && (
                <div className="text-xs pt-1" style={{ color: colors.textTertiary }}>
                  +{risksArray.length - 2} more risks
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* CSFs */}
      <div className="rounded-xl p-4" style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
      }}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>Critical Success Factors</h3>
          <div className="text-right">
            <div className="text-xs" style={{ color: colors.textTertiary }}>{totalWeight}%</div>
            <div className="text-sm font-medium" style={{ color: colors.textPrimary }}>{formatBudget(totalBudget)}</div>
          </div>
        </div>

        <CSFTable successFactors={charter.successFactors} readOnly={readOnly} />
      </div>
    </div>
  );
};

interface CSFTableProps {
  successFactors: CriticalSuccessFactor[];
  readOnly?: boolean;
  onUpdate?: (csfs: CriticalSuccessFactor[]) => void;
}

const CSFTable: React.FC<CSFTableProps> = ({ 
  successFactors, 
  readOnly = true, 
  onUpdate 
}) => {
  const [newCSF, setNewCSF] = useState<Partial<CriticalSuccessFactor>>({
    objective: '',
    keyDeliverables: '',
    weight: 0,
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
      startDate: csf.startDate ?? "",
      deadline: csf.deadline ?? "",
      budget: Number(csf.budget) || 0,
    }))
    : [];

  const totalWeight = safeCSFs.reduce((sum, csf) => sum + csf.weight, 0);
  const totalBudget = safeCSFs.reduce((sum, csf) => sum + csf.budget, 0);
  const isWeightValid = safeCSFs.length > 0 && totalWeight === 100;

  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString || dateString === '') return '-';
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const handleAddCSF = () => {
    if (!newCSF.objective || !newCSF.keyDeliverables) return;

    const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const updatedCSFs = [...safeCSFs, {
      ...newCSF as CriticalSuccessFactor,
      id: generateId(),
      weight: Number(newCSF.weight) || 0,
      budget: Number(newCSF.budget) || 0,
      startDate: newCSF.startDate || '',
      deadline: newCSF.deadline || '',
    }];

    onUpdate?.(updatedCSFs);
    setNewCSF({
      objective: '',
      keyDeliverables: '',
      weight: 0,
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
            field === "weight" || field === "budget"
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
      <div className="overflow-x-auto -mx-4 px-4">
        <div className="min-w-[600px]">
          <div className="grid grid-cols-12 gap-2 mb-2 px-2 text-xs" style={{ color: colors.textTertiary }}>
            <div className="col-span-4">Objective</div>
            <div className="col-span-4">Key Deliverables</div>
            <div className="col-span-1 text-center">Weight</div>
            <div className="col-span-2">Timeline</div>
            <div className="col-span-1 text-right">Budget</div>
          </div>
          
          <div className="space-y-2">
            {safeCSFs.map((csf) => (
              <div key={csf.id} className="grid grid-cols-12 gap-2 p-2 rounded-lg hover:bg-gray-50"
                style={{ backgroundColor: colors.highlight }}
              >
                <div className="col-span-4">
                  <div className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>
                    {csf.objective}
                  </div>
                </div>
                <div className="col-span-4">
                  <div className="text-xs truncate" style={{ color: colors.textSecondary }}>
                    {csf.keyDeliverables}
                  </div>
                </div>
                <div className="col-span-1">
                  <div className="text-center">
                    <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>{csf.weight}%</span>
                    <div className="w-full h-1 mt-0.5 rounded-full" style={{ backgroundColor: colors.divider }}>
                      <div
                        className="h-full rounded-full"
                        style={{ 
                          width: `${Math.min(csf.weight, 100)}%`,
                          backgroundColor: colors.primary
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-xs space-y-0.5">
                    <div style={{ color: colors.textSecondary }}>{formatDate(csf.startDate)}</div>
                    <div style={{ color: colors.textSecondary }}>{formatDate(csf.deadline)}</div>
                  </div>
                </div>
                <div className="col-span-1 text-right">
                  <div className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                    {formatBudget(csf.budget)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {safeCSFs.length > 0 && (
            <div className="grid grid-cols-12 gap-2 p-2 mt-3 text-xs border-t" style={{ borderColor: colors.divider }}>
              <div className="col-span-8" style={{ color: colors.textPrimary }}>Total ({safeCSFs.length})</div>
              <div className="col-span-1 text-center">
                <span className={`font-medium ${isWeightValid ? 'text-green-600' : 'text-red-600'}`}>
                  {totalWeight}%
                </span>
              </div>
              <div className="col-span-2" style={{ color: colors.textSecondary }}>
                {safeCSFs.length} items
              </div>
              <div className="col-span-1 text-right font-medium" style={{ color: colors.textPrimary }}>
                {formatBudget(totalBudget)}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto -mx-4 px-4">
        <div className="min-w-[700px]">
          <div className="grid grid-cols-12 gap-2 mb-2 px-2 text-xs" style={{ color: colors.textTertiary }}>
            <div className="col-span-4">Objective</div>
            <div className="col-span-3">Deliverables</div>
            <div className="col-span-1">Weight</div>
            <div className="col-span-2">Timeline</div>
            <div className="col-span-1">Budget</div>
            <div className="col-span-1"></div>
          </div>
          
          <div className="space-y-2">
            {safeCSFs.map((csf) => (
              <div key={csf.id} className="grid grid-cols-12 gap-2 p-2 rounded-lg"
                style={{ backgroundColor: colors.highlight }}
              >
                <div className="col-span-4">
                  <textarea
                    value={csf.objective}
                    onChange={(e) => handleUpdateCSF(csf.id, 'objective', e.target.value)}
                    className="w-full text-xs p-1.5 border rounded"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary
                    }}
                    rows={2}
                    placeholder="Objective..."
                  />
                </div>
                <div className="col-span-3">
                  <textarea
                    value={csf.keyDeliverables}
                    onChange={(e) => handleUpdateCSF(csf.id, 'keyDeliverables', e.target.value)}
                    className="w-full text-xs p-1.5 border rounded"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary
                    }}
                    rows={2}
                    placeholder="Deliverables..."
                  />
                </div>
                <div className="col-span-1">
                  <input
                    type="number"
                    value={csf.weight}
                    onChange={(e) => handleUpdateCSF(csf.id, 'weight', Number(e.target.value))}
                    className="w-full text-xs p-1.5 border rounded text-center"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary
                    }}
                    min="0"
                    max="100"
                  />
                </div>
                <div className="col-span-2">
                  <div className="space-y-1">
                    <input
                      type="date"
                      value={csf.startDate || ''}
                      onChange={(e) => handleUpdateCSF(csf.id, 'startDate', e.target.value)}
                      className="w-full text-xs p-1 border rounded"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.textPrimary
                      }}
                    />
                    <input
                      type="date"
                      value={csf.deadline || ''}
                      onChange={(e) => handleUpdateCSF(csf.id, 'deadline', e.target.value)}
                      className="w-full text-xs p-1 border rounded"
                      style={{ 
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.textPrimary
                      }}
                    />
                  </div>
                </div>
                <div className="col-span-1">
                  <input
                    type="number"
                    value={csf.budget}
                    onChange={(e) => handleUpdateCSF(csf.id, 'budget', Number(e.target.value))}
                    className="w-full text-xs p-1.5 border rounded"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary
                    }}
                    min="0"
                  />
                </div>
                <div className="col-span-1 flex items-center justify-center">
                  <button
                    onClick={() => handleDeleteCSF(csf.id)}
                    className="p-1 hover:bg-red-50 rounded"
                    style={{ color: colors.danger }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}

            {/* Add New CSF */}
            <div className="grid grid-cols-12 gap-2 p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}08` }}>
              <div className="col-span-4">
                <textarea
                  value={newCSF.objective || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, objective: e.target.value })}
                  className="w-full text-xs p-1.5 border rounded"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary
                  }}
                  rows={2}
                  placeholder="New objective..."
                />
              </div>
              <div className="col-span-3">
                <textarea
                  value={newCSF.keyDeliverables || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, keyDeliverables: e.target.value })}
                  className="w-full text-xs p-1.5 border rounded"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary
                  }}
                  rows={2}
                  placeholder="Deliverables..."
                />
              </div>
              <div className="col-span-1">
                <input
                  type="number"
                  value={newCSF.weight || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, weight: Number(e.target.value) })}
                  className="w-full text-xs p-1.5 border rounded text-center"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary
                  }}
                  placeholder="%"
                  min="0"
                  max="100"
                />
              </div>
              <div className="col-span-2">
                <div className="space-y-1">
                  <input
                    type="date"
                    value={newCSF.startDate || ''}
                    onChange={(e) => setNewCSF({ ...newCSF, startDate: e.target.value })}
                    className="w-full text-xs p-1 border rounded"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary
                    }}
                  />
                  <input
                    type="date"
                    value={newCSF.deadline || ''}
                    onChange={(e) => setNewCSF({ ...newCSF, deadline: e.target.value })}
                    className="w-full text-xs p-1 border rounded"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary
                    }}
                  />
                </div>
              </div>
              <div className="col-span-1">
                <input
                  type="number"
                  value={newCSF.budget || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, budget: Number(e.target.value) })}
                  className="w-full text-xs p-1.5 border rounded"
                  style={{ 
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary
                  }}
                  placeholder="Budget"
                  min="0"
                />
              </div>
              <div className="col-span-1 flex items-center justify-center">
                <button
                  onClick={handleAddCSF}
                  className="p-1 rounded flex items-center justify-center"
                  style={{ 
                    backgroundColor: colors.primary,
                    color: 'white'
                  }}
                  disabled={!newCSF.objective || !newCSF.keyDeliverables}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between p-2 rounded-lg text-xs"
        style={{ 
          backgroundColor: isWeightValid ? `${colors.success}15` : `${colors.danger}15`
        }}
      >
        <div className="flex items-center" style={{ 
          color: isWeightValid ? colors.success : colors.danger
        }}>
          {isWeightValid ? <CheckCircle size={12} className="mr-1.5" /> : <AlertCircle size={12} className="mr-1.5" />}
          {isWeightValid ? 'Weight valid' : `Weight must total 100% (Current: ${totalWeight}%)`}
        </div>
        <div className="font-medium" style={{ color: colors.textPrimary }}>
          Total Budget: {formatBudget(totalBudget)}
        </div>
      </div>
    </div>
  );
};

interface CharterEditorProps {
  initialData?: CharterVersion;
  userRole: UserRole;
  isCreatingNewVersion?: boolean;
  onSubmit: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
}

const CharterEditor: React.FC<CharterEditorProps> = ({ 
  initialData, 
  userRole, 
  isCreatingNewVersion = false, 
  onSubmit, 
  onCancel 
}) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    projectAim: initialData?.projectAim || '',
    approvalDate: initialData?.approvalDate || '',
    risksAndChallenges: initialData?.risksAndChallenges || '',
    stakeholders: initialData?.stakeholders || [],
    successFactors: initialData?.successFactors || []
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
      <div className="rounded-xl p-4 text-center" style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
      }}>
        <AlertCircle className="w-12 h-12 mx-auto mb-3" style={{ color: colors.danger }} />
        <h3 className="text-sm font-semibold mb-2" style={{ color: colors.textPrimary }}>Access Denied</h3>
        <p className="text-xs mb-4" style={{ color: colors.textSecondary }}>
          Only project leaders can edit charters.
        </p>
        <button
          onClick={onCancel}
          className="px-4 py-1.5 text-xs font-medium rounded-lg"
          style={{ 
            border: `1px solid ${colors.border}`,
            color: colors.textSecondary
          }}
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
      csfs: formData.successFactors.map(csf => ({
        objective: csf.objective,
        targetOutcome: csf.keyDeliverables,
        weight: csf.weight,
        projectedTimeline: `${csf.startDate} to ${csf.deadline}`,
        projectedBudget: csf.budget
      }))
    };
    
    onSubmit(transformedData);
  };

  const totalWeight = formData.successFactors.reduce((sum, csf) => sum + csf.weight, 0);
  
  const isWeightValid = totalWeight === 100;
  const isFormValid = formData.projectAim.trim() !== '' && 
                     formData.stakeholders.length > 0 && 
                     isWeightValid;

  return (
    <div className="rounded-xl p-4" style={{ 
      backgroundColor: colors.surface,
      border: `1px solid ${colors.border}`,
    }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-bold" style={{ color: colors.textPrimary }}>
            {isCreatingNewVersion ? 'New Charter Version' : 
             initialData ? 'Edit Charter' : 'Create Charter'}
          </h2>
          {isCreatingNewVersion && (
            <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
              Creating a new version
            </p>
          )}
        </div>
        <button
          onClick={onCancel}
          className="p-1 hover:bg-gray-100 rounded"
          style={{ color: colors.textTertiary }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-6">
        {[1, 2, 3].map((num) => (
          <div key={num} className="flex items-center">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
              step >= num 
                ? 'bg-indigo-500 text-white' 
                : 'bg-gray-200 text-gray-500'
            }`}>
              {num}
            </div>
            {num < 3 && (
              <div className={`w-8 h-0.5 mx-1 ${step > num ? 'bg-indigo-500' : 'bg-gray-300'}`}></div>
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Charter Metadata */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
              Project Aim *
            </label>
            <textarea
              value={formData.projectAim}
              onChange={(e) => setFormData(prev => ({ ...prev, projectAim: e.target.value }))}
              className="w-full h-32 text-sm p-2 border rounded-lg"
              style={{ 
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.textPrimary
              }}
              placeholder="Describe the project's purpose and objectives..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
              Approval Date
            </label>
            <input
              type="date"
              value={formData.approvalDate}
              onChange={(e) => setFormData(prev => ({ ...prev, approvalDate: e.target.value }))}
              className="w-full text-sm p-2 border rounded-lg"
              style={{ 
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.textPrimary
              }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium" style={{ color: colors.textSecondary }}>
                Stakeholders *
              </label>
              <span className="text-xs" style={{ color: colors.textTertiary }}>
                {formData.stakeholders.length} added
              </span>
            </div>
            
            <div className="space-y-2 mb-3">
              {formData.stakeholders.map((stakeholder) => (
                <div key={stakeholder.id} className="flex items-center justify-between p-2 rounded-lg"
                  style={{ backgroundColor: colors.highlight }}
                >
                  <div>
                    <div className="text-xs font-medium" style={{ color: colors.textPrimary }}>{stakeholder.name}</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>{stakeholder.role} • {stakeholder.organization}</div>
                  </div>
                  <button
                    onClick={() => handleRemoveStakeholder(stakeholder.id)}
                    className="p-1 hover:bg-red-50 rounded"
                    style={{ color: colors.danger }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 p-2 rounded-lg" style={{ backgroundColor: colors.highlight }}>
              <input
                type="text"
                value={newStakeholder.name}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, name: e.target.value }))}
                className="text-xs p-1.5 border rounded"
                style={{ 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary
                }}
                placeholder="Name *"
              />
              <input
                type="text"
                value={newStakeholder.role}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, role: e.target.value }))}
                className="text-xs p-1.5 border rounded"
                style={{ 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary
                }}
                placeholder="Role *"
              />
              <input
                type="email"
                value={newStakeholder.email}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, email: e.target.value }))}
                className="text-xs p-1.5 border rounded"
                style={{ 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary
                }}
                placeholder="Email *"
              />
              <input
                type="text"
                value={newStakeholder.organization}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, organization: e.target.value }))}
                className="text-xs p-1.5 border rounded"
                style={{ 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary
                }}
                placeholder="Organization"
              />
              <button
                onClick={handleAddStakeholder}
                className="col-span-2 text-xs p-1.5 rounded font-medium flex items-center justify-center gap-1"
                style={{ 
                  backgroundColor: colors.primary,
                  color: 'white'
                }}
                disabled={!newStakeholder.name || !newStakeholder.role || !newStakeholder.email}
              >
                <Plus size={12} />
                Add Stakeholder
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium" style={{ color: colors.textSecondary }}>
                Risks & Challenges
              </label>
              <button
                onClick={handleAddRisk}
                className="text-xs flex items-center gap-1"
                style={{ color: colors.primary }}
              >
                <Plus size={12} />
                Add
              </button>
            </div>
            
            <div className="space-y-2">
              {risks.map((risk: string, index: number) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={risk}
                    onChange={(e) => handleUpdateRisk(index, e.target.value)}
                    className="flex-1 text-xs p-1.5 border rounded"
                    style={{ 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary
                    }}
                    placeholder="Describe a risk..."
                  />
                  {risks.length > 1 && (
                    <button
                      onClick={() => handleRemoveRisk(index)}
                      className="p-1 hover:bg-red-50 rounded"
                      style={{ color: colors.danger }}
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: CSFs Editor */}
      {step === 2 && (
        <div>
          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-1.5" style={{ color: colors.textPrimary }}>Critical Success Factors</h3>
            <p className="text-xs" style={{ color: colors.textSecondary }}>
              Define measurable factors for project success
            </p>
          </div>
          
          <CSFTable 
            successFactors={formData.successFactors} 
            readOnly={false}
            onUpdate={handleUpdateCSFs}
          />
        </div>
      )}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
            <h3 className="text-sm font-semibold mb-3" style={{ color: colors.textPrimary }}>Review Summary</h3>
            
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center p-2 rounded" style={{ backgroundColor: colors.surface }}>
                <div className="text-base font-bold" style={{ color: colors.textPrimary }}>{formData.stakeholders.length}</div>
                <div className="text-xs" style={{ color: colors.textTertiary }}>Stakeholders</div>
              </div>
              
              <div className="text-center p-2 rounded" style={{ backgroundColor: colors.surface }}>
                <div className="text-base font-bold" style={{ color: colors.textPrimary }}>{formData.successFactors.length}</div>
                <div className="text-xs" style={{ color: colors.textTertiary }}>CSFs</div>
              </div>
              
              <div className="text-center p-2 rounded" style={{ backgroundColor: colors.surface }}>
                <div className={`text-base font-bold ${isWeightValid ? 'text-green-600' : 'text-red-600'}`}>
                  {totalWeight}%
                </div>
                <div className="text-xs" style={{ color: colors.textTertiary }}>Total Weight</div>
              </div>
            </div>
          </div>
          
          {!isFormValid && (
            <div className="p-2 rounded-lg text-xs flex items-center"
              style={{ 
                backgroundColor: `${colors.danger}15`,
                color: colors.danger
              }}
            >
              <AlertCircle size={12} className="mr-1.5" />
              Complete all required fields and ensure CSF weights total 100%.
            </div>
          )}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6 pt-4 border-t" style={{ borderColor: colors.divider }}>
        <div>
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-1.5 text-xs font-medium rounded-lg"
              style={{ 
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary
              }}
            >
              Previous
            </button>
          )}
        </div>
        
        <div className="flex gap-2">
          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-4 py-1.5 text-xs font-medium rounded-lg"
              style={{ 
                backgroundColor: colors.primary,
                color: 'white'
              }}
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!isFormValid}
              className={`px-4 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1 ${
                isFormValid ? 'opacity-100' : 'opacity-50'
              }`}
              style={{ 
                backgroundColor: colors.success,
                color: 'white'
              }}
            >
              <Save size={12} />
              {isCreatingNewVersion ? 'Create Version' : 
               initialData ? 'Save Changes' : 'Create Charter'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Consolidated Component
const ProjectCharter: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>('MEMBER');
  const [projectName, setProjectName] = useState('Project');

  const [state, setState] = useState<ProjectCharterState>({
    activeVersionId: null,
    versions: [],
    isLoading: false,
    error: null
  });

  const [showEditor, setShowEditor] = useState(false);
  const [editingVersionId, setEditingVersionId] = useState<string | null>(null);
  const [viewingVersionId, setViewingVersionId] = useState<string | null>(null);
  const [isCreatingNewVersion, setIsCreatingNewVersion] = useState(false);

  const loadCharterData = async (projectId: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      const versionsRes = await getProjectCharterVersions(projectId);

      interface BackendVersion {
        id: string;
        versionNumber: number;
        validationStatus: CharterStatus;
        projectAim: string;
        stakeholders: Stakeholder[];
        csfs?: Array<{
          id: string;
          objective: string;
          targetOutcome: string;
          weight: number;
          projectedTimeline?: { start: string; end: string };
          projectedBudget: number;
        }>;
        risksAndChallenges: string;
        approvalDate: string;
        createdBy: string;
        createdAt: string;
      }

      const versions = (versionsRes.data.versions as BackendVersion[]).map((v) => ({
        id: v.id,
        version: `v${v.versionNumber}`,
        versionNumber: v.versionNumber,
        status: v.validationStatus || "DRAFT",
        projectAim: v.projectAim || "",
        stakeholders: v.stakeholders || [],
        successFactors: (v.csfs || []).map((csf) => ({
          id: csf.id,
          objective: csf.objective || "",
          keyDeliverables: csf.targetOutcome || "",
          weight: Number(csf.weight) || 0,
          startDate: csf.projectedTimeline?.start || "",
          deadline: csf.projectedTimeline?.end || "",
          budget: Number(csf.projectedBudget) || 0,
        })),
        risksAndChallenges: v.risksAndChallenges || "",
        approvalDate: v.approvalDate || "",
        createdBy: v.createdBy || "",
        createdAt: v.createdAt,
        versionDate: new Date(v.createdAt).toLocaleDateString(),
        validationFeedback: [],
        updatedAt: v.createdAt,
      }));

      setState({
        activeVersionId: versionsRes.data.activeVersionId,
        versions,
        isLoading: false,
        error: null
      });

    } catch (err) {
      console.error("Failed to load charter", err);
      setState({
        activeVersionId: null,
        versions: [],
        isLoading: false,
        error: "Failed to load charter"
      });
    }
  };

  useEffect(() => {
    if (!projectId) {
      navigate('/projects');
      return;
    }

    const fetchProjectData = async () => {
      try {
        setIsLoading(true);

        const res = await getProjectById(projectId);
        const { data, role } = res.data;

        setProjectName(data.projectTitle || data.Teamname || "Project");

        const normalizedRole = role.toLowerCase();
        if (normalizedRole === "leader") setUserRole("LEADER");
        else if (normalizedRole === "co_leader") setUserRole("CO_LEADER");
        else setUserRole("MEMBER");

        await loadCharterData(projectId);

      } catch (err) {
        console.error("Failed to load project", err);
        navigate("/projects");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [projectId, navigate]);

  const handleBackToDashboard = () => {
    navigate(`/projects/${projectId}`);
  };

  const handleCreateNewVersion = () => {
    const acceptedVersion = state.versions.find(v => v.status === "ACCEPTED");

    if (!acceptedVersion && state.versions.length > 0) {
      alert("You must accept a version before creating a new one.");
      return;
    }

    setEditingVersionId(null);
    setIsCreatingNewVersion(true);
    setShowEditor(true);
    setViewingVersionId(null);
  };

  const handleEditDraft = () => {
    const draftVersion = state.versions.find(v => v.status === 'DRAFT');
    if (draftVersion) {
      setEditingVersionId(draftVersion.id);
      setIsCreatingNewVersion(false);
      setShowEditor(true);
    }
  };

  const handleViewVersion = async (versionId: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      const res = await getCharterVersionById(versionId);
      const v = res.data.version;

      interface BackendVersion {
        id: string;
        versionNumber: number;
        validationStatus: CharterStatus;
        projectAim: string;
        stakeholders: Stakeholder[];
        csfs?: Array<{
          id: string;
          objective: string;
          targetOutcome: string;
          weight: number;
          projectedTimeline?: { start: string; end: string };
          projectedBudget: number;
        }>;
        risksAndChallenges: string;
        approvalDate: string;
        createdBy: string;
        createdAt: string;
        updatedAt: string;
      }

      const backendVersion = v as BackendVersion;

      const formatted: CharterVersion = {
        id: backendVersion.id,
        version: `v${backendVersion.versionNumber}`,
        versionNumber: backendVersion.versionNumber,
        status: backendVersion.validationStatus,
        projectAim: backendVersion.projectAim || "",
        stakeholders: backendVersion.stakeholders || [],
        successFactors: (backendVersion.csfs || []).map((csf) => ({
          id: csf.id,
          objective: csf.objective || "",
          keyDeliverables: csf.targetOutcome || "",
          weight: Number(csf.weight) || 0,
          startDate: csf.projectedTimeline?.start || "",
          deadline: csf.projectedTimeline?.end || "",
          budget: Number(csf.projectedBudget) || 0,
        })),
        risksAndChallenges: backendVersion.risksAndChallenges || "",
        approvalDate: backendVersion.approvalDate || "",
        createdBy: backendVersion.createdBy || "",
        createdAt: backendVersion.createdAt,
        updatedAt: backendVersion.updatedAt || backendVersion.createdAt,
        versionDate: new Date(backendVersion.createdAt).toLocaleDateString(),
        validationFeedback: [],
      };

      setState((prev): ProjectCharterState => ({
        ...prev,
        versions: prev.versions.map(ver =>
          ver.id === versionId ? formatted : ver
        ),
        isLoading: false,
      }));

      setViewingVersionId(versionId);
      setShowEditor(false);

    } catch (err) {
      console.error("Failed to fetch version", err);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleEditVersion = (versionId: string) => {
    const version = state.versions.find(v => v.id === versionId);
    if (version?.status === 'DRAFT') {
      setEditingVersionId(versionId);
      setIsCreatingNewVersion(false);
      setShowEditor(true);
    }
  };

  const handleMakeActive = (versionId: string) => {
    const version = state.versions.find(v => v.id === versionId);
    if (version?.status === 'ACCEPTED') {
      setState(prev => ({ ...prev, activeVersionId: versionId }));
      setViewingVersionId(null);
    }
  };

  const handleDeleteVersion = (versionId: string) => {
    const version = state.versions.find(v => v.id === versionId);
    if (version?.status === 'DRAFT') {
      setState(prev => ({
        ...prev,
        versions: prev.versions.filter(v => v.id !== versionId)
      }));
    }
  };

  const handleSubmitCharter = async (data: Partial<CharterVersion>) => {
    if (!projectId) return;

    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      // CASE 1: Editing an existing DRAFT
      if (editingVersionId && !isCreatingNewVersion) {
        await updatecharterVersion(editingVersionId, data);
      }
      // CASE 2: First EVER charter (no versions exist)
      else if (!state.activeVersionId) {
        await createProjectCharter(projectId, data);
      }
      // CASE 3: Creating NEW version from ACCEPTED version
      else if (isCreatingNewVersion) {
        const acceptedVersion = state.versions.find(v => v.status === "ACCEPTED");

        if (!acceptedVersion) {
          throw new Error("Cannot create new version: No ACCEPTED version exists.");
        }

        const res = await createNewCharterVersion(acceptedVersion.id);
        const newVersionId = res.data.versionId;

        await updatecharterVersion(newVersionId, data);
      }

      await loadCharterData(projectId);
      setShowEditor(false);
      setEditingVersionId(null);
      setIsCreatingNewVersion(false);

    } catch (err) {
      console.error("Charter submission failed", err);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: "Failed to submit charter"
      }));
    }
  };

  const handleCancelEdit = () => {
    setShowEditor(false);
    setEditingVersionId(null);
    setIsCreatingNewVersion(false);
  };

  const activeVersion = state.versions.find(v => v.id === state.activeVersionId);
  const viewingVersion = viewingVersionId ? state.versions.find(v => v.id === viewingVersionId) : null;
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  const displayVersion = viewingVersion || activeVersion;
  const safeDisplayVersion = displayVersion ? {
    ...displayVersion,
    successFactors: displayVersion.successFactors || [],
    stakeholders: displayVersion.stakeholders || [],
    validationFeedback: displayVersion.validationFeedback || [],
    risksAndChallenges: displayVersion.risksAndChallenges || '',
    projectAim: displayVersion.projectAim || '',
    approvalDate: displayVersion.approvalDate || '',
    version: displayVersion.version || 'v1',
    versionNumber: displayVersion.versionNumber || 1,
    status: displayVersion.status || 'DRAFT',
    createdBy: displayVersion.createdBy || '',
    createdAt: displayVersion.createdAt || new Date().toISOString(),
    id: displayVersion.id,
    updatedAt: displayVersion.updatedAt || new Date().toISOString(),
  } : null;

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
        <div className="flex items-center justify-center p-8">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-t-orange-500 rounded-full animate-spin"
              style={{ borderColor: `${colors.tertiary} transparent transparent transparent` }}
            ></div>
            <p className="mt-4 text-sm" style={{ color: colors.textTertiary }}>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Check if user has permission to access charter
  if (userRole === 'MEMBER') {
    return (
      <div className="min-h-screen p-4" style={{ backgroundColor: colors.background }}>
        <div className="max-w-7xl mx-auto">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-sm mb-4"
            style={{ color: colors.textTertiary }}
          >
            <ArrowLeft size={14} className="mr-1.5" />
            Back
          </button>
          
          <div className="rounded-xl p-4 text-center" style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}>
            <FileText className="w-12 h-12 mx-auto mb-3" style={{ color: colors.tertiary }} />
            <h2 className="text-sm font-bold mb-2" style={{ color: colors.textPrimary }}>Access Denied</h2>
            <p className="text-xs mb-4" style={{ color: colors.textSecondary }}>
              Only project leaders can access the project charter.
            </p>
            <button
              onClick={handleBackToDashboard}
              className="px-4 py-1.5 text-xs font-medium rounded-lg"
              style={{ 
                backgroundColor: colors.primary,
                color: 'white'
              }}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 1. FIRST check if we're in editor mode
  if (showEditor) {
    return (
      <div className="min-h-screen p-4" style={{ backgroundColor: colors.background }}>
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleCancelEdit}
            className="flex items-center text-sm mb-4"
            style={{ color: colors.textTertiary }}
          >
            <ArrowLeft size={14} className="mr-1.5" />
            Back to Charter
          </button>
          <CharterEditor
            initialData={editingVersionId ? state.versions.find(v => v.id === editingVersionId) : undefined}
            userRole={userRole}
            isCreatingNewVersion={isCreatingNewVersion}
            onSubmit={handleSubmitCharter}
            onCancel={handleCancelEdit}
          />
        </div>
      </div>
    );
  }

  // 2. THEN check if no charter exists (empty state)
  if (!safeDisplayVersion) {
    return (
      <div className="min-h-screen p-4" style={{ backgroundColor: colors.background }}>
        <div className="max-w-7xl mx-auto">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-sm mb-4"
            style={{ color: colors.textTertiary }}
          >
            <ArrowLeft size={14} className="mr-1.5" />
            Back
          </button>
          
          <div className="rounded-xl p-4 text-center" style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}>
            <FileText className="w-12 h-12 mx-auto mb-3" style={{ color: colors.tertiary }} />
            <h2 className="text-sm font-bold mb-2" style={{ color: colors.textPrimary }}>No Charter Found</h2>
            <p className="text-xs mb-4" style={{ color: colors.textSecondary }}>
              This project doesn't have a charter yet.
            </p>
            {isLeader && (
              <button
                onClick={handleCreateNewVersion}
                className="px-4 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1 mx-auto"
                style={{ 
                  backgroundColor: colors.primary,
                  color: 'white'
                }}
              >
                <Plus size={12} />
                Create Project Charter
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Finally, render the normal charter view
  return (
    <div className="min-h-screen p-4" style={{ backgroundColor: colors.background }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <button
              onClick={handleBackToDashboard}
              className="flex items-center text-sm mb-2"
              style={{ color: colors.textTertiary }}
            >
              <ArrowLeft size={14} className="mr-1.5" />
              Back
            </button>
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}15` }}>
                <FileText size={18} style={{ color: colors.primary }} />
              </div>
              <div>
                <h1 className="text-lg font-bold" style={{ color: colors.textPrimary }}>Project Charter</h1>
                <p className="text-xs" style={{ color: colors.textTertiary }}>
                  {projectName} • {viewingVersion ? `Viewing: ${safeDisplayVersion.version}` : 'Active'}
                </p>
              </div>
            </div>
          </div>

          {isLeader && !viewingVersion && (
            <div className="flex flex-wrap gap-2">
              {safeDisplayVersion?.status === 'DRAFT' && (
                <button
                  onClick={handleEditDraft}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1"
                  style={{ 
                    backgroundColor: colors.primary,
                    color: 'white'
                  }}
                >
                  <Edit size={12} />
                  Edit Draft
                </button>
              )}
              <button
                onClick={handleCreateNewVersion}
                className="px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1"
                style={{ 
                  backgroundColor: colors.secondary,
                  color: 'white'
                }}
              >
                <Plus size={12} />
                New Version
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column - Charter Content */}
          <div className="lg:col-span-2 space-y-4">
            <>
              {/* Charter Header */}
              <CharterHeader
                charter={safeDisplayVersion}
                userRole={userRole}
                onCreateNewVersion={handleCreateNewVersion}
                onEditDraft={handleEditDraft}
              />

              {/* Charter Content */}
              <CharterContent 
                charter={safeDisplayVersion} 
                readOnly={!isLeader || safeDisplayVersion.status !== 'DRAFT'} 
              />

              {/* Validation Feedback */}
              {safeDisplayVersion.validationFeedback && safeDisplayVersion.validationFeedback.length > 0 && (
                <ValidationPanel 
                  validation={{
                    id: '1',
                    charterVersionId: safeDisplayVersion.id,
                    issues: safeDisplayVersion.validationFeedback,
                    smartScore: 65,
                    recommendations: ['Increase specificity in objectives', 'Balance CSF weights more evenly'],
                    validatedAt: new Date().toISOString(),
                    validatedBy: 'System Validator'
                  }} 
                />
              )}
            </>
          </div>

          {/* Right Column - Version History & Stats */}
          <div className="space-y-4">
            {/* Quick Stats */}
            <div className="rounded-xl p-4" style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"
                style={{ color: colors.textPrimary }}
              >
                <BarChart size={14} style={{ color: colors.primary }} />
                Charter Stats
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Total Versions', value: state.versions.length, color: colors.primary },
                  { label: 'Active Version', value: safeDisplayVersion.version, color: colors.success },
                  { label: 'CSFs', value: safeDisplayVersion.successFactors.length, color: colors.secondary },
                  { label: 'Stakeholders', value: safeDisplayVersion.stakeholders.length, color: colors.warning }
                ].map((stat, index) => (
                  <div key={index} className="text-center p-2 rounded"
                    style={{ backgroundColor: colors.highlight }}
                  >
                    <div className="text-xs mb-0.5" style={{ color: colors.textTertiary }}>{stat.label}</div>
                    <div className="text-sm font-semibold" style={{ color: stat.color }}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Version History */}
            <div className="rounded-xl p-4" style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold flex items-center gap-1.5"
                  style={{ color: colors.textPrimary }}
                >
                  <History size={14} style={{ color: colors.secondary }} />
                  Version History
                </h3>
                <span className="text-xs" style={{ color: colors.textTertiary }}>
                  {state.versions.length}
                </span>
              </div>
              
              <VersionList
                versions={state.versions.map(v => ({
                  ...v,
                  successFactors: v.successFactors || [],
                  stakeholders: v.stakeholders || [],
                  validationFeedback: v.validationFeedback || []
                }))}
                activeVersionId={state.activeVersionId}
                userRole={userRole}
                onViewVersion={handleViewVersion}
                onEditVersion={handleEditVersion}
                onMakeActive={handleMakeActive}
                onDeleteVersion={handleDeleteVersion}
              />
            </div>

            {/* Help Card */}
            <div className="rounded-xl p-4" style={{ 
              backgroundColor: `${colors.primary}08`,
              border: `1px solid ${colors.border}`,
            }}>
              <h4 className="text-xs font-semibold mb-2 flex items-center gap-1.5"
                style={{ color: colors.textPrimary }}
              >
                <Shield size={12} style={{ color: colors.primary }} />
                Guidelines
              </h4>
              <ul className="space-y-1.5 text-xs" style={{ color: colors.textSecondary }}>
                <li className="flex items-start">
                  <div className="w-1.5 h-1.5 rounded-full mt-1 mr-2" style={{ backgroundColor: colors.primary }}></div>
                  Only ACCEPTED versions can be active
                </li>
                <li className="flex items-start">
                  <div className="w-1.5 h-1.5 rounded-full mt-1 mr-2" style={{ backgroundColor: colors.primary }}></div>
                  CSF weights must total 100%
                </li>
                <li className="flex items-start">
                  <div className="w-1.5 h-1.5 rounded-full mt-1 mr-2" style={{ backgroundColor: colors.primary }}></div>
                  DRAFT versions can be edited/deleted
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCharter;