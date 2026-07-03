// ==================== TYPE EXPORTS ====================
export type CharterStatus = 'DRAFT' | 'SUBMITTED' | 'NEEDS_REVISION' | 'REJECTED' | 'ACCEPTED' | 'ARCHIVED';
export type UserRole = 'LEADER' | 'CO_LEADER' | 'MEMBER' | 'MENTOR';
export type ProjectType = 'PRODUCT' | 'SERVICE' | 'RESEARCH_INNOVATION';

export interface ProjectMentor {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  category: string;
}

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

// KRA (Key Result Area)
export interface KRA {
  id: string;
  title: string;
  description: string;
  weight: number;
  displayOrder?: number;
  subKras?: KRA[];
}

// CSF with all backend fields - Frontend representation
export interface CriticalSuccessFactor {
  id: string;
  csf: string; 
  kras: KRA[];  
  weight: number;
  startDate: string;
  deadline: string;
  budget: number;
  trl?: number;
}

// Backend format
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
  
  projectName: string;
  projectType: ProjectType;
  industry: string;
  nicCode?: string;
  
  aim: string;
  mission: string;
  vision: string;
  problemIdentified: string;
  
  stakeholders: Stakeholder[];
  rolesAndResponsibilities: RoleResponsibility[];
  
  timeline: ProjectTimeline;
  
  // Frontend uses successFactors
  successFactors: CriticalSuccessFactor[];
  
  // Backend fields
  csfs?: CSF[];
  risksAndAssumptions?: string | null;
  projectAim?: string;
  projectstart?: string | null;
  projectend?: string | null;
  risksAndChallenges?: string;
  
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
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  statusAssigned: "rgb(125, 110, 89)",
  statusInProgress: "rgb(156, 116, 66)",
  statusUnderReview: "rgb(102, 85, 68)",
  statusCompleted: "rgb(76, 125, 80)",
  priorityHigh: "rgb(183, 84, 87)",
  priorityMedium: "rgb(204, 160, 85)",
  priorityLow: "rgb(135, 157, 115)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.12)",
  divider: "rgba(139, 105, 73, 0.06)",
  shadow: "rgba(0, 0, 0, 0.05)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  warmBrown: "rgb(181, 153, 127)",
  deepGreen: "rgb(76, 125, 80)",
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

const types = {
  CharterStatus: {} as CharterStatus,
  UserRole: {} as UserRole,
  ProjectType: {} as ProjectType,
  Stakeholder: {} as Stakeholder,
  RoleResponsibility: {} as RoleResponsibility,
  KRA: {} as KRA,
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