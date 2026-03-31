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
};

// Helper function to generate task detail URL
export const getTaskDetailUrl = (taskId: string) => `/tasks/${taskId}`;
export const getProjectDetailUrl = (projectId: string) => `/projects/${projectId}`;

// Helper for sprint manager
export const getSprintManagerUrl = (projectId: string) => `/projects/${projectId}/sprints`;

// Helper for notifications
export const getNotificationsUrl = () => `/notifications`;

// --- Form Builder Helper Functions ---
export const getFormBuilderUrl = () => `/forms`;
export const getFormCreateUrl = () => `/forms/create`;
export const getFormEditUrl = (formId: string) => `/forms/edit/${formId}`;
export const getFormShareUrl = (formId: string) => `/forms/share/${formId}`;
export const getFormResponsesUrl = (formId: string) => `/forms/${formId}/responses`;

// --- Project Forms Helper Function ---
export const getProjectFormsUrl = (projectId: string) => `/projects/${projectId}/forms`;