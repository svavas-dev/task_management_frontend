export interface JoinProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  isJoining: boolean;
  setIsJoining: (value: boolean) => void;
  setUserHasProjects?: (value: boolean) => void; // Add this optional prop
}

export interface SearchResult {
  id: string;
  projectTitle: string;
  Teamname: string;
  projectCategory?: string;
  memberCount?: number;
}

export interface ProjectDetails {
  id: string;
  projectTitle: string;
  Teamname: string;
  projectCategory: string;
  createdAt: string;
  description: string;
  members: Array<{ name: string; role?: string }>;
  technologies: string[];
  projectType?: string;
  projectPhase?: string;
  aim?: string;
  mission?: string;
  vision?: string;
  problemIdentified?: string;
}

// Color palette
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
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  successLight: "rgb(155, 177, 135)",
  successDark: "rgb(115, 137, 95)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  activeHighlight: "rgba(139, 105, 73, 0.15)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
  gradientSuccess: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientWarning: "linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))",
  gradientDanger: "linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))",
};