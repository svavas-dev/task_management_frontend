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
import { useAuth } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/RoutesProtection/protectedRoute";
import PublicOnlyRoute from "@/components/RoutesProtection/publicOnlyRoute";
import MentorAdvisorLayout from "@/components/mentorAdvisorLayout";
import SelectEnterprise from "@/pages/User/Login/SelectEnterprise";
import EnterpriseLayout from "@/pages/User/Dashboard/EnterpriseLayout";
import { PaidFeatureLockOverlay } from "@/components/PaidFeatureLockOverlay";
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
const lazyWithRetry = (componentImport: () => Promise<any>) =>
  lazy(async () => {
    const pageHasAlreadyBeenForceRefreshed = JSON.parse(
      window.sessionStorage.getItem('page-has-been-force-refreshed') || 'false'
    );
    try {
      const module = await componentImport();
      window.sessionStorage.setItem('page-has-been-force-refreshed', 'false');
      if (module && module.default) {
        return module;
      }
      if (module && typeof module === 'object') {
        const componentKeys = Object.keys(module).filter(
          (k) => typeof module[k] === 'function' || (typeof module[k] === 'object' && module[k] !== null)
        );
        if (componentKeys.length > 0) {
          return { default: module[componentKeys[0]] };
        }
      }
      return module;
    } catch (error: any) {
      if (!pageHasAlreadyBeenForceRefreshed) {
        window.sessionStorage.setItem('page-has-been-force-refreshed', 'true');
        window.location.reload();
        return new Promise(() => {});
      }
      throw error;
    }
  });

// Auth Pages
const Login = lazyWithRetry(() => import("@/pages/User/Login/login"));
const Signup = lazyWithRetry(() => import("@/pages/User/Signup/signup"));
const ForgotPassword = lazyWithRetry(() => import("@/pages/User/ForgotPassword/ForgotPassword"));
const MentorDashboardContent = lazyWithRetry(() => import("@/pages/Mentor/Dashboard/index"));
const MentorSettings = lazyWithRetry(() => import("@/pages/Mentor/Dashboard/Settings/mentorSettings"));
const MentorNotifications = lazyWithRetry(() => import("@/pages/Mentor/Dashboard/Notifications/mentorNotifications"));
const MentorAnalytics = lazyWithRetry(() => import("@/pages/Mentor/Dashboard/Analytics/mentorAnalytics"));
const MentorGovernance = lazyWithRetry(() => import("@/pages/Mentor/Dashboard/Governance/mentorGovernance"));
const MentorProfilePage = lazyWithRetry(() => import("@/pages/Mentor/Profile/mentorProfilePage"));
const MentorAdvisory = lazyWithRetry(() => import("@/pages/Advisor/mentorAdvisory"));
const DesignReview = lazyWithRetry(() => import("@/pages/Advisor/designReview"));
const MentorDirectives = lazyWithRetry(() => import("@/pages/Advisor/directives"));
const TechnicalMentorProfilePage = lazyWithRetry(() => import("@/pages/Mentor/TechnicalMentor/Profile/technicalMentorProfilePage"));
const IndustryMentorProfilePage = lazyWithRetry(() => import("@/pages/Mentor/IndustryMentor/Profile/industryMentorProfilePage"));
const AdvisorProfilePage = lazyWithRetry(() => import("@/pages/Advisor/Profile/advisorProfilePage"));

// Invite Component
const AcceptInvite = lazyWithRetry(() => import("@/components/acceptInvite"));

// Main Pages
const Dashboard = lazyWithRetry(() => import("@/pages/User/Dashboard/index"));
const ProjectDashboard = lazyWithRetry(() => import("@/Dashboards/ProjectDashboard/projectDashboard"));
const ProjectCharterPage = lazyWithRetry(() => import("@/pages/ProjectLeader/ProjectCharter/index"));
const Tasks = lazyWithRetry(() => import("@/pages/Tasks/tasks"));
const TaskDetail = lazyWithRetry(() => import("@/pages/TaskDetails/taskDetails"));
const Projects = lazyWithRetry(() => import("@/pages/User/MyProjects/index"));
const Profile = lazyWithRetry(() => import("@/pages/User/Profile/profile"));
const Settings = lazyWithRetry(() => import("@/pages/User/Settings/settings"));
const Help = lazyWithRetry(() => import("@/pages/User/Help/help"));
const NotFound = lazyWithRetry(() => import("@/pages/User/NotFound/notFound"));
const Unauthorized = lazyWithRetry(() => import("@/pages/User/Unauthorized/unauthorized"));
const CalendarPage = lazyWithRetry(() => import("@/components/Calendar/index"));
const ProjectLogs = lazyWithRetry(() => import("@/pages/Logs/projectLogs"));
const SprintManager = lazyWithRetry(() => import("@/pages/SprintManager/sprintManager"));
const NotificationsPage = lazyWithRetry(() => import("@/pages/User/NotificationsPage/notificationsPage"));

// Form Builder Pages
const FormBuilderDashboardPage = lazyWithRetry(() => import("@/pages/FormBuilder/pages/dashboard/dashboardPage"));
const FormBuilderPage = lazyWithRetry(() => import("@/pages/FormBuilder/pages/builder/formBuilderPage"));
const FormAnalyticsPage = lazyWithRetry(() => import("@/pages/FormBuilder/pages/analytics/formAnalyticsPage"));
const ResponsesPage = lazyWithRetry(() => import("@/pages/FormBuilder/pages/responses/responsesPage"));
const FormSettingsPage = lazyWithRetry(() => import("@/pages/FormBuilder/pages/settings/formSettingsPage"));
const PublicFormPage = lazyWithRetry(() => import("@/pages/FormBuilder/pages/public-form/publicFormPage"));

// Import FormsTab component
const FormsTab = lazyWithRetry(() => import("@/pages/ProjectLeader/Dashboard/ResourcesTab/FormsTab/formsTab"));
const MemberPerformanceDashboard = lazyWithRetry(() => import("@/pages/ProjectLeader/Dashboard/TeamTab/memberPerformanceDashboard"));

// Landing Page
const LandingPage = lazyWithRetry(() => import("@/pages/GuestView/LandingPage"));
const RequestQuote = lazyWithRetry(() => import("@/pages/GuestView/RequestQuote"));
const PaymentPage = lazyWithRetry(() => import("@/pages/GuestView/PaymentPage"));

// Chatroom Pages
const MessagesPage = lazyWithRetry(() => import("@/pages/Chatroom/MessagesPage"));
const ChatHomeView = lazyWithRetry(() => import("@/pages/Chatroom/home/homeView"));
const ChatConversationView = lazyWithRetry(() => import("@/pages/Chatroom/conversation/conversationView"));
const ChatMembersPanel = lazyWithRetry(() => import("@/pages/Chatroom/channel/membersPanel"));
const ChatModeratorSettings = lazyWithRetry(() => import("@/pages/Chatroom/channel/moderatorSettings"));
const ChatNotificationsPage = lazyWithRetry(() => import("@/pages/Chatroom/notifications/notificationsPage"));
const ChatPinnedMessagesPage = lazyWithRetry(() => import("@/pages/Chatroom/messages/pinnedMessagesPage"));

// Program Management Pages (Restructured by Role)
const DeanOverviewDashboard = lazyWithRetry(() => import("@/pages/ProgramManagement/Dean/overviewDashboard"));
const OutcomeAssessment = lazyWithRetry(() => import("@/pages/ProgramManagement/Dean/Outcomes/outcomeAssessment"));
const OutcomeDetail = lazyWithRetry(() => import("@/pages/ProgramManagement/Dean/Outcomes/outcomeDetail"));
const ProgramAchievementsList = lazyWithRetry(() => import("@/pages/ProgramManagement/Dean/Achievements/achievementsList"));

const CoordinatorDashboard = lazyWithRetry(() => import("@/pages/ProgramManagement/Coordinator/coordinatorDashboard"));
const DocumentCenter = lazyWithRetry(() => import("@/pages/ProgramManagement/Coordinator/Documents/documentCenter"));
const ProgramProjectsList = lazyWithRetry(() => import("@/pages/ProgramManagement/Coordinator/Projects/programProjectsList"));
const ProgramProjectDetail = lazyWithRetry(() => import("@/pages/ProgramManagement/Coordinator/Projects/programProjectDetail"));
const ProgramStudentsList = lazyWithRetry(() => import("@/pages/ProgramManagement/Coordinator/Students/studentsList"));

const FacultyEngagement = lazyWithRetry(() => import("@/pages/ProgramManagement/Faculty/facultyEngagement"));
const ModeratorDashboard = lazyWithRetry(() => import("@/pages/ProgramManagement/Moderator/moderatorDashboard"));
const ParticipantDashboard = lazyWithRetry(() => import("@/pages/Participant/ParticipantDashboard"));
const EventLandingPage = lazyWithRetry(() => import("@/pages/Participant/EventLandingPage"));
const CreateTeamPage = lazyWithRetry(() => import("@/pages/Participant/CreateTeamPage"));
const JoinTeamPage = lazyWithRetry(() => import("@/pages/Participant/JoinTeamPage"));
const ProblemStatementsPage = lazyWithRetry(() => import("@/pages/Participant/ProblemStatementsPage"));
const ProblemStatementsSelectPage = lazyWithRetry(() => import("@/pages/Participant/ProblemStatementsSelectPage"));
const ProblemStatementDetailPage = lazyWithRetry(() => import("@/pages/Participant/ProblemStatementDetailPage"));
const FacultyMentorsSelectPage = lazyWithRetry(() => import("@/pages/Participant/FacultyMentorsSelectPage"));
const CandidatesDirectoryPage = lazyWithRetry(() => import("@/pages/Participant/CandidatesDirectoryPage"));
const TeamProfilePage = lazyWithRetry(() => import("@/pages/Participant/TeamProfilePage"));
const EventProjectsListPage = lazyWithRetry(() => import("@/pages/Participant/EventProjectsListPage"));
const MentorProjectWorkspacePage = lazyWithRetry(() => import("@/pages/Participant/MentorProjectWorkspacePage"));
const ProjectSpecificationPage = lazyWithRetry(() => import("@/pages/Participant/ProjectSpecificationPage"));
const JobFeed = lazyWithRetry(() => import("@/pages/JobFeed/index"));

const ProjectsRouteWrapper: React.FC = () => {
  const { activeView } = useAuth();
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
              containerStyle={{ top: 76, right: 24, zIndex: 99999999 }}
              toastOptions={{
                duration: 3500,
                style: {
                  background: '#1E293B',
                  color: '#FFFFFF',
                  borderRadius: '14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  padding: '12px 18px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  maxWidth: '420px',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#10b981',
                    secondary: '#ffffff',
                  },
                },
                error: {
                  duration: 4500,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#ffffff',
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
                path="/signup"
                element={
                  <PublicOnlyRoute>
                    <Signup />
                  </PublicOnlyRoute>
                }
              />

              <Route
                path={routes.forgotPassword}
                element={
                  <PublicOnlyRoute>
                    <ForgotPassword />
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
              <Route path="/accept-invite" element={<AcceptInvite />} />
              <Route path="/accept_invite" element={<AcceptInvite />} />
              <Route path="/accept_invite/:token" element={<AcceptInvite />} />

              {/* Event Workspace & Participant Routes */}
              <Route
                path="/event-details"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <EventLandingPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/details"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <EventLandingPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/problem-statements"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ProblemStatementsPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/problem-statements/select"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ProblemStatementsSelectPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/problem-statements/:psId/select"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ProblemStatementDetailPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/event-problem-statements"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ProblemStatementsPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/projects"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <EventProjectsListPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/projects/:projectId"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <MentorProjectWorkspacePage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/projects/:projectId/specification"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ProjectSpecificationPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/mentors/select"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <FacultyMentorsSelectPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/mentors"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <FacultyMentorsSelectPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/candidates"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <CandidatesDirectoryPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/free-agents"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <CandidatesDirectoryPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/event-candidates"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <CandidatesDirectoryPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/create-team"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <CreateTeamPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/join-team"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <JoinTeamPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/join"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <JoinTeamPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/teams/:teamId"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <TeamProfilePage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/teams/:teamId/apply"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <TeamProfilePage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ParticipantDashboard />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/team-settings"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ParticipantDashboard />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/team-dashboard"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ParticipantDashboard />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/workspace"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ParticipantDashboard />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:eventId/my-teams"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ParticipantDashboard />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/participant-dashboard"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <ParticipantDashboard />
                    </Suspense>
                  </ProtectedRoute>
                }
              />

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
                path="/job-feed"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <JobFeed />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/user-dashboard/job-feed"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<DashboardSkeleton />}>
                      <JobFeed />
                    </Suspense>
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
                path="/events/:eventId"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Suspense fallback={<DashboardSkeleton />}>
                        <ParticipantDashboard />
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

              {/* ── FORM BUILDER PUBLIC RESPONDER ROUTES ── */}
              <Route path="/f/:id" element={<PublicFormPage />} />
              <Route path="/forms/:id/public" element={<PublicFormPage />} />

              {/* ── FORM BUILDER PROTECTED ROUTES ── */}
              <Route
                path="/forms"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Layout>
                        <Suspense fallback={<TableSkeleton />}>
                          <FormBuilderDashboardPage />
                        </Suspense>
                      </Layout>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/forms/create"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/builder/:id"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/forms/builder/:id"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/forms/edit/:id"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/forms/:id/responses"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <ResponsesPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/forms/responses/:id"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <ResponsesPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/forms/:id/settings"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormSettingsPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/forms/settings/:id"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormSettingsPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/forms/:id/analytics"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormAnalyticsPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/forms/analytics/:id"
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormAnalyticsPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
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
                path={routes.workspaces}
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
                path="/user-dashboard/profile"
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
                path="/user_dashboard/profile"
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
                    <PaidFeatureLockOverlay feature="chatroom">
                      <Suspense fallback={<DashboardSkeleton />}>
                        <MessagesPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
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
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Layout>
                        <FormsTabWrapper />
                      </Layout>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              {/* Form Builder Routes - Protected with Main Layout */}
              <Route
                path={routes.formBuilder}
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Layout>
                        <Suspense fallback={<TableSkeleton />}>
                          <FormBuilderDashboardPage />
                        </Suspense>
                      </Layout>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formCreate}
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formEdit}
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.builderNew}
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.builderEdit}
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormBuilderPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formAnalytics}
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormAnalyticsPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formResponses}
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <ResponsesPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
                  </ProtectedRoute>
                }
              />

              <Route
                path={routes.formSettings}
                element={
                  <ProtectedRoute>
                    <PaidFeatureLockOverlay feature="formBuilder">
                      <Suspense fallback={<TableSkeleton />}>
                        <FormSettingsPage />
                      </Suspense>
                    </PaidFeatureLockOverlay>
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
