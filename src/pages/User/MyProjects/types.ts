// @/pages/User/MyProjects/types.ts

export interface Member {
  id: string;
  name: string;
  email?: string;
  role?: string;
}

export interface DashboardProject {
  id: string;
  projectTitle?: string;
  Teamname?: string;
  teamName?: string;
  projectCategory: string;
  progress?: number;
  memberCount?: number;
  [key: string]: any; // For any additional fields
}

export interface ProjectDataState {
  progress: Record<string, number>;
  members: Record<string, Member[]>;
  roles: Record<string, string>;
  loading: Record<string, { 
    progress: boolean; 
    members: boolean; 
    role: boolean 
  }>;
}

export interface ProjectHeaderProps {
  totalProjects: number;
  activeCount: number;
  categoriesCount: number;
  totalMembers: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: string;
  setStatusFilter: (filter: string) => void;
  categoryFilter: string;
  setCategoryFilter: (filter: string) => void;
  categories: string[];
  onClearFilters: () => void;
  onJoinClick: () => void;
  onCreateClick: () => void;
  showClearButton: boolean;
}

export interface ProjectCardProps {
  project: DashboardProject;
  index: number;
  progress: number;
  members: Member[];
  role: string;
  isLoadingProgress?: boolean;
  isLoadingMembers?: boolean;
  isLoadingRole?: boolean;
  onClick: () => void;
}

export interface EmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
  onCreateClick: () => void;
  onJoinClick: () => void;
}