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
import { getMyProjects, getUserRoleInProject, getProjectCharterVersions } from "@/services/pis.service";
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
  const [isMentorProfileComplete, setIsMentorProfileComplete] = useState<boolean>(true);
  const [showMentorProfileBanner, setShowMentorProfileBanner] = useState<boolean>(true);
  const [isMentorOrAdvisor, setIsMentorOrAdvisor] = useState<boolean>(false);
  const [pendingCharterProjects, setPendingCharterProjects] = useState<any[]>([]);
  const [showCharterBanner, setShowCharterBanner] = useState<boolean>(true);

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

      // Check if user is a mentor or advisor in any project
      const rawProjects = projectsRes.data?.data || projectsRes.data || [];
      const allProjects = Array.isArray(rawProjects) ? rawProjects : [];
      
      const projectsWithRoles = await Promise.all(
        allProjects.map(async (project: any) => {
          try {
            const projectId = project.id || project._id;
            const roleRes = await getUserRoleInProject(projectId);
            return { ...project, userRole: roleRes?.role || "" };
          } catch {
            return { ...project, userRole: "" };
          }
        })
      );
      
      const mentorOrAdvisorProjects = projectsWithRoles.filter(p => {
        const roleStr = p.userRole?.toLowerCase() || "";
        return roleStr.includes("mentor") || roleStr.includes("advisor");
      });
      
      const hasMentorOrAdvisorRole = mentorOrAdvisorProjects.length > 0;
      setIsMentorOrAdvisor(hasMentorOrAdvisorRole);

      const pendingApprovals: any[] = [];
      if (hasMentorOrAdvisorRole) {
        await Promise.all(
          mentorOrAdvisorProjects.map(async (p: any) => {
            try {
              const pid = p.id || p._id;
              const res = await getProjectCharterVersions(pid);
              const versions = res.data?.versions || [];
              const hasSubmitted = versions.some((v: any) => v.validationStatus === "SUBMITTED");
              if (hasSubmitted) {
                pendingApprovals.push(p);
              }
            } catch (err) {
              console.error("Failed to check charter versions for dashboard:", err);
            }
          })
        );
      }
      setPendingCharterProjects(pendingApprovals);

      if (hasMentorOrAdvisorRole) {
        const isMentorComplete = !!(
          profileRes &&
          profileRes.Firstname &&
          profileRes.lastname &&
          profileRes.username &&
          profileRes.country &&
          profileRes.pincode &&
          profileRes.institute &&
          profileRes.course
        );
        setIsMentorProfileComplete(isMentorComplete);

        if (!isMentorComplete) {
          const lastAlert = localStorage.getItem("lastMentorProfileAlertToastTime");
          const now = Date.now();
          if (!lastAlert || (now - Number(lastAlert) > 24 * 60 * 60 * 1000)) {
            toast.error("Action Required: Please complete your Mentor/Advisor profile to enable all features.", {
              id: "mentor-profile-completion-toast",
              duration: 6000,
            });
            localStorage.setItem("lastMentorProfileAlertToastTime", String(now));
          }
        }
      } else {
        setIsMentorProfileComplete(true);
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
        isProfileComplete={isProfileComplete}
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

        {/* Mentor/Advisor Profile Completion Banner */}
        {showMentorProfileBanner && isMentorOrAdvisor && !isMentorProfileComplete && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest(".dismiss-btn")) {
                return;
              }
              navigate(`${routes.profile}?view=mentor`);
            }}
            className="mb-6 p-4 rounded-xl flex items-center justify-between shadow-md relative overflow-hidden cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #8B5A2B, #C66B3D)",
              color: "white",
              border: "1px solid rgba(139, 90, 43, 0.2)"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/10 flex-shrink-0">
                <UserIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-sm">Complete Your Professional Profile</h4>
                <p className="text-xs text-white/90 mt-0.5">
                  Please complete your Mentor/Advisor credentials to enable full access to all advisory features.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(`${routes.profile}?view=mentor`)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#8B5A2B] hover:bg-white/90 transition-colors shadow-sm"
              >
                Go to Profile
              </button>
              <button
                onClick={() => setShowMentorProfileBanner(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors dismiss-btn"
                title="Dismiss"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Pending Charter Reviews Banner */}
        {pendingCharterProjects.length > 0 && showCharterBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl flex items-center justify-between shadow-md relative overflow-hidden cursor-pointer border text-left"
            style={{
              background: "linear-gradient(135deg, #2C1810, #8B5A2B)",
              color: "white",
              borderColor: "rgba(139, 90, 43, 0.2)"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/10 flex-shrink-0 animate-pulse">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Charter Review Pending Approval</h4>
                <p className="text-xs text-white/90 mt-0.5">
                  You have {pendingCharterProjects.length} charter review request(s) awaiting your feedback/approval.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  const firstProj = pendingCharterProjects[0];
                  navigate(`/projects/${firstProj.id || firstProj._id}?tab=charter`);
                }}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#2C1810] hover:bg-white/90 transition-colors shadow-sm"
              >
                Review First Document
              </button>
              <button
                onClick={() => setShowCharterBanner(false)}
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