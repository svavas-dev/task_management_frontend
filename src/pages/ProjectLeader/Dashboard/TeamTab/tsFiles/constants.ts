// @/pages/ProjectLeader/Dashboard/TeamTab/constants.ts

export const colors = {
  primary: "#2D6A4F", // Rich forest green
  primaryLight: "#52B788",
  primaryDark: "#1B4332",
  secondary: "#BFB09C", // Warm sand-beige
  tertiary: "#EAE3DB", // Soft beige
  background: "#F5F0E9", // Light cream
  surface: "#FFFFFF",
  cardBg: "#FFFFFF",
  textPrimary: "#1B4332",
  textSecondary: "#2D6A4F",
  textTertiary: "#4B5563",
  textLight: "#9CA3AF",
  accentWarm: "#2D6A4F",
  accentCool: "#BFB09C",
  success: "#10B981",
  warning: "#FBBF24",
  danger: "#EF4444",
  border: "#B8A790",
  divider: "#EAE3DB",
  shadow: "rgba(0, 0, 0, 0.04)",
  highlight: "rgba(45, 106, 79, 0.08)",
  gradientPrimary: "linear-gradient(135deg, #1B4332, #2D6A4F)",
  gradientSecondary: "linear-gradient(135deg, #2D6A4F, #52B788)",
  
  // Performance dashboard colors
  cream: '#FDF8F0',
  espresso: '#1B4332', // Olive-forest tint
  weatheredSaddle: '#2D6A4F',
  desertSaddle: '#BFB09C',
  beige: '#EAE3DB',
  sage: '#87A96B',
  terracotta: '#E2725B',
  olive: '#556B2F',
  parchment: '#F9F6F0',
};

export const STORAGE_KEYS = {
  DISPLAY_MODE: 'teamTab_displayMode',
  LIST_SUB_MODE: 'teamTab_listSubMode',
  TREE_VIEW: 'teamTab_treeView',
  SELECTED_DEPARTMENT_ID: 'teamTab_selectedDepartmentId',
  SELECTED_MEMBER_ID: 'teamTab_selectedMemberId',
} as const;