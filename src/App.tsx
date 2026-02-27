// @/App.tsx

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useParams, // Add this import
} from "react-router-dom";
import { AuthProvider } from "@/context/authProvider";
import Layout from "@/components/layout";
import { routes } from "@/config/routes";
import ProtectedRoute from "@/components/RoutesProtection/protectedRoute";
import PublicOnlyRoute from "@/components/RoutesProtection/publicOnlyRoute";

// Auth Pages
import Login from "@/pages/User/Login/login";
import Signup from "@/pages/User/Signup/signup";

// Main Pages
import Dashboard from "@/pages/User/Dashboard/index";
import ProjectDashboard from "@/Dashboards/ProjectDashboard/projectDashboard";
import ProjectCharterPage from "@/pages/ProjectLeader/ProjectCharter/index";
import Tasks from "@/pages/Tasks/tasks";
import TaskDetail from "@/pages/TaskDetails/taskDetails";
import Projects from "@/pages/User/MyProjects/myProjects";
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

// Create a wrapper component to extract projectId from URL params
const FormsTabWrapper = () => {
  const { projectId } = useParams<{ projectId: string }>();
  return <FormsTab projectId={projectId || ''} />;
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