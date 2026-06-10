// @/pages/User/Dashboard/index.tsx
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { User as UserIcon, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { routes, getDashboardRouteByRole } from "@/config/routes";
import { useAuth } from "@/hooks/useAuth";
import { getMyProfile } from "@/services/auth.service";
import EmptyState from "@/pages/User/Dashboard/emptyState";
import LoadingState from "@/pages/User/Dashboard/loadingState";
import ProjectsSection from "@/pages/User/Dashboard/projectsSection";
import TaskStats from "@/pages/User/Dashboard/TasksStatus/index";
import CreateProjectModal from "@/pages/User/Dashboard/CreateProjectModal/index";
import JoinProjectModal from "@/pages/User/Dashboard/JoinProjectModal/index";
import ProjectDetailsModal from "@/pages/User/Dashboard/projectDetailsModal";
import { getMyProjects } from "@/services/pis.service";
import { getMypersonalTasks } from "@/services/tms.service";
import {
  DashboardProject,
  JoinRequest,
  Task,
  ApiTask,
} from "@/pages/User/Dashboard/types";

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();

  useEffect(() => {
    if (auth.user?.role) {
      const dest = getDashboardRouteByRole(auth.user.role, auth.user.category);
      if (dest !== "/user-dashboard") {
        navigate(dest, { replace: true });
      }
    }
  }, [auth.user, navigate]);

  const [isLoading, setIsLoading] = useState(true);
  const [userHasProjects, setUserHasProjects] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedProject] = useState<DashboardProject | JoinRequest | null>(null);
  const [selectedProjectType] = useState<"myProject" | "joinRequest">("myProject");
  const [showProjectDetails, setShowProjectDetails] = useState(false);

  // Profile completion status
  const [isProfileComplete, setIsProfileComplete] = useState<boolean>(true);
  const [showProfileBanner, setShowProfileBanner] = useState<boolean>(true);

  const handleProjectClick = useCallback(
    (project: DashboardProject) => {
      navigate(`/projects/${project.id}`);
    },
    [navigate],
  );

  const refreshProjects = useCallback(async () => {
    try {
      console.log("=== refreshProjects START ===");
      console.log("Fetching projects from API...");
      const projectsRes = await getMyProjects();
      console.log("API Response:", projectsRes);

      const projectData: DashboardProject[] = projectsRes.data.data || [];
      console.log("Raw project data:", projectData);

      const normalizedData = projectData.map((project) => ({
        ...project,
        memberCount:
          typeof project.memberCount === "number" ? project.memberCount : 1,
        progress: Math.floor(Math.random() * 100) + 1,
      }));

      console.log("Normalized data:", normalizedData);
      console.log(
        "Setting projects state with",
        normalizedData.length,
        "projects",
      );

      setProjects(normalizedData);
      const hasProjects = normalizedData.length > 0;
      setUserHasProjects(hasProjects);

      console.log("userHasProjects set to:", hasProjects);
      console.log("=== refreshProjects END ===");
    } catch (err) {
      console.error("Failed to refresh projects", err);
    }
  }, []);

  const fetchDashboardData = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setIsLoading(true);

      const [projectsRes, tasksRes, profileRes] = await Promise.all([
        getMyProjects(),
        getMypersonalTasks(),
        getMyProfile().catch(() => null),
      ]);

      // ============ PROFILE CHECK ============
      const isComplete = !!(
        profileRes &&
        profileRes.Firstname &&
        profileRes.lastname &&
        profileRes.username &&
        profileRes.country &&
        profileRes.institute &&
        profileRes.course
      );
      setIsProfileComplete(isComplete);
      localStorage.setItem("profileCompleteStatus", isComplete ? "complete" : "incomplete");

      if (!isComplete) {
        const lastAlert = localStorage.getItem("lastProfileAlertToastTime");
        const now = Date.now();
        if (!lastAlert || (now - Number(lastAlert) > 24 * 60 * 60 * 1000)) {
          toast.error("Action Required: Please complete your profile to enable all features.", {
            id: "profile-completion-toast",
            duration: 6000,
          });
          localStorage.setItem("lastProfileAlertToastTime", String(now));
        }
      }

      // ============ PROJECTS ============
      const projectData: DashboardProject[] = projectsRes.data.data || [];
      const normalizedProjects = projectData.map((project) => ({
        ...project,
        memberCount:
          typeof project.memberCount === "number" ? project.memberCount : 1,
        progress: Math.floor(Math.random() * 100) + 1,
      }));

      setProjects(normalizedProjects);
      setUserHasProjects(normalizedProjects.length > 0);

      // ============ TASKS ============
      const apiTasks: ApiTask[] = tasksRes.data.data || [];
      const formattedTasks: Task[] = apiTasks.map((task) => ({
        ...task,
        id: task.id,
        title: task.title,
        description: task.description || "",
        expectedOutcome: Array.isArray(task.expectedOutcome)
          ? task.expectedOutcome
          : [],
        status: (task.status?.toLowerCase() as Task["status"]) || "assigned",
        priority:
          (task.priority?.toLowerCase() as Task["priority"]) || "medium",
        assignee: "You",
        assigneeIds: [task.assigneeIds],
        startDate: task.startDate,
        deadline: task.deadline,
        duration: task.duration || 0,
        csfId: task.csfId || "",
        createdAt: task.createdAt,
        tags: task.tags || [],
      }));

      setTasks(formattedTasks);
    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
      setTasks([]);
      setProjects([]);
      setUserHasProjects(false);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(true);
  }, [fetchDashboardData]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (!userHasProjects) {
    return (
      <EmptyState
        setShowJoinModal={setShowJoinModal}
        setShowCreateModal={setShowCreateModal}
      />
    );
  }

  return (
    <div className="min-h-screen">
      <div className="px-3 pt-3 pb-4 relative">
        {/* Profile Completion Banner */}
        {showProfileBanner && !isProfileComplete && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest(".dismiss-btn")) {
                return;
              }
              navigate(routes.profile);
            }}
            className="mb-6 p-4 rounded-xl flex items-center justify-between shadow-md relative overflow-hidden cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #993300, #CC4400)",
              color: "white",
              border: "1px solid rgba(153, 51, 0, 0.2)"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/10 flex-shrink-0">
                <UserIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-sm">Complete Your Profile</h4>
                <p className="text-xs text-white/90 mt-0.5">
                  Please complete your profile to enable full access to all platform features.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(routes.profile)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#993300] hover:bg-white/90 transition-colors shadow-sm"
              >
                Go to Profile
              </button>
              <button
                onClick={() => setShowProfileBanner(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors dismiss-btn"
                title="Dismiss"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Projects Section - Compact Horizontal Cards */}
        <div className="mb-8">
          <ProjectsSection
            projects={projects}
            navigate={navigate}
            setShowCreateModal={setShowCreateModal}
            onProjectClick={handleProjectClick}
          />
        </div>

        {/* TaskStats Component - Rendered as is */}
        <TaskStats tasks={tasks} onRefreshTasks={fetchDashboardData} />
      </div>

      {/* Project Details Modal */}
      <ProjectDetailsModal
        project={selectedProject}
        isOpen={showProjectDetails}
        onClose={() => setShowProjectDetails(false)}
        type={selectedProjectType}
      />

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        setUserHasProjects={setUserHasProjects}
        refreshProjects={refreshProjects}
      />

      {/* Join Project Modal */}
      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        isJoining={isJoining}
        setIsJoining={setIsJoining}
        setUserHasProjects={setUserHasProjects}
      />
    </div>
  );
};

export default Dashboard;