// @/pages/User/Dashboard/KanbanView/colours.ts
export const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  
  // Secondary colors - Warm neutrals
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  
  // Background colors
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  
  // Text colors
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  
  // Status colors - using your earthy palette
  statusAssigned: "rgb(181, 153, 127)",     // Warm taupe
  statusAccepted: "rgb(156, 141, 124)",     // Cool taupe
  statusInProgress: "rgb(206, 158, 106)",   // Warm amber-brown
  statusUnderReview: "rgb(156, 141, 124)",  // Cool taupe
  statusCompleted: "rgb(135, 157, 115)",    // Muted sage green
  
  // Priority colors
  priorityHigh: "rgb(200, 130, 120)",       // Muted coral
  priorityMedium: "rgb(204, 160, 85)",      // Golden amber
  priorityLow: "rgb(135, 157, 115)",        // Muted sage green
  
  // UI elements
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  danger: "rgb(200, 130, 120)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  warmBrown: "rgb(181, 153, 127)",
  deepGreen: "rgb(135, 157, 115)",
  cream: "rgb(245, 240, 233)",
  lightBeige: "rgb(251, 247, 242)",
  
  // Gradients
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.8), rgba(245, 240, 233, 0.6))",
} as const;

export type ColorPalette = typeof colors;