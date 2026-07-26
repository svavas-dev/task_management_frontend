// src/App.tsx
import { lazy, Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useParams,
  useLocation,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/authProvider";
import { EnterpriseProvider } from "@/context/EnterpriseContext";
import Layout from "@/components/layout";
import { routes } from "@/config/routes";
import ProtectedRoute from "@/components/RoutesProtection/protectedRoute";
import PublicOnlyRoute from "@/components/RoutesProtection/publicOnlyRoute";
import MentorAdvisorLayout from "@/components/mentorAdvisorLayout";
import SelectEnterprise from "@/pages/User/Login/SelectEnterprise";
import EnterpriseLayout from "@/pages/User/Dashboard/EnterpriseLayout";
import {
  DashboardSkeleton,
  ProjectsPageSkeleton,
  CalendarPageSkeleton,
  TasksPageSkeleton,
  SettingsPageSkeleton,
  ProfilePageSkeleton,
  TaskDetailPageSkeleton,
  ProjectLogsSkeleton,
  SprintManagerSkeleton,
  TeamMemberSkeleton,
  TableSkeleton
} from "@/components/skeleton";

// Auth Pages
const Login = lazy(() => import("@/pages/User/Login/login"));
const Signup = lazy(() => import("@/pages/User/Signup/signup"));
const MentorDashboardContent = lazy(() => import("@/pages/Mentor/Dashboard/index"));
const MentorSettings = lazy(() => import("@/pages/Mentor/Dashboard/Settings/mentorSettings"));
const MentorNotifications = lazy(() => import("@/pages/Mentor/Dashboard/Notifications/mentorNotifications"));
const MentorAnalytics = lazy(() => import("@/pages/Mentor/Dashboard/Analytics/mentorAnalytics"));
const MentorGovernance = lazy(() => import("@/pages/Mentor/Dashboard/Governance/mentorGovernance"));
const MentorProfilePage = lazy(() => import("@/pages/Mentor/Profile/mentorProfilePage"));
const MentorAdvisory = lazy(() => import("@/pages/Advisor/mentorAdvisory"));
const DesignReview = lazy(() => import("@/pages/Advisor/designReview"));
const MentorDirectives = lazy(() => import("@/pages/Advisor/directives"));
const TechnicalMentorProfilePage = lazy(() => import("@/pages/Mentor/TechnicalMentor/Profile/technicalMentorProfilePage"));
const IndustryMentorProfilePage = lazy(() => import("@/pages/Mentor/IndustryMentor/Profile/industryMentorProfilePage"));
const AdvisorProfilePage = lazy(() => import("@/pages/Advisor/Profile/advisorProfilePage"));

// Invite Component
const AcceptInvite = lazy(() => import("@/components/acceptInvite"));

// Main Pages
const Dashboard = lazy(() => import("@/pages/User/Dashboard/index"));
const ProjectDashboard = lazy(() => import("@/Dashboards/ProjectDashboard/projectDashboard"));
const ProjectCharterPage = lazy(() => import("@/pages/ProjectLeader/ProjectCharter/index"));
const Tasks = lazy(() => import("@/pages/Tasks/tasks"));
const TaskDetail = lazy(() => import("@/pages/TaskDetails/taskDetails"));
const Projects = lazy(() => import("@/pages/User/MyProjects/index"));
const Profile = lazy(() => import("@/pages/User/Profile/profile"));
const Settings = lazy(() => import("@/pages/User/Settings/settings"));
const Help = lazy(() => import("@/pages/User/Help/help"));
const NotFound = lazy(() => import("@/pages/User/NotFound/notFound"));
const Unauthorized = lazy(() => import("@/pages/User/Unauthorized/unauthorized"));
const CalendarPage = lazy(() => import("@/components/Calendar/index"));
const ProjectLogs = lazy(() => import("@/pages/Logs/projectLogs"));
const SprintManager = lazy(() => import("@/pages/SprintManager/sprintManager"));
const NotificationsPage = lazy(() => import("@/pages/User/NotificationsPage/notificationsPage"));

// Form Builder Pages
const FormBuilderDashboard = lazy(() => import("@/pages/FormBuilder/pages/dashboard/dashboardPage"));
const FormBuilderPage = lazy(() => import("@/pages/FormBuilder/pages/builder/formBuilderPage"));
const FormAnalyticsPage = lazy(() => import("@/pages/FormBuilder/pages/analytics/formAnalyticsPage"));
const ResponsesPage = lazy(() => import("@/pages/FormBuilder/pages/responses/responsesPage"));
const FormSettingsPage = lazy(() => import("@/pages/FormBuilder/pages/settings/formSettingsPage"));
const PublicFormPage = lazy(() => import("@/pages/FormBuilder/pages/public-form/publicFormPage"));

// Import FormsTab component
const FormsTab = lazy(() => import("@/pages/ProjectLeader/Dashboard/ResourcesTab/FormsTab/formsTab"));
const MemberPerformanceDashboard = lazy(() => import("@/pages/ProjectLeader/Dashboard/TeamTab/memberPerformanceDashboard"));

// Landing Page
const LandingPage = lazy(() => import("@/pages/GuestView/LandingPage"));
const RequestQuote = lazy(() => import("@/pages/GuestView/RequestQuote"));
const PaymentPage = lazy(() => import("@/pages/GuestView/PaymentPage"));
const SuperAdminDashboard = lazy(() => import("@/pages/SuperAdmin/SuperAdminDashboard"));

// Chatroom Pages
const MessagesPage = lazy(() => import("@/pages/Chatroom/MessagesPage"));
const ChatHomeView = lazy(() => import("@/pages/Chatroom/home/homeView"));
const ChatConversationView = lazy(() => import("@/pages/Chatroom/conversation/conversationView"));
const ChatMembersPanel = lazy(() => import("@/pages/Chatroom/channel/membersPanel"));
const ChatModeratorSettings = lazy(() => import("@/pages/Chatroom/channel/moderatorSettings"));
const ChatNotificationsPage = lazy(() => import("@/pages/Chatroom/notifications/notificationsPage"));
const ChatPinnedMessagesPage = lazy(() => import("@/pages/Chatroom/messages/pinnedMessagesPage"));

// Program Management Pages (Restructured by Role)
const DeanOverviewDashboard = lazy(() => import("@/pages/ProgramManagement/Dean/overviewDashboard"));
const OutcomeAssessment = lazy(() => import("@/pages/ProgramManagement/Dean/Outcomes/outcomeAssessment"));
const OutcomeDetail = lazy(() => import("@/pages/ProgramManagement/Dean/Outcomes/outcomeDetail"));
const ProgramAchievementsList = lazy(() => import("@/pages/ProgramManagement/Dean/Achievements/achievementsList"));

const CoordinatorDashboard = lazy(() => import("@/pages/ProgramManagement/Coordinator/coordinatorDashboard"));
const DocumentCenter = lazy(() => import("@/pages/ProgramManagement/Coordinator/Documents/documentCenter"));
const ProgramProjectsList = lazy(() => import("@/pages/ProgramManagement/Coordinator/Projects/programProjectsList"));
const ProgramProjectDetail = lazy(() => import("@/pages/ProgramManagement/Coordinator/Projects/programProjectDetail"));
const ProgramStudentsList = lazy(() => import("@/pages/ProgramManagement/Coordinator/Students/studentsList"));

const FacultyEngagement = lazy(() => import("@/pages/ProgramManagement/Faculty/facultyEngagement"));
const ModeratorDashboard = lazy(() => import("@/pages/ProgramManagement/Moderator/moderatorDashboard"));

const ProjectsRouteWrapper: React.FC = () => {
  const activeView = localStorage.getItem("activeView") || "student";
  const ChosenLayout = activeView === "mentor" ? MentorAdvisorLayout : Layout;
  return (
    <ChosenLayout>
      <Suspense fallback={<ProjectsPageSkeleton />}>
        <Projects />
      </Suspense>
    </ChosenLayout>
  );
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    },
    mutations: {
      retry: 1,
    },
  },
});

// Create a wrapper component to extract projectId from URL params
const FormsTabWrapper = () => {
  const { projectId } = useParams();
  return (
    <Suspense fallback={<TableSkeleton />}>
      <FormsTab projectId={projectId || ""} />
    </Suspense>
  );
};

// Redirect component to catch /invite?token=... and send it to /login?invite=...
const InviteRedirect = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const token = params.get("token");
  if (token) {
    return <Navigate to={`/login?invite=${token}`} replace />;
  }
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <EnterpriseProvider>
            <Toaster
            position="top-right"
            containerStyle={{ zIndex: 10000 }}
            toastOptions={{
              className: "text-sm font-medium",
              style: {
                borderRadius: "12px",
                padding: "12px 16px",
                fontSize: "14px",
              },
              duration: 4000,
              success: {
                duration: 3000,
                iconTheme: {
                  primary: "#10b981",
                  secondary: "#ffffff",
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: "#ef4444",
                  secondary: "#ffffff",
                },
              },
            }}
          />
          <Suspense fallback={<DashboardSkeleton />}>
            <Routes>
              {/* Public Routes - Only accessible when NOT logged in */}
              <Route
                path={routes.login}
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />

              <Route
                path={routes.register}
                element={
                  <PublicOnlyRoute>
                    <Signup />
                  </PublicOnlyRoute>
                }
              />

              <Route
                path={routes.mentorLogin}
                element={<Navigate to={routes.login} replace />}
              />

              {/* Public Respondent View (No Auth Required) */}
              <Route path={routes.publicForm} element={<PublicFormPage />} />
              <Route path={routes.publicSuccess} element={<PublicFormPage />} />

              {/* Invite Route - Public (no auth required initially) */}
              <Route path={routes.acceptInvite} element={<AcceptInvite />} />

              {/* Mentor Routes */}
              <Route
                path={routes.mentorDashboard}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<DashboardSkeleton />}>
                        <MentorDashboardContent />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.industryMentorDashboard}
                element={<Navigate to={routes.mentorDashboard} replace />}
              />
              <Route
                path={routes.technicalMentorDashboard}
                element={<Navigate to={routes.mentorDashboard} replace />}
              />
              <Route
                path={routes.advisorDashboard}
                element={<Navigate to={routes.mentorDashboard} replace />}
              />
              <Route
                path={routes.mentorProfile}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<ProfilePageSkeleton />}>
                        <MentorProfilePage />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/technical-mentor-dashboard/profile"
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<ProfilePageSkeleton />}>
                        <TechnicalMentorProfilePage />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/industry-mentor-dashboard/profile"
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<ProfilePageSkeleton />}>
                        <IndustryMentorProfilePage />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/advisor-dashboard/profile"
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<ProfilePageSkeleton />}>
                        <AdvisorProfilePage />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.mentorGovernance}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<TableSkeleton />}>
                        <MentorGovernance />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.mentorSettings}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<SettingsPageSkeleton />}>
                        <MentorSettings />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.mentorNotifications}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<DashboardSkeleton />}>
                        <MentorNotifications />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.mentorAdvisory}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<TableSkeleton />}>
                        <MentorAdvisory />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.mentorDesignReview}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<TableSkeleton />}>
                        <DesignReview />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.mentorDirectives}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<TableSkeleton />}>
                        <MentorDirectives />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.mentorDashboard + "/analytics"}
                element={
                  <ProtectedRoute>
                    <MentorAdvisorLayout>
                      <Suspense fallback={<TableSkeleton />}>
                        <MentorAnalytics />
                      </Suspense>
                    </MentorAdvisorLayout>
                  </ProtectedRoute>
                }
              />

              {/* Protected Routes with Main Layout */}
              <Route
                path={routes.dashboard}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<DashboardSkeleton />}>
                        <Dashboard />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.calendar}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<CalendarPageSkeleton />}>
                        <CalendarPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/projects/:projectId"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<DashboardSkeleton />}>
                        <ProjectDashboard />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/projects/:projectId/charter"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <ProjectCharterPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/projects/:projectId/charter/create"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <ProjectCharterPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/projects/:projectId/charter/edit/:versionId"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <ProjectCharterPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.sprintManager}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<SprintManagerSkeleton />}>
                        <SprintManager />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.projectLogs}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<ProjectLogsSkeleton />}>
                        <ProjectLogs />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.memberPerformance}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TeamMemberSkeleton />}>
                        <MemberPerformanceDashboard />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.tasks}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TasksPageSkeleton />}>
                        <Tasks />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.taskDetail}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TaskDetailPageSkeleton />}>
                        <TaskDetail />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.taskCreate}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TaskDetailPageSkeleton />}>
                        <TaskDetail />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.projects}
                element={
                  <ProtectedRoute>
                    <ProjectsRouteWrapper />
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.profile}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<ProfilePageSkeleton />}>
                        <Profile />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.settings}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<SettingsPageSkeleton />}>
                        <Settings />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.help}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<SettingsPageSkeleton />}>
                        <Help />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.notifications}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<DashboardSkeleton />}>
                        <NotificationsPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.moderatorDashboard}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<DashboardSkeleton />}>
                        <ModeratorDashboard />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              {/* Chatroom Routes - Nested under /messages */}
              <Route
                path={routes.messages}
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <MessagesPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              >
                <Route index element={<ChatHomeView />} />
                <Route path="notifications" element={<ChatNotificationsPage />} />
                <Route path="pinned-messages" element={<ChatPinnedMessagesPage />} />
                <Route path="channel/:channelId/moderator-settings/:tab?" element={<ChatModeratorSettings />} />
                <Route path="channel/:channelId" element={
                  <>
                    <ChatConversationView />
                    <ChatMembersPanel />
                  </>
                } />
                <Route path="channel/:channelId/group/:groupId" element={
                  <>
                    <ChatConversationView />
                    <ChatMembersPanel />
                  </>
                } />
              </Route>

              {/* Project-specific Forms Route */}
              <Route
                path={routes.projectForms}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <FormsTabWrapper />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              {/* Form Builder Routes - Protected with Main Layout */}
              <Route
                path={routes.formBuilder}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderDashboard />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formCreate}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />


              <Route
                path={routes.formEdit}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.builderNew}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.builderEdit}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formAnalytics}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <FormAnalyticsPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formResponses}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <ResponsesPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formSettings}
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<TableSkeleton />}>
                        <FormSettingsPage />
                      </Suspense>
                    </Layout>
                  </ProtectedRoute>
                }
              />

              {/* Program Management Public Routes */}
              <Route
                path={routes.deanDashboard}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <DeanOverviewDashboard />
                    </Suspense>
                  </Layout>
                }
              />
              <Route
                path={routes.faculty}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <FacultyEngagement />
                    </Suspense>
                  </Layout>
                }
              />
              <Route
                path={routes.outcomes}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <OutcomeAssessment />
                    </Suspense>
                  </Layout>
                }
              />
              <Route
                path={routes.outcomeDetail}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <OutcomeDetail />
                    </Suspense>
                  </Layout>
                }
              />
              <Route
                path={routes.students}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ProgramStudentsList />
                    </Suspense>
                  </Layout>
                }
              />
              <Route
                path={routes.achievements}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ProgramAchievementsList />
                    </Suspense>
                  </Layout>
                }
              />
              <Route
                path={routes.coordinatorDashboard}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <CoordinatorDashboard />
                    </Suspense>
                  </Layout>
                }
              />

              <Route
                path={routes.documents}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <DocumentCenter />
                    </Suspense>
                  </Layout>
                }
              />
              <Route
                path={routes.programProjects}
                element={
                  <Layout>
                    <Suspense fallback={<ProjectsPageSkeleton />}>
                      <ProgramProjectsList />
                    </Suspense>
                  </Layout>
                }
              />
              <Route
                path={routes.programProjectDetail}
                element={
                  <Layout>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ProgramProjectDetail />
                    </Suspense>
                  </Layout>
                }
              />

              {/* Landing Page - Public entry point */}
              <Route
                path={routes.landing}
                element={<LandingPage />}
              />

              {/* Catch email invite links and redirect to login */}
              <Route path="/invite" element={<InviteRedirect />} />

              {/* Enterprise Request Pages */}
              <Route
                path={routes.requestQuote}
                element={<RequestQuote />}
              />
              <Route
                path={routes.payment}
                element={<PaymentPage />}
              />

              {/* Super Admin Dashboard */}
              <Route
                path="/select-enterprise"
                element={
                  <ProtectedRoute>
                    <SelectEnterprise />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/enterprise"
                element={
                  <ProtectedRoute>
                    <EnterpriseLayout />
                  </ProtectedRoute>
                }
              />
              <Route
                path={routes.superAdmin}
                element={<SuperAdminDashboard />}
              />

              <Route
                path="/home"
                element={<Navigate to={routes.landing} replace />}
              />

              {/* Unauthorized - Access Denied */}
              <Route path="/unauthorized" element={<Unauthorized />} />

              {/* 404 - Public route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </EnterpriseProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
