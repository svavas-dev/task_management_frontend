// types/index.ts

// ==================== TYPE EXPORTS ====================
export type CharterStatus = 'DRAFT' | 'SUBMITTED' | 'NEEDS_REVISION' | 'REJECTED' | 'ACCEPTED' | 'ARCHIVED';
export type UserRole = 'LEADER' | 'CO_LEADER' | 'MEMBER';
export type ProjectType = 'PRODUCT' | 'SERVICE' | 'RESEARCH_INNOVATION';

// ==================== INTERFACE EXPORTS ====================

export interface Stakeholder {
  id: string;
  name: string;
  role: string;
  email: string;
  organization: string;
}

export interface RoleResponsibility {
  id: string;
  role: string;
  stakeholderId: string;
  stakeholderName: string;
  responsibilities: string[];
  expectations: string[];
}

export interface CriticalSuccessFactor {
  id: string;
  objective: string;
  keyDeliverables: string;
  weight: number;
  trl: number;
  startDate: string;
  deadline: string;
  budget: number;
}

export interface CSF {
  id: string;
  objective: string;
  targetOutcome: string;
  weight: number;
  projectedTRL: number;
  startDate: string | null;
  endDate: string | null;
  projectedBudget: number;
}

export interface ProjectTimeline {
  startDate: string;
  endDate: string;
  milestones?: {
    id: string;
    name: string;
    date: string;
    status: 'PENDING' | 'COMPLETED' | 'DELAYED';
  }[];
}

export interface CharterVersion {
  id: string;
  version: string;
  versionNumber: number;
  status: CharterStatus;
  
  // Basic Project Info (Auto-fetched from project registration)
  projectName: string;
  projectType: ProjectType;
  industry: string;
  
  // Charter Content
  aim: string;
  mission: string;
  vision: string;
  problemIdentified: string;
  
  // Stakeholders & Roles
  stakeholders: Stakeholder[];
  rolesAndResponsibilities: RoleResponsibility[];
  
  // Timeline
  timeline: ProjectTimeline;
  
  // Success Factors
  successFactors: CriticalSuccessFactor[];
  
  // Backend-specific fields (allow null for optional dates)
  csfs?: CSF[];
  risksAndAssumptions?: string | null;
  projectAim?: string;
  projectstart?: string | null;
  projectend?: string | null;
  risksAndChallenges?: string;
  
  // Metadata
  validationFeedback?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  versionDate?: string;
  isActive?: boolean;
  approvalDate?: string;
}

export interface ProjectCharterState {
  activeVersionId: string | null;
  versions: CharterVersion[];
  isLoading: boolean;
  error: string | null;
}

// ==================== COLOR CONSTANTS ====================
export const colors = {
  primary: "#2C3E4F",
  primaryLight: "#3E5A6F",
  primaryDark: "#1E2C38",
  secondary: "#8B6B4D",
  tertiary: "#C17B4B",
  background: "#F9F7F4",
  surface: "#FFFFFF",
  textPrimary: "#2C1810",
  textSecondary: "#5A5349",
  textTertiary: "#92897B",
  border: "rgba(44, 62, 79, 0.08)",
  divider: "rgba(44, 62, 79, 0.05)",
  highlight: "#F5F0E8",
  success: "#2E5C4E",
  warning: "#C17B4B",
  danger: "#B4433C",
  accentWarm: "#CD853F",
  accentCool: "#87A96B",
  gradientPrimary: "linear-gradient(135deg, #CD853F 0%, #8B6914 100%)",
  gradientSecondary: "linear-gradient(135deg, #2C1810 0%, #8B6914 100%)",
};

// ==================== HELPER FUNCTIONS ====================

export const getProjectTypeLabel = (type: ProjectType): string => {
  switch(type) {
    case 'PRODUCT': return 'Product Development';
    case 'SERVICE': return 'Service Delivery';
    case 'RESEARCH_INNOVATION': return 'Research & Innovation';
    default: return 'Unknown';
  }
};

export const getProjectTypeIcon = (type: ProjectType): string => {
  switch(type) {
    case 'PRODUCT': return '📦';
    case 'SERVICE': return '⚙️';
    case 'RESEARCH_INNOVATION': return '🔬';
    default: return '📄';
  }
};

export const getStatusColor = (status: CharterStatus): string => {
  switch(status) {
    case 'DRAFT': return colors.textTertiary;
    case 'SUBMITTED': return colors.accentWarm;
    case 'NEEDS_REVISION': return colors.warning;
    case 'REJECTED': return colors.danger;
    case 'ACCEPTED': return colors.success;
    case 'ARCHIVED': return colors.textTertiary;
    default: return colors.textTertiary;
  }
};

export const getStatusLabel = (status: CharterStatus): string => {
  switch(status) {
    case 'DRAFT': return 'Draft';
    case 'SUBMITTED': return 'Submitted for Review';
    case 'NEEDS_REVISION': return 'Needs Revision';
    case 'REJECTED': return 'Rejected';
    case 'ACCEPTED': return 'Accepted';
    case 'ARCHIVED': return 'Archived';
    default: return status;
  }
};

// ==================== DEFAULT VALUES ====================

export const defaultCharterVersion: Partial<CharterVersion> = {
  status: 'DRAFT',
  projectType: 'PRODUCT',
  aim: '',
  mission: '',
  vision: '',
  problemIdentified: '',
  stakeholders: [],
  rolesAndResponsibilities: [],
  timeline: {
    startDate: '',
    endDate: '',
    milestones: []
  },
  successFactors: [],
  validationFeedback: []
};

// ==================== FORM PROPS INTERFACES ====================

export interface BasicInfoFormData {
  projectName: string;
  projectType: ProjectType;
  industry: string;
  aim: string;
  mission: string;
  vision: string;
  problemIdentified: string;
}

export interface StakeholderFormData {
  stakeholders: Stakeholder[];
  rolesAndResponsibilities: RoleResponsibility[];
}

export interface TimelineFormData {
  timeline: ProjectTimeline;
}

// ==================== PROPS FOR COMPONENTS ====================

export interface CharterViewerProps {
  version: CharterVersion;
  onEdit?: () => void;
  onSubmit?: () => void;
  onVersionChange?: (versionId: string) => void;
  readOnly?: boolean;
}

export interface CharterEditorProps {
  initialData?: Partial<CharterVersion>;
  onSave: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export interface CSFSectionProps {
  successFactors: CriticalSuccessFactor[];
  onChange?: (factors: CriticalSuccessFactor[]) => void;
  readOnly?: boolean;
}

// Re-export everything as default for compatibility
const types = {
  CharterStatus: {} as CharterStatus,
  UserRole: {} as UserRole,
  ProjectType: {} as ProjectType,
  Stakeholder: {} as Stakeholder,
  RoleResponsibility: {} as RoleResponsibility,
  CriticalSuccessFactor: {} as CriticalSuccessFactor,
  CSF: {} as CSF,
  ProjectTimeline: {} as ProjectTimeline,
  CharterVersion: {} as CharterVersion,
  ProjectCharterState: {} as ProjectCharterState,
  BasicInfoFormData: {} as BasicInfoFormData,
  StakeholderFormData: {} as StakeholderFormData,
  TimelineFormData: {} as TimelineFormData,
  CharterViewerProps: {} as CharterViewerProps,
  CharterEditorProps: {} as CharterEditorProps,
  CSFSectionProps: {} as CSFSectionProps,
  colors,
  getProjectTypeLabel,
  getProjectTypeIcon,
  getStatusColor,
  getStatusLabel,
  defaultCharterVersion
};

export default types;