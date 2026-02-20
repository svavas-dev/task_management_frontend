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
  objective: string; // Keep this for objectives
  keyDeliverables: string; // Add this for key deliverables
  weight: number; // percentage
  trl: number; // 1-9
  startDate: string; // Added
  deadline: string; // Added
  timeline?: string; // Keep for backward compatibility
  budget: number;
  // Removed owner field
}

export interface CharterVersion {
  id: string;
  version: string; // e.g., "v1", "v2"
  versionNumber: number; // Added - changed from versionDate
  status: CharterStatus;
  projectAim: string;
  stakeholders: Stakeholder[];
  sponsor: string;
  approvalDate: string;
  risksAndChallenges: string; // Changed from risks: string[] to string
  successFactors: CriticalSuccessFactor[];
  validationFeedback?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  // Add these optional fields for better UX
  versionDate?: string; // For display purposes
  isActive?: boolean; // To mark if this is the active version
}

export interface ProjectCharterState {
  activeVersionId: string | null;
  versions: CharterVersion[];
  isLoading: boolean;
  error: string | null;
}

export interface CharterValidation {
  id: string;
  charterVersionId: string;
  issues: string[];
  smartScore: number;
  recommendations: string[];
  validatedAt: string;
  validatedBy: string;
}

// UI Props - Update CharterHeaderProps
export interface CharterHeaderProps {
  charter: CharterVersion;
  userRole: UserRole;
  onCreateNewVersion: () => void;
  onEditDraft: () => void;
  onAcceptVersion?: () => void; // Add this for accepting versions
  onStatusChange?: (newStatus: CharterStatus) => void; // Add this for status updates
}

export interface CharterContentProps {
  charter: CharterVersion;
  readOnly?: boolean;
}

export interface CSFTableProps {
  successFactors: CriticalSuccessFactor[];
  readOnly?: boolean;
  onUpdate?: (csfs: CriticalSuccessFactor[]) => void;
}

export interface VersionListProps {
  versions: CharterVersion[];
  activeVersionId: string | null;
  userRole: UserRole;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void; // Renamed from onAcceptVersion for clarity
  onDeleteVersion: (versionId: string) => void;
}

export interface CharterEditorProps {
  initialData?: CharterVersion;
  userRole: UserRole;
  isCreatingNewVersion?: boolean; // Added this prop
  onSubmit: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
}

export interface ValidationPanelProps {
  validation: CharterValidation | null;
}

export interface ProjectCharterPageProps {
  projectId: string;
  userRole: UserRole;
  onBackToDashboard: () => void;
}