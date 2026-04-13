// @/pages/ProjectLeader/Dashboard/TeamTab/constants.ts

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
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.05)",
  highlight: "rgba(139, 105, 73, 0.08)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  
  // Performance dashboard colors
  cream: '#FDF8F0',
  espresso: '#2C1810',
  weatheredSaddle: '#8B6914',
  desertSaddle: '#CD853F',
  beige: '#F5E6D3',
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