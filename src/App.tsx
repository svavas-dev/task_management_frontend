import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";
import { AuthProvider } from "@/context/authProvider";
import Layout from "@/components/layout";
import { routes } from "@/config/routes";
import ProtectedRoute from "@/components/RoutesProtection/protectedRoute";
import PublicOnlyRoute from "@/components/RoutesProtection/publicOnlyRoute";

// Auth Pages
import Login from "@/pages/User/Login/login";
import Signup from "@/pages/User/Signup/signup";
import MentorLogin from "@/pages/FunctionalMentor/Login/mentorLogin";
import MentorDashboardContent from "@/pages/FunctionalMentor/Dashboard/index";
import MentorSettings from "@/pages/FunctionalMentor/Dashboard/Settings/mentorSettings";
import MentorNotifications from "@/pages/FunctionalMentor/Dashboard/Notifications/mentorNotifications";
import MentorAnalytics from "@/pages/FunctionalMentor/Dashboard/Analytics/mentorAnalytics";
import MentorGovernance from "@/pages/FunctionalMentor/Dashboard/Governance/mentorGovernance";
import MentorProfilePage from "@/pages/FunctionalMentor/Profile/mentorProfilePage";
import MentorAdvisory from "@/pages/FunctionalMentor/Advisory/mentorAdvisory";
import DesignReview from "@/pages/FunctionalMentor/Advisory/designReview";
import MentorDirectives from "@/pages/FunctionalMentor/Advisory/directives";
import MentorLayout from "@/components/mentorLayout";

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
// Import Sprint Manager
import SprintManager from "@/pages/SprintManager/sprintManager";
// Import Notifications Page
import NotificationsPage from "@/pages/User/NotificationsPage/notificationsPage";

// Form Builder Imports
import FormBuilderHome from "@/pages/FormBuilder/formBuilder";
import FormEditor from "@/pages/FormBuilder/formEditor";
import ShareFormPage from "@/pages/FormBuilder/shareFormPage";
// Import Project-specific Forms Tab
import FormsTab from "@/pages/ProjectLeader/Dashboard/ResourcesTab/FormsTab/formsTab";

// Import Member Performance Dashboard
import MemberPerformanceDashboard from "@/pages/ProjectLeader/Dashboard/TeamTab/memberPerformanceDashboard";

// Create a wrapper component to extract projectId from URL params
const FormsTabWrapper = () => {
  const { projectId } = useParams<{ projectId: string }>();
  return <FormsTab projectId={projectId || ''} />;
};

// Create a wrapper component for Member Performance Dashboard
const MemberPerformanceWrapper = () => {
  const { projectId, memberId } = useParams<{ projectId: string; memberId: string }>();
  return <MemberPerformanceDashboard 
    memberId={memberId || ''} 
    projectId={projectId || ''}
    isPage={true} 
  />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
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
            element={
              <PublicOnlyRoute>
                <MentorLogin />
              </PublicOnlyRoute>
            }
          />

          <Route
            path={routes.mentorDashboard}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <MentorDashboardContent />
                </MentorLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={routes.mentorProfile}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <MentorProfilePage />
                </MentorLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={routes.mentorGovernance}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <MentorGovernance />
                </MentorLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={routes.mentorSettings}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <MentorSettings />
                </MentorLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={routes.mentorNotifications}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <MentorNotifications />
                </MentorLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={routes.mentorAdvisory}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <MentorAdvisory />
                </MentorLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={routes.mentorDesignReview}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <DesignReview />
                </MentorLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={routes.mentorDirectives}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <MentorDirectives />
                </MentorLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={routes.mentorDashboard + "/analytics"}
            element={
              <ProtectedRoute>
                <MentorLayout>
                  <MentorAnalytics />
                </MentorLayout>
              </ProtectedRoute>
            }
          />

          {/* Protected Routes - Only accessible when logged in */}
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

          {/* Sprint Manager Route */}
          <Route
            path="/projects/:projectId/sprints"
            element={
              <ProtectedRoute>
                <Layout>
                  <SprintManager />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects/:projectId/logs"
            element={
              <ProtectedRoute>
                <Layout>
                  <ProjectLogs />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Member Performance Dashboard Route */}
          <Route
            path="/projects/:projectId/:memberId/performance"
            element={
              <ProtectedRoute>
                <Layout>
                  <MemberPerformanceWrapper />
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

          {/* Notifications Page Route */}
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

          {/* --- Form Builder Routes (Standalone Tool - No Layout) --- */}
          <Route
            path={routes.formBuilder}
            element={
              <ProtectedRoute>
                <Layout>
                <FormBuilderHome />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path={routes.formCreate}
            element={
              <ProtectedRoute>
                <Layout>
                <FormEditor />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path={routes.formEdit}
            element={
              <ProtectedRoute>
                <Layout>
                <FormEditor />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path={routes.formShare}
            element={
              <ProtectedRoute>
                <Layout>
                <ShareFormPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path={routes.formResponses}
            element={
              <ProtectedRoute>
                <Layout>
                <div>Form Responses Page - Coming Soon</div>
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* --- Project-specific Forms Route (with Layout and projectId prop) --- */}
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
  );
}

export default App;