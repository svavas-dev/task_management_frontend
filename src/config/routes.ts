// @/config/routes.ts

export const routes = {
  // --- Auth Pages ---
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",

  // --- Main Pages ---
  dashboard: "/user-dashboard",
  projectCharter: "/projects/:projectId/charter",
  tasks: "/tasks",
  taskDetail: "/tasks/:id",
  projectDashboard: "/projects/:projectId",
  taskCreate: "/tasks/create",
  projects: "/my-projects",
  projectDetail: "/projects/:id",
  projectCreate: "/projects/create",
  team: "/team",
  projectLogs: "/projects/:projectId/logs",
  messages: "/messages",
  conversation: "/messages/:conversationId",
  analytics: "/analytics",
  settings: "/settings",
  profile: "/profile",
  help: "/help",
  calendar: "/my-calendar",
  // Sprint Manager route
  sprintManager: "/projects/:projectId/sprints",
  // Notifications page
  notifications: "/notifications",
};

// Helper function to generate task detail URL
export const getTaskDetailUrl = (taskId: string) => `/tasks/${taskId}`;
export const getProjectDetailUrl = (projectId: string) => `/projects/${projectId}`;
// Helper for sprint manager
export const getSprintManagerUrl = (projectId: string) => `/projects/${projectId}/sprints`;
// Helper for notifications
export const getNotificationsUrl = () => `/notifications`;