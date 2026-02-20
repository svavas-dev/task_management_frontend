export type DashboardTab = 'overview' | 'tasks' | 'resources' | 'team' | 'collaboration' | 'analytics';

export interface ProjectCharterData {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  stakeholders: string[];
  budget: number;
  timeline: string;
  risks: string[];
  successCriteria: string[];
  createdDate: string;
  updatedDate: string;
  status: 'draft' | 'published' | 'archived';
}

export interface OverviewTabProps {
  isNewUser: boolean;
  projectCharterCreated: boolean;
  setActiveTab: (tab: DashboardTab) => void;
  onCreateProjectCharter: () => void;
  refreshCharterStatus?: () => void;
  projectId: string;
}

export interface DashboardTabsProps {
  isNewUser: boolean;
  projectCharterCreated: boolean;
  setShowNewTaskModal: (show: boolean) => void;
  onCreateProjectCharter: () => void;
  onEditProjectCharter: () => void;
}

export interface ResourcesTabProps {
  isNewUser: boolean;
  projectCharterCreated: boolean;
  onCreateProjectCharter: () => void;
  onEditProjectCharter: () => void;
  projectId: string;
}

// types.ts
export type ProjectType = 
  | 'software' 
  | 'hardware' 
  | 'iot' 
  | 'software_hardware' 
  | 'software_iot' 
  | 'hardware_iot' 
  | 'software_hardware_iot';

export type DocumentCategory = 'core' | 'software' | 'hardware' | 'iot';
export type DocumentStatus = 'draft' | 'in_review' | 'approved' | 'pending';

export interface ProjectDocument {
  id: string;
  name: string;
  description: string;
  status: DocumentStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  category: DocumentCategory;
  fileUrl?: string;
  version: string;
}

export interface DocumentDefinition {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  color: string;
  required: boolean;
}

export interface ResourcesTabProps {
  projectCharterCreated: boolean;
  onCreateProjectCharter: () => void;
  onEditProjectCharter: () => void;
  projectType: ProjectType;
  documents: ProjectDocument[];
  onDocumentClick: (documentId: string) => void;
  onCreateDocument: (documentId: string) => void;
}

export interface DocumentStatusResult {
  exists: boolean;
  document?: ProjectDocument;
  status: DocumentStatus;
}