// @/config/routes.ts

export const routes = {
  // --- Auth Pages ---
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  mentorLogin: "/mentor-login",
  mentorDashboard: "/mentor-dashboard",
  mentorOverview: "/mentor-dashboard/overview",
  mentorProfile: "/mentor-dashboard/profile",
  mentorCommunication: "/mentor-dashboard/communication",
  mentorGovernance: "/mentor-dashboard/governance",
  mentorAdvisory: "/mentor-dashboard/advisory",
  mentorDesignReview: "/mentor-dashboard/advisory/design-review",
  mentorDirectives: "/mentor-dashboard/advisory/directives",
  mentorSettings: "/mentor-dashboard/settings",
  mentorNotifications: "/mentor-dashboard/notifications",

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

  // Sprint Manager routes
  sprintManager: "/projects/:projectId/sprints",

  // Notifications page
  notifications: "/notifications",

  // --- Form Builder Routes (Standalone Tool) ---
  formBuilder: "/forms",
  formCreate: "/forms/create",
  formEdit: "/forms/edit/:formId",
  formShare: "/forms/share/:formId",
  formResponses: "/forms/:formId/responses",

  // --- Project-specific Forms (in Resources Tab) ---
  projectForms: "/projects/:projectId/forms",

  // --- Member Performance Dashboard ---
  memberPerformance: "/projects/:projectId/:memberId/performance",
};

// Helper function to generate member performance URL
export const getMemberPerformanceUrl = (projectId: string, memberId: string) =>
  `/projects/${projectId}/${memberId}/performance`;

// ... rest of existing helper functions remain the same
export const getTaskDetailUrl = (taskId: string) => `/tasks/${taskId}`;
export const getProjectDetailUrl = (projectId: string) =>
  `/projects/${projectId}`;
export const getSprintManagerUrl = (projectId: string) =>
  `/projects/${projectId}/sprints`;
export const getNotificationsUrl = () => `/notifications`;
export const getFormBuilderUrl = () => `/forms`;
export const getFormCreateUrl = () => `/forms/create`;
export const getFormEditUrl = (formId: string) => `/forms/edit/${formId}`;
export const getFormShareUrl = (formId: string) => `/forms/share/${formId}`;
export const getFormResponsesUrl = (formId: string) =>
  `/forms/${formId}/responses`;
export const getProjectFormsUrl = (projectId: string) =>
  `/projects/${projectId}/forms`;
