import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/authProvider";
import Layout from "@/components/layout";
import { routes } from "@/config/routes";
import ProtectedRoute from "@/components/RoutesProtection/protectedRoute";
import PublicOnlyRoute from "@/components/RoutesProtection/publicOnlyRoute";

// Auth Pages
import Login from "@/pages/User/Login/login";
import Signup from "@/pages/User/Signup/signup";
import MentorDashboardContent from "@/pages/FunctionalMentor/Dashboard/index";
import IndustryMentorDashboard from "@/pages/IndustryMentor/Dashboard/index";
import TechnicalMentorDashboard from "@/pages/TechnicalMentor/Dashboard/index";
import MentorSettings from "@/pages/FunctionalMentor/Dashboard/Settings/mentorSettings";
import MentorNotifications from "@/pages/FunctionalMentor/Dashboard/Notifications/mentorNotifications";
import MentorAnalytics from "@/pages/FunctionalMentor/Dashboard/Analytics/mentorAnalytics";
import MentorGovernance from "@/pages/FunctionalMentor/Dashboard/Governance/mentorGovernance";
import MentorProfilePage from "@/pages/FunctionalMentor/Profile/mentorProfilePage";
import MentorAdvisory from "@/pages/Advisor/mentorAdvisory";
import DesignReview from "@/pages/Advisor/designReview";
import MentorDirectives from "@/pages/Advisor/directives";
import AdvisorDashboard from "@/pages/Advisor/Dashboard/index";
import MentorAdvisorLayout from "@/components/mentorAdvisorLayout";
import TechnicalMentorProfilePage from "@/pages/TechnicalMentor/Profile/technicalMentorProfilePage";
import IndustryMentorProfilePage from "@/pages/IndustryMentor/Profile/industryMentorProfilePage";
import AdvisorProfilePage from "@/pages/Advisor/Profile/advisorProfilePage";

// Invite Component
import AcceptInvite from "@/components/acceptInvite";

// Main Pages
import Dashboard from "@/pages/User/Dashboard/index";
import ProjectDashboard from "@/Dashboards/ProjectDashboard/projectDashboard";
import ProjectCharterPage from "@/pages/ProjectLeader/ProjectCharter/index";
import Tasks from "@/pages/Tasks/tasks";
import TaskDetail from "@/pages/TaskDetails/taskDetails";
import Projects from "@/pages/User/MyProjects/index";
import Profile from "@/pages/User/Profile/profile";
import Settings from "@/pages/User/Settings/settings";
import Help from "@/pages/User/Help/help";
import NotFound from "@/pages/User/NotFound/notFound";
import CalendarPage from "@/components/Calendar/index";
import ProjectLogs from "@/pages/Logs/projectLogs";
import SprintManager from "@/pages/SprintManager/sprintManager";
import NotificationsPage from "@/pages/User/NotificationsPage/notificationsPage";

// Form Builder Pages
import FormBuilderDashboard from "@/pages/FormBuilder/pages/dashboard/dashboardPage";
import FormBuilderPage from "@/pages/FormBuilder/pages/builder/formBuilderPage";
import FormAnalyticsPage from "@/pages/FormBuilder/pages/analytics/formAnalyticsPage";
import ResponsesPage from "@/pages/FormBuilder/pages/responses/responsesPage";
import FormSettingsPage from "@/pages/FormBuilder/pages/settings/formSettingsPage";
import PublicFormPage from "@/pages/FormBuilder/pages/public-form/publicFormPage";

// Import FormsTab component
import FormsTab from "@/pages/ProjectLeader/Dashboard/ResourcesTab/FormsTab/formsTab";
import MemberPerformanceDashboard from "@/pages/ProjectLeader/Dashboard/TeamTab/memberPerformanceDashboard";

// Create a properly configured QueryClient to prevent auto-refreshes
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
  const { projectId } = useParams<{ projectId: string }>();
  return <FormsTab projectId={projectId || ""} />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <Toaster
            position="top-right"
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
                    <MentorDashboardContent />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.industryMentorDashboard}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <IndustryMentorDashboard />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.technicalMentorDashboard}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <TechnicalMentorDashboard />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.advisorDashboard}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <AdvisorDashboard />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.mentorProfile}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <MentorProfilePage />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/technical-mentor-dashboard/profile"
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <TechnicalMentorProfilePage />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/industry-mentor-dashboard/profile"
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <IndustryMentorProfilePage />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/advisor-dashboard/profile"
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <AdvisorProfilePage />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.mentorGovernance}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <MentorGovernance />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.mentorSettings}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <MentorSettings />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.mentorNotifications}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <MentorNotifications />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.mentorAdvisory}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <MentorAdvisory />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.mentorDesignReview}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <DesignReview />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.mentorDirectives}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <MentorDirectives />
                  </MentorAdvisorLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path={routes.mentorDashboard + "/analytics"}
              element={
                <ProtectedRoute>
                  <MentorAdvisorLayout>
                    <MentorAnalytics />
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
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.calendar}
              element={
                <ProtectedRoute>
                  <Layout>
                    <CalendarPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/projects/:projectId"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProjectDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/projects/:projectId/charter"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProjectCharterPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/projects/:projectId/charter/create"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProjectCharterPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/projects/:projectId/charter/edit/:versionId"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProjectCharterPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.sprintManager}
              element={
                <ProtectedRoute>
                  <Layout>
                    <SprintManager />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.projectLogs}
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProjectLogs />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.memberPerformance}
              element={
                <ProtectedRoute>
                  <Layout>
                    <MemberPerformanceDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.tasks}
              element={
                <ProtectedRoute>
                  <Layout>
                    <Tasks />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.taskDetail}
              element={
                <ProtectedRoute>
                  <Layout>
                    <TaskDetail />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.taskCreate}
              element={
                <ProtectedRoute>
                  <Layout>
                    <TaskDetail />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.projects}
              element={
                <ProtectedRoute>
                  <Layout>
                    <Projects />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.profile}
              element={
                <ProtectedRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.settings}
              element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.help}
              element={
                <ProtectedRoute>
                  <Layout>
                    <Help />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.notifications}
              element={
                <ProtectedRoute>
                  <Layout>
                    <NotificationsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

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
                    <FormBuilderDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.formCreate}
              element={
                <ProtectedRoute>
                  <Layout>
                    <FormBuilderPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.formEdit}
              element={
                <ProtectedRoute>
                  <Layout>
                    <FormBuilderPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.builderNew}
              element={
                <ProtectedRoute>
                  <Layout>
                    <FormBuilderPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.builderEdit}
              element={
                <ProtectedRoute>
                  <Layout>
                    <FormBuilderPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.formAnalytics}
              element={
                <ProtectedRoute>
                  <Layout>
                    <FormAnalyticsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.formResponses}
              element={
                <ProtectedRoute>
                  <Layout>
                    <ResponsesPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path={routes.formSettings}
              element={
                <ProtectedRoute>
                  <Layout>
                    <FormSettingsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Default redirects */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Navigate to={routes.dashboard} replace />
                </ProtectedRoute>
              }
            />

            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <Navigate to={routes.dashboard} replace />
                </ProtectedRoute>
              }
            />

            {/* 404 - Public route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
