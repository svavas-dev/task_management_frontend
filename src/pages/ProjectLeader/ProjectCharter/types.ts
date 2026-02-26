// All types, interfaces, and color constants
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
  keyDeliverables: string;
  weight: number;
  trl: number;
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
  projectstart?: string;
  projectend?: string;
}

export interface ProjectCharterState {
  activeVersionId: string | null;
  versions: CharterVersion[];
  isLoading: boolean;
  error: string | null;
}

export const colors = {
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