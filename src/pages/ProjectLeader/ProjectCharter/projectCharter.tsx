// @/pages/ProjectLeader/ProjectCharter/projectCharter.tsx
import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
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
  Eye,
  Calendar,
  Clock,
  Users,
  DollarSign,
  GitBranch,
  ChevronRight,
  Award,
  TrendingUp,
  Copy,
  RotateCcw,
  PenLine
} from 'lucide-react';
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
export type CharterStatus = 'DRAFT' | 'SUBMITTED' | 'NEEDS_REVISION' | 'REJECTED' | 'ACCEPTED' | 'ARCHIVED';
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
  keyDeliverables: string;  // Maps to targetOutcome in backend
  weight: number;
  trl: number;  // Maps to projectedTRL in backend
  startDate: string;
  deadline: string;  // Maps to endDate in backend
  budget: number;  // Maps to projectedBudget in backend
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
  projectstart?: string;  // Maps to startDate in backend
  projectend?: string;    // Maps to endDate in backend
}

export interface ProjectCharterState {
  activeVersionId: string | null;
  versions: CharterVersion[];
  isLoading: boolean;
  error: string | null;
}

// Enhanced Color Palette - Earthy & Sophisticated
const colors = {
  primary: {
    DEFAULT: "#2C3E4F",
    light: "#3E5A6F",
    dark: "#1E2C38",
    soft: "#E8EEF2"
  },
  secondary: {
    DEFAULT: "#8B6B4D",
    light: "#A88B6F",
    dark: "#6F4F37",
    soft: "#F5EFE9"
  },
  accent: {
    DEFAULT: "#C17B4B",
    light: "#D49C72",
    dark: "#9E5F34",
    soft: "#FCF4EC"
  },
  success: {
    DEFAULT: "#2E5C4E",
    light: "#3E7A68",
    soft: "#E8F3EF"
  },
  warning: {
    DEFAULT: "#C17B4B",
    light: "#D49C72",
    soft: "#FEF3E9"
  },
  danger: {
    DEFAULT: "#B4433C",
    light: "#C96A64",
    soft: "#FDEFEE"
  },
  neutral: {
    50: "#FAF9F7",
    100: "#F2F0ED",
    200: "#E5E1DB",
    300: "#D1CBC2",
    400: "#B1A99D",
    500: "#92897B",
    600: "#736B5F",
    700: "#5A5349",
    800: "#423D35",
    900: "#2B2822"
  },
  background: "#F9F7F4",
  surface: "#FFFFFF",
  border: "rgba(44, 62, 79, 0.08)",
  divider: "rgba(44, 62, 79, 0.05)",
};

// ==================== Enhanced Components ====================

// Modern Badge Component
const StatusBadge: React.FC<{ status: CharterStatus; isActive?: boolean }> = ({ status, isActive }) => {
  const getStatusConfig = (status: CharterStatus) => {
    switch (status) {
      case 'ACCEPTED':
        return { color: colors.success.DEFAULT, bg: colors.success.soft, icon: CheckCircle, label: 'Accepted' };
      case 'DRAFT':
        return { color: colors.neutral[600], bg: colors.neutral[100], icon: Edit, label: 'Draft' };
      case 'NEEDS_REVISION':
        return { color: colors.warning.DEFAULT, bg: colors.warning.soft, icon: RotateCcw, label: 'Needs Revision' };
      case 'REJECTED':
        return { color: colors.danger.DEFAULT, bg: colors.danger.soft, icon: X, label: 'Rejected' };
      case 'SUBMITTED':
        return { color: colors.accent.DEFAULT, bg: colors.accent.soft, icon: Check, label: 'Submitted' };
      case 'ARCHIVED':
        return { color: colors.neutral[400], bg: colors.neutral[100], icon: History, label: 'Archived' };
      default:
        return { color: colors.neutral[400], bg: colors.neutral[100], icon: FileText, label: status };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: config.bg, color: config.color }}
    >
      <Icon size={12} />
      <span>{config.label}</span>
      {isActive && (
        <>
          <span className="mx-1">•</span>
          <Check size={10} />
        </>
      )}
    </div>
  );
};

// Modern Stat Card
const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number }> = ({ icon, label, value }) => (
  <div className="bg-white rounded-xl p-4 border transition-all hover:shadow-md"
    style={{ borderColor: colors.divider }}
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium mb-1" style={{ color: colors.neutral[500] }}>{label}</p>
        <p className="text-2xl font-light" style={{ color: colors.primary.DEFAULT }}>{value}</p>
      </div>
      <div className="p-2 rounded-lg" style={{ backgroundColor: colors.neutral[100] }}>
        <div style={{ color: colors.secondary.DEFAULT }}>{icon}</div>
      </div>
    </div>
  </div>
);

// Modern Timeline Component
const TimelineSection: React.FC<{ projectstart?: string; projectend?: string }> = ({ projectstart, projectend }) => {
  if (!projectstart && !projectend) return null;

  const formatDate = (date?: string) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDuration = () => {
    if (!projectstart || !projectend) return null;
    const start = new Date(projectstart).getTime();
    const end = new Date(projectend).getTime();
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days;
  };

  const duration = getDuration();

  return (
    <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
      <h3 className="text-sm font-medium mb-4 flex items-center gap-2" style={{ color: colors.neutral[700] }}>
        <Calendar size={16} style={{ color: colors.primary.DEFAULT }} />
        Project Timeline
      </h3>
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-medium mb-1" style={{ color: colors.neutral[500] }}>Start</p>
              <p className="text-base font-light" style={{ color: colors.neutral[800] }}>{formatDate(projectstart)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium mb-1" style={{ color: colors.neutral[500] }}>End</p>
              <p className="text-base font-light" style={{ color: colors.neutral[800] }}>{formatDate(projectend)}</p>
            </div>
          </div>
          {duration && (
            <div className="mt-3 pt-3 border-t" style={{ borderColor: colors.divider }}>
              <div className="flex items-center gap-2">
                <Clock size={14} style={{ color: colors.accent.DEFAULT }} />
                <span className="text-sm" style={{ color: colors.neutral[600] }}>
                  Duration: <span className="font-medium" style={{ color: colors.neutral[800] }}>{duration} days</span>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Modern Stakeholder Card
const StakeholderCard: React.FC<{ stakeholder: Stakeholder }> = ({ stakeholder }) => (
  <div className="flex items-center gap-3 p-3 rounded-lg bg-white border" 
    style={{ borderColor: colors.divider }}
  >
    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
      style={{ backgroundColor: colors.secondary.soft, color: colors.secondary.DEFAULT }}
    >
      {stakeholder.name.charAt(0).toUpperCase()}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium truncate" style={{ color: colors.neutral[800] }}>{stakeholder.name}</p>
      <p className="text-xs truncate" style={{ color: colors.neutral[500] }}>{stakeholder.role}</p>
      <p className="text-xs truncate" style={{ color: colors.neutral[400] }}>{stakeholder.organization}</p>
    </div>
  </div>
);

// Modern CSF Item
const CSFItem: React.FC<{ csf: CriticalSuccessFactor; index: number }> = ({ csf, index }) => {
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  };

  const formatDate = (date: string) => {
    if (!date) return 'TBD';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="group relative p-4 rounded-xl border bg-white hover:shadow-md transition-all"
      style={{ borderColor: colors.divider }}
    >
      <div className="flex items-start gap-4">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium shrink-0"
          style={{ backgroundColor: colors.primary.soft, color: colors.primary.DEFAULT }}
        >
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-base font-medium mb-1" style={{ color: colors.neutral[800] }}>{csf.objective}</h4>
          <p className="text-sm mb-3" style={{ color: colors.neutral[600] }}>{csf.keyDeliverables}</p>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1" style={{ color: colors.neutral[500] }}>
              <Calendar size={12} />
              {formatDate(csf.startDate)} - {formatDate(csf.deadline)}
            </span>
            <span className="flex items-center gap-1" style={{ color: colors.neutral[500] }}>
              <DollarSign size={12} />
              {formatBudget(csf.budget)}
            </span>
            <span className="flex items-center gap-1" style={{ color: colors.neutral[500] }}>
              <TrendingUp size={12} />
              TRL: {csf.trl}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-lg font-light" style={{ color: colors.primary.DEFAULT }}>{csf.weight}%</div>
          <div className="w-16 h-1 mt-1 rounded-full overflow-hidden bg-gray-100">
            <div className="h-full rounded-full" style={{ width: `${csf.weight}%`, backgroundColor: colors.accent.DEFAULT }} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== Main Components ====================

const ValidationPanel: React.FC<{ validation: any | null }> = ({ validation }) => {
  if (!validation) return null;

  return (
    <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
      <div className="flex items-start gap-4">
        <div className="p-2 rounded-lg" style={{ backgroundColor: colors.success.soft }}>
          <CheckCircle size={20} style={{ color: colors.success.DEFAULT }} />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-medium mb-1" style={{ color: colors.neutral[800] }}>
            Validation Passed
          </h3>
          <p className="text-xs" style={{ color: colors.neutral[500] }}>
            Validated on {new Date(validation.validatedAt).toLocaleDateString()}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs mb-1" style={{ color: colors.neutral[500] }}>SMART Score</p>
          <p className="text-2xl font-light" style={{ color: colors.success.DEFAULT }}>{validation.smartScore}</p>
        </div>
      </div>
    </div>
  );
};

const VersionList: React.FC<{
  versions: CharterVersion[];
  activeVersionId: string | null;
  userRole: UserRole;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}> = ({ versions, activeVersionId, userRole, onViewVersion, onEditVersion, onAcceptVersion, onMakeActive, onDeleteVersion }) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';
  const sortedVersions = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);

  return (
    <div className="space-y-2">
      {sortedVersions.map((version) => {
        const isActive = version.id === activeVersionId;
        
        return (
          <div 
            key={version.id} 
            className="group relative p-4 rounded-xl border bg-white hover:shadow-md transition-all"
            style={{ 
              borderColor: isActive ? colors.primary.DEFAULT : colors.divider,
              boxShadow: isActive ? `0 0 0 2px ${colors.primary.soft}` : 'none'
            }}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium" style={{ color: colors.neutral[800] }}>
                  Version {version.versionNumber}
                </span>
                <StatusBadge status={version.status} isActive={isActive} />
              </div>
              <span className="text-xs" style={{ color: colors.neutral[400] }}>
                {new Date(version.createdAt).toLocaleDateString()}
              </span>
            </div>
            
            <p className="text-sm line-clamp-2 mb-3" style={{ color: colors.neutral[600] }}>
              {version.projectAim}
            </p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs" style={{ color: colors.neutral[400] }}>
                <span className="flex items-center gap-1">
                  <GitBranch size={12} />
                  {version.successFactors.length} CSFs
                </span>
                <span className="flex items-center gap-1">
                  <Users size={12} />
                  {version.stakeholders.length}
                </span>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onViewVersion(version.id)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  style={{ color: colors.neutral[500] }}
                  title="View Version"
                >
                  <Eye size={14} />
                </button>
                
                {isLeader && version.status === 'DRAFT' && (
                  <>
                    <button
                      onClick={() => onAcceptVersion(version.id)}
                      className="p-1.5 rounded-lg hover:bg-green-50 transition-colors"
                      style={{ color: colors.success.DEFAULT }}
                      title="Accept Version"
                    >
                      <CheckCircle size={14} />
                    </button>
                    <button
                      onClick={() => onEditVersion(version.id)}
                      className="p-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                      style={{ color: colors.primary.DEFAULT }}
                      title="Edit Version"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => onDeleteVersion(version.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      style={{ color: colors.danger.DEFAULT }}
                      title="Delete Version"
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
                
                {isLeader && version.status === 'ACCEPTED' && !isActive && (
                  <button
                    onClick={() => onMakeActive(version.id)}
                    className="p-1.5 rounded-lg hover:bg-green-50 transition-colors"
                    style={{ color: colors.success.DEFAULT }}
                    title="Make Active"
                  >
                    <Check size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const CharterHeader: React.FC<{
  charter: CharterVersion;
  userRole: UserRole;
  onCreateNewVersion: () => void;
  onEditDraft: () => void;
}> = ({ charter, userRole, onCreateNewVersion, onEditDraft }) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';
  
  return (
    <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.divider }}>
      {/* Hero Section */}
      <div className="relative px-6 py-8" style={{ background: `linear-gradient(135deg, ${colors.primary.soft} 0%, ${colors.surface} 100%)` }}>
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5">
          <Award size={256} style={{ color: colors.primary.DEFAULT }} />
        </div>
        
        <div className="relative">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-white shadow-sm">
                  <FileText size={24} style={{ color: colors.primary.DEFAULT }} />
                </div>
                <div>
                  <h1 className="text-2xl font-light tracking-tight" style={{ color: colors.neutral[800] }}>
                    Project Charter
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge status={charter.status} isActive={charter.isActive} />
                    <span className="text-xs" style={{ color: colors.neutral[400] }}>
                      Last updated {new Date(charter.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {isLeader && (
              <div className="flex gap-2">
                {(charter.status === 'DRAFT' || charter.status === 'NEEDS_REVISION') ? (
                  <button
                    onClick={onEditDraft}
                    className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md"
                    style={{ 
                      backgroundColor: colors.primary.DEFAULT,
                      color: 'white'
                    }}
                  >
                    <PenLine size={16} />
                    Edit Charter
                  </button>
                ) : (
                  <button
                    onClick={onCreateNewVersion}
                    className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md"
                    style={{ 
                      backgroundColor: colors.secondary.DEFAULT,
                      color: 'white'
                    }}
                  >
                    <Copy size={16} />
                    New Version
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Project Aim - Featured */}
          <div className="mt-6 p-5 rounded-xl bg-white/60 backdrop-blur-sm border" style={{ borderColor: colors.border }}>
            <p className="text-lg font-light leading-relaxed" style={{ color: colors.neutral[700] }}>
              {charter.projectAim}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const CharterContent: React.FC<{ charter: CharterVersion }> = ({ charter }) => {
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  };

  const totalWeight = charter.successFactors.reduce((sum, csf) => sum + csf.weight, 0);
  const totalBudget = charter.successFactors.reduce((sum, csf) => sum + csf.budget, 0);

  const risksArray = charter.risksAndChallenges
    ? charter.risksAndChallenges.split('\n').filter(r => r.trim() !== '')
    : [];

  return (
    <div className="space-y-6">
      {/* Timeline Section */}
      {(charter.projectstart || charter.projectend) && (
        <TimelineSection projectstart={charter.projectstart} projectend={charter.projectend} />
      )}

      {/* Stakeholders & Risks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stakeholders */}
        <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
          <h3 className="text-sm font-medium mb-4 flex items-center gap-2" style={{ color: colors.neutral[700] }}>
            <Users size={16} style={{ color: colors.secondary.DEFAULT }} />
            Key Stakeholders
            <span className="ml-auto text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.neutral[100] }}>
              {charter.stakeholders.length}
            </span>
          </h3>
          <div className="space-y-2">
            {charter.stakeholders.slice(0, 4).map(stakeholder => (
              <StakeholderCard key={stakeholder.id} stakeholder={stakeholder} />
            ))}
            {charter.stakeholders.length > 4 && (
              <p className="text-xs text-center mt-2" style={{ color: colors.neutral[400] }}>
                +{charter.stakeholders.length - 4} more stakeholders
              </p>
            )}
          </div>
        </div>

        {/* Risks */}
        {risksArray.length > 0 && (
          <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
            <h3 className="text-sm font-medium mb-4 flex items-center gap-2" style={{ color: colors.neutral[700] }}>
              <AlertCircle size={16} style={{ color: colors.warning.DEFAULT }} />
              Risks & Challenges
            </h3>
            <div className="space-y-2">
              {risksArray.slice(0, 4).map((risk, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg" style={{ backgroundColor: colors.neutral[50] }}>
                  <div className="w-1.5 h-1.5 rounded-full mt-2" style={{ backgroundColor: colors.warning.DEFAULT }} />
                  <p className="text-sm flex-1" style={{ color: colors.neutral[600] }}>{risk}</p>
                </div>
              ))}
              {risksArray.length > 4 && (
                <p className="text-xs text-center mt-2" style={{ color: colors.neutral[400] }}>
                  +{risksArray.length - 4} more risks
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* CSFs Section */}
      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.divider }}>
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
          <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.neutral[700] }}>
            <GitBranch size={16} style={{ color: colors.primary.DEFAULT }} />
            Critical Success Factors
          </h3>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs block" style={{ color: colors.neutral[500] }}>Total Weight</span>
              <span className={`text-lg font-light ${totalWeight === 100 ? 'text-green-600' : 'text-red-600'}`}>
                {totalWeight}%
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs block" style={{ color: colors.neutral[500] }}>Total Budget</span>
              <span className="text-lg font-light" style={{ color: colors.neutral[800] }}>
                {formatBudget(totalBudget)}
              </span>
            </div>
          </div>
        </div>
        
        <div className="p-5 space-y-3">
          {charter.successFactors.map((csf, index) => (
            <CSFItem key={csf.id} csf={csf} index={index} />
          ))}
        </div>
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
                style={{ 
                  borderColor: colors.border,
                }}
                placeholder="Objective"
              />
              <textarea
                value={csf.keyDeliverables}
                onChange={(e) => handleUpdateCSF(csf.id, 'keyDeliverables', e.target.value)}
                className="w-full text-sm p-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{ 
                  borderColor: colors.border,
                }}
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
          projectedTRL: number;
          startDate: string;
          endDate: string;
          projectedBudget: number;
        }>;
        risksAndChallenges: string;
        approvalDate: string;
        createdBy: string;
        createdAt: string;
        updatedAt: string;
        projectstart?: string;
        projectend?: string;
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
          trl: Number(csf.projectedTRL) || 1,
          startDate: csf.startDate || "",
          deadline: csf.endDate || "",
          budget: Number(csf.projectedBudget) || 0,
        })),
        risksAndChallenges: v.risksAndChallenges || "",
        approvalDate: v.approvalDate || "",
        createdBy: v.createdBy || "",
        createdAt: v.createdAt,
        updatedAt: v.updatedAt || v.createdAt,
        versionDate: new Date(v.createdAt).toLocaleDateString(),
        validationFeedback: [],
        projectstart: v.projectstart,
        projectend: v.projectend,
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
          projectedTRL: number;
          startDate: string;
          endDate: string;
          projectedBudget: number;
        }>;
        risksAndChallenges: string;
        approvalDate: string;
        createdBy: string;
        createdAt: string;
        updatedAt: string;
        projectstart?: string;
        projectend?: string;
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
          trl: Number(csf.projectedTRL) || 1,
          startDate: csf.startDate || "",
          deadline: csf.endDate || "",
          budget: Number(csf.projectedBudget) || 0,
        })),
        risksAndChallenges: backendVersion.risksAndChallenges || "",
        approvalDate: backendVersion.approvalDate || "",
        createdBy: backendVersion.createdBy || "",
        createdAt: backendVersion.createdAt,
        updatedAt: backendVersion.updatedAt || backendVersion.createdAt,
        versionDate: new Date(backendVersion.createdAt).toLocaleDateString(),
        validationFeedback: [],
        projectstart: backendVersion.projectstart,
        projectend: backendVersion.projectend,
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

  const handleAcceptVersion = async (versionId: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      await acceptCharterVersion(versionId);
      
      // Refresh data after accepting
      await loadCharterData(projectId!);
      setViewingVersionId(null);
      
    } catch (err) {
      console.error("Failed to accept version", err);
      alert("Failed to accept charter version");
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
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

      if (editingVersionId && !isCreatingNewVersion) {
        await updatecharterVersion(editingVersionId, data);
      }
      else if (!state.activeVersionId) {
        await createProjectCharter(projectId, data);
      }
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
    projectstart: displayVersion.projectstart,
    projectend: displayVersion.projectend,
    isActive: displayVersion.id === state.activeVersionId,
  } : null;

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="relative">
              <div className="w-16 h-16 border-3 rounded-full animate-spin"
                style={{ 
                  borderColor: `${colors.primary.DEFAULT}20`,
                  borderTopColor: colors.primary.DEFAULT
                }}
              />
            </div>
            <p className="mt-4 text-sm" style={{ color: colors.neutral[500] }}>Loading charter...</p>
          </div>
        </div>
      </div>
    );
  }

  if (userRole === 'MEMBER') {
    return (
      <div className="min-h-screen p-8" style={{ backgroundColor: colors.background }}>
        <div className="max-w-md mx-auto mt-16">
          <div className="bg-white rounded-2xl border p-8 text-center" style={{ borderColor: colors.divider }}>
            <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ backgroundColor: colors.danger.soft }}
            >
              <Shield size={32} style={{ color: colors.danger.DEFAULT }} />
            </div>
            <h2 className="text-xl font-light mb-2" style={{ color: colors.neutral[800] }}>Access Restricted</h2>
            <p className="text-sm mb-6" style={{ color: colors.neutral[500] }}>
              Only project leaders and co-leaders can view the project charter.
            </p>
            <button
              onClick={handleBackToDashboard}
              className="px-6 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md"
              style={{ 
                backgroundColor: colors.primary.DEFAULT,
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

  if (showEditor) {
    return (
      <div className="min-h-screen p-8" style={{ backgroundColor: colors.background }}>
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleCancelEdit}
            className="flex items-center text-sm mb-6 transition-colors hover:opacity-80"
            style={{ color: colors.neutral[500] }}
          >
            <ArrowLeft size={16} className="mr-2" />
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

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6 text-sm">
          <button
            onClick={handleBackToDashboard}
            className="transition-colors hover:opacity-80"
            style={{ color: colors.neutral[500] }}
          >
            Projects
          </button>
          <ChevronRight size={14} style={{ color: colors.neutral[400] }} />
          <span style={{ color: colors.neutral[700] }}>{projectName}</span>
          <ChevronRight size={14} style={{ color: colors.neutral[400] }} />
          <span style={{ color: colors.neutral[900] }}>Charter</span>
        </div>

        {!safeDisplayVersion ? (
          <div className="max-w-2xl mx-auto mt-12">
            <div className="bg-white rounded-2xl border p-12 text-center" style={{ borderColor: colors.divider }}>
              <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
                style={{ backgroundColor: colors.primary.soft }}
              >
                <FileText size={40} style={{ color: colors.primary.DEFAULT }} />
              </div>
              <h2 className="text-2xl font-light mb-3" style={{ color: colors.neutral[800] }}>
                No Charter Found
              </h2>
              <p className="text-base mb-8" style={{ color: colors.neutral[500] }}>
                This project doesn't have a charter yet. Create one to define objectives and success factors.
              </p>
              {isLeader && (
                <button
                  onClick={handleCreateNewVersion}
                  className="px-8 py-3 rounded-lg text-base font-medium flex items-center gap-2 mx-auto transition-all hover:shadow-lg"
                  style={{ 
                    backgroundColor: colors.primary.DEFAULT,
                    color: 'white'
                  }}
                >
                  <Plus size={20} />
                  Create Project Charter
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <CharterHeader
                charter={safeDisplayVersion}
                userRole={userRole}
                onCreateNewVersion={handleCreateNewVersion}
                onEditDraft={handleEditDraft}
              />
              <CharterContent 
                charter={safeDisplayVersion} 
              />
              {safeDisplayVersion.validationFeedback && safeDisplayVersion.validationFeedback.length > 0 && (
                <ValidationPanel 
                  validation={{
                    id: '1',
                    charterVersionId: safeDisplayVersion.id,
                    issues: safeDisplayVersion.validationFeedback,
                    smartScore: 65,
                    recommendations: [],
                    validatedAt: new Date().toISOString(),
                    validatedBy: 'System'
                  }} 
                />
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-4">
                <StatCard 
                  icon={<GitBranch size={20} />}
                  label="Total CSFs"
                  value={safeDisplayVersion.successFactors.length}
                />
                <StatCard 
                  icon={<Users size={20} />}
                  label="Stakeholders"
                  value={safeDisplayVersion.stakeholders.length}
                />
                <StatCard 
                  icon={<FileText size={20} />}
                  label="Versions"
                  value={state.versions.length}
                />
                <StatCard 
                  icon={<Clock size={20} />}
                  label="Duration"
                  value={safeDisplayVersion.projectstart && safeDisplayVersion.projectend 
                    ? Math.ceil(
                        (new Date(safeDisplayVersion.projectend).getTime() - 
                         new Date(safeDisplayVersion.projectstart).getTime()) /
                        (1000 * 60 * 60 * 24)
                      )
                    : '—'}
                />
              </div>

              {/* Version History */}
              <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.divider }}>
                <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
                  <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.neutral[700] }}>
                    <History size={16} style={{ color: colors.secondary.DEFAULT }} />
                    Version History
                  </h3>
                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.neutral[100] }}>
                    {state.versions.length}
                  </span>
                </div>
                <div className="p-4 max-h-[500px] overflow-y-auto">
                  <VersionList
                    versions={state.versions}
                    activeVersionId={state.activeVersionId}
                    userRole={userRole}
                    onViewVersion={handleViewVersion}
                    onEditVersion={handleEditVersion}
                    onAcceptVersion={handleAcceptVersion}
                    onMakeActive={handleMakeActive}
                    onDeleteVersion={handleDeleteVersion}
                  />
                </div>
              </div>

              {/* Guidelines */}
              <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
                <h4 className="text-xs font-medium mb-4 flex items-center gap-2" style={{ color: colors.neutral[500] }}>
                  <Shield size={14} style={{ color: colors.primary.DEFAULT }} />
                  GUIDELINES
                </h4>
                <ul className="space-y-2">
                  {[
                    'Only ACCEPTED versions can be active',
                    'CSF weights must total 100%',
                    'DRAFT versions can be edited/deleted',
                    'Create new versions from ACCEPTED ones'
                  ].map((item, i) => (
                    <li key={i} className="flex items-start text-xs">
                      <div className="w-1 h-1 rounded-full mt-1.5 mr-2" style={{ backgroundColor: colors.primary.DEFAULT }} />
                      <span style={{ color: colors.neutral[600] }}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectCharter;