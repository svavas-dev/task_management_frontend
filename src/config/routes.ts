// @/config/routes.ts

/* ──────────────────────────────────────────────
 *  Route Configuration
 *  Central registry for all application URLs
 * ────────────────────────────────────────────── */

export const routes = {
  // --- Landing Page ---
  landing: "/",
  requestQuote: "/request-quote",
  payment: "/payment/:invoiceId",

  // --- Auth Pages ---
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  mentorLogin: "/mentor-login",
  mentorDashboard: "/mentor-dashboard",
  industryMentorDashboard: "/industry-mentor-dashboard",
  technicalMentorDashboard: "/technical-mentor-dashboard",
  advisorDashboard: "/advisor-dashboard",
  mentorOverview: "/mentor-dashboard/overview",
  mentorProfile: "/mentor-dashboard/profile",
  mentorCommunication: "/mentor-dashboard/communication",
  mentorGovernance: "/mentor-dashboard/governance",
  mentorAdvisory: "/mentor-dashboard/advisory",
  mentorDesignReview: "/mentor-dashboard/advisory/design-review",
  mentorDirectives: "/mentor-dashboard/advisory/directives",
  mentorSettings: "/mentor-dashboard/settings",
  mentorNotifications: "/mentor-dashboard/notifications",

  // --- Invite Routes ---
  acceptInvite: "/accept-invite/:token",

  // --- Main Pages ---
  dashboard: "/user-dashboard",
  projectCharter: "/projects/:projectId/charter",
  projectCharterCreate: "/projects/:projectId/charter/create",
  projectCharterEdit: "/projects/:projectId/charter/edit/:versionId",
  tasks: "/tasks",
  taskDetail: "/tasks/:id",
  projectDashboard: "/projects/:projectId",
  taskCreate: "/tasks/create",
  projects: "/my-projects",
  workspaces: "/my-workspaces",
  projectDetail: "/projects/:id",
  projectCreate: "/projects/create",
  team: "/team",
  projectLogs: "/projects/:projectId/logs",
  messages: "/messages",
  conversation: "/messages/:conversationId",

  // --- Chatroom Sub-Routes (nested under /messages) ---
  chatChannel: "/messages/channel/:channelId",
  chatGroup: "/messages/channel/:channelId/group/:groupId",
  chatNotifications: "/messages/notifications",
  chatPinnedMessages: "/messages/pinned-messages",
  chatModeratorSettings: "/messages/channel/:channelId/moderator-settings/:tab?",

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
  formEdit: "/forms/edit/:id",
  formShare: "/forms/share/:id",
  formResponses: "/forms/:id/responses",

  // --- Form Builder Routes (Additional) ---
  builderNew: "/builder",
  builderEdit: "/builder/:id",
  formAnalytics: "/forms/:id/analytics",
  formSettings: "/forms/:id/settings",
  publicForm: "/f/:id",
  publicSuccess: "/f/:id/success",

  // --- Project-specific Forms (in Resources Tab) ---
  projectForms: "/projects/:projectId/forms",

  // --- Member Performance Dashboard ---
  memberPerformance: "/projects/:projectId/:memberId/performance",

  // --- Program Management Routes ---
  deanDashboard: "/dean-dashboard",
  faculty: "/faculty",
  outcomes: "/outcomes",
  outcomeDetail: "/outcomes/:id",
  students: "/students",
  achievements: "/achievements",
  moderatorDashboard: "/moderator-dashboard",
  coordinatorDashboard: "/coordinator-dashboard",
  documents: "/documents",
  programProjects: "/program-projects",
  programProjectDetail: "/program-projects/:id",
};

/* ──────────────────────────────────────────────
 *  Helper Functions
 * ────────────────────────────────────────────── */

/**
 * Helper to build dynamic routes
 */
export function buildRoute(
  route: string,
  params: Record<string, string>,
): string {
  let result = route;
  Object.entries(params).forEach(([key, value]) => {
    result = result.replace(`:${key}`, value);
  });
  return result;
}

/**
 * Helper function to generate accept invite URL
 */
export const getAcceptInviteUrl = (token: string) => `/accept-invite/${token}`;

/**
 * Helper function to generate member performance URL
 */
export const getMemberPerformanceUrl = (projectId: string, memberId: string) =>
  `/projects/${projectId}/${memberId}/performance`;

export const getTaskDetailUrl = (taskId: string) => `/tasks/${taskId}`;

export const getProjectDetailUrl = (projectId: string) =>
  `/projects/${projectId}`;

export const getOutcomeDetailUrl = (outcomeId: string) =>
  buildRoute(routes.outcomeDetail, { id: outcomeId });

export const getProgramProjectDetailUrl = (projectId: string) =>
  buildRoute(routes.programProjectDetail, { id: projectId });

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

/**
 * Charter Routes Convenience Builders
 */
export const getCharterViewUrl = (projectId: string) =>
  `/projects/${projectId}/charter`;

export const getCharterCreateUrl = (projectId: string) =>
  `/projects/${projectId}/charter/create`;

export const getCharterEditUrl = (projectId: string, versionId: string) =>
  `/projects/${projectId}/charter/edit/${versionId}`;

/* ── Form Routes Convenience Builders ── */
export const formRoutes = {
  edit: (id: string) => buildRoute(routes.builderEdit, { id }),
  analytics: (id: string) => buildRoute(routes.formAnalytics, { id }),
  responses: (id: string) => buildRoute(routes.formResponses, { id }),
  settings: (id: string) => buildRoute(routes.formSettings, { id }),
  publicLink: (id: string) => buildRoute(routes.publicForm, { id }),
  builderNew: () => routes.builderNew,
  formBuilder: () => routes.formBuilder,
  formCreate: () => routes.formCreate,
  formEditLegacy: (formId: string) => buildRoute(routes.formEdit, { formId }),
  formShareLegacy: (formId: string) => buildRoute(routes.formShare, { formId }),
};

/**
 * Resolves the user dashboard route based on their role
 */
export const getDashboardRouteByRole = (role: string | null, category?: string | null): string => {
  if (category && category.toUpperCase().trim() === "MENTORSHIP_AND_ADVISORY") {
    return "/mentor-dashboard";
  }
  if (!role) return "/user-dashboard";
  const lower = role.toLowerCase().trim();
  if (lower.includes("mentor") || lower.includes("faculty") || lower.includes("advisor") || lower.includes("expert")) {
    return "/mentor-dashboard";
  }
  if (["moderator", "program_manager", "coordinator", "enterprise_admin", "client_admin"].includes(lower)) {
    return "/enterprise";
  }
  return "/user-dashboard";
};