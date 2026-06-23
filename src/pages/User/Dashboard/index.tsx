// @/pages/User/Dashboard/index.tsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { User as UserIcon, X, PenTool, CheckCircle, Clock, Play, Pause, RotateCcw, Plus, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { routes, getDashboardRouteByRole } from "@/config/routes";
import { useAuth } from "@/hooks/useAuth";
import { getMyProfile } from "@/services/auth.service";
import EmptyState from "@/pages/User/Dashboard/emptyState";
import LoadingState from "@/pages/User/Dashboard/loadingState";
import ProjectsSection from "@/pages/User/Dashboard/projectsSection";
import CreateProjectModal from "@/pages/User/Dashboard/CreateProjectModal/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/JoinProjectModal/index";
import ProjectDetailsModal from "@/pages/User/Dashboard/projectDetailsModal";
import { getMyProjects, getUserRoleInProject, getProjectCharterVersions } from "@/services/pis.service";
import { getMypersonalTasks, performTaskAction } from "@/services/tms.service";
import {
  DashboardProject,
  JoinRequest,
  Task,
  ApiTask,
} from "@/pages/User/Dashboard/types";

// Clean White & Brand Theme (matching Project Member Dashboard)
const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",
  secondary: "#B45309",
  tertiary: "#D97706",
  background: "#F9FAFB",
  surface: "#FFFFFF",
  cardBg: "#FFFFFF",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",
  textLight: "#D1D5DB",
  accentWarm: "#F59E0B",
  accentCool: "#6B7280",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  border: "#E5E7EB",
  divider: "#F3F4F6",
  shadow: "rgba(0, 0, 0, 0.05)",
  shadowStrong: "rgba(0, 0, 0, 0.1)",
  highlight: "rgba(153, 51, 0, 0.04)",
  gradientPrimary:
    "linear-gradient(135deg, #993300 0%, #CC4400 100%)",
  gradientSecondary:
    "linear-gradient(135deg, #CC4400 0%, #993300 100%)",
  gradientLight:
    "linear-gradient(to right, rgba(153, 51, 0, 0.03), rgba(204, 68, 0, 0.03))",
};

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

  // Personalization & Scratchpad State
  const [notes, setNotes] = useState<string>(() => {
    return localStorage.getItem("dashboard_private_notes") || "";
  });

  useEffect(() => {
    localStorage.setItem("dashboard_private_notes", notes);
  }, [notes]);

  // Pomodoro State
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [pomodoroRunning, setPomodoroRunning] = useState<boolean>(false);
  const [isBreak, setIsBreak] = useState<boolean>(false);

  // Daily Micro-Goals Checklist State
  const [microGoals, setMicroGoals] = useState<Array<{ id: string; text: string; completed: boolean }>>(() => {
    const saved = localStorage.getItem("dashboard_micro_goals");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // use fallback below
      }
    }
    return [
      { id: "1", text: "Check assigned focus tasks", completed: false },
      { id: "2", text: "Review active project comments", completed: false },
      { id: "3", text: "Spend 25m on deep coding focus", completed: false },
    ];
  });
  const [newGoalText, setNewGoalText] = useState("");

  useEffect(() => {
    localStorage.setItem("dashboard_micro_goals", JSON.stringify(microGoals));
  }, [microGoals]);

  // Pomodoro Effect Timer
  useEffect(() => {
    let timer: any = null;
    if (pomodoroRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setPomodoroRunning(false);
      const nextMode = !isBreak;
      setIsBreak(nextMode);
      setTimeLeft(nextMode ? 5 * 60 : 25 * 60);
      toast.success(nextMode ? "Focus session complete! Time for a short break." : "Break complete! Let's get back to focus.");
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [pomodoroRunning, timeLeft, isBreak]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    const newGoal = {
      id: Date.now().toString(),
      text: newGoalText.trim(),
      completed: false,
    };
    setMicroGoals((prev) => [...prev, newGoal]);
    setNewGoalText("");
  };

  const toggleGoal = (id: string) => {
    setMicroGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, completed: !g.completed } : g))
    );
  };

  const deleteGoal = (id: string) => {
    setMicroGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const clearCompletedGoals = () => {
    setMicroGoals((prev) => prev.filter((g) => !g.completed));
  };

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

  // Eisenhower quadrant mapping helper
  const getEisenhowerQuadrant = useCallback((task: Task) => {
    const isImportant = task.priority === "high" || (task.priority as string) === "critical";
    
    let isUrgent = false;
    if (task.deadline) {
      const deadlineDate = new Date(task.deadline);
      if (!isNaN(deadlineDate.getTime())) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const targetDate = new Date(deadlineDate);
        targetDate.setHours(0, 0, 0, 0);
        
        // Difference in days
        const diffTime = targetDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // Overdue or due within 2 days
        if (diffDays <= 2) {
          isUrgent = true;
        }
      }
    }

    if (isImportant && isUrgent) {
      return {
        id: 1,
        name: "Q1",
        label: "Q1: Urgent & Important",
        action: "Do First",
        colorClass: "bg-red-50 text-red-700 border border-red-200"
      };
    } else if (isImportant && !isUrgent) {
      return {
        id: 2,
        name: "Q2",
        label: "Q2: Important, Not Urgent",
        action: "Schedule",
        colorClass: "bg-amber-50 text-amber-700 border border-amber-200"
      };
    } else if (!isImportant && isUrgent) {
      return {
        id: 3,
        name: "Q3",
        label: "Q3: Urgent, Not Important",
        action: "Delegate",
        colorClass: "bg-orange-50 text-orange-700 border border-orange-200"
      };
    } else {
      return {
        id: 4,
        name: "Q4",
        label: "Q4: Not Urgent & Not Important",
        action: "Delete",
        colorClass: "bg-gray-50 text-gray-700 border border-gray-200"
      };
    }
  }, []);

  const focusTasks = useMemo(() => {
    const activeTasks = tasks.filter(t => 
      t.status === "in-progress" || t.status === "accepted" || t.status === "assigned"
    );
    if (activeTasks.length === 0) return [];
    
    const mapped = activeTasks.map(task => ({
      task,
      quadrant: getEisenhowerQuadrant(task)
    }));

    return mapped.sort((a, b) => {
      // 1. Quadrant ID: Q1 (1) > Q2 (2) > Q3 (3) > Q4 (4)
      if (a.quadrant.id !== b.quadrant.id) {
        return a.quadrant.id - b.quadrant.id;
      }

      // 2. Deadline: closest first
      const dateA = new Date(a.task.deadline).getTime();
      const dateB = new Date(b.task.deadline).getTime();
      const isAValid = !isNaN(dateA);
      const isBValid = !isNaN(dateB);
      if (isAValid && !isBValid) return -1;
      if (!isAValid && isBValid) return 1;
      if (isAValid && isBValid && dateA !== dateB) {
        return dateA - dateB;
      }

      // 3. Status weight: in-progress > accepted > assigned
      const statusWeight = { "in-progress": 3, "accepted": 2, "assigned": 1 };
      const weightA = statusWeight[a.task.status as keyof typeof statusWeight] || 0;
      const weightB = statusWeight[b.task.status as keyof typeof statusWeight] || 0;
      return weightB - weightA;
    }).slice(0, 5); // Display up to 5 focus tasks
  }, [tasks, getEisenhowerQuadrant]);

  const handleFocusTaskAction = async (task: Task, action: string) => {
    try {
      setIsLoading(true);
      await performTaskAction(task.id, action, {});
      toast.success("Task status updated!");
      await fetchDashboardData(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update task status.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (!userHasProjects) {
    return (
      <EmptyState
        setShowJoinModal={setShowJoinModal}
        setShowCreateModal={setShowCreateModal}
        isProfileComplete={isProfileComplete}
        setUserHasProjects={setUserHasProjects}
        refreshProjects={refreshProjects}
      />
    );
  }

  const hasAnyBanner = (!isProfileComplete && showProfileBanner) || 
                       (isMentorOrAdvisor && !isMentorProfileComplete && showMentorProfileBanner) || 
                       (pendingCharterProjects.length > 0 && showCharterBanner);

  return (
    <div className="min-h-screen">
      <div className={`px-3 ${hasAnyBanner ? "pt-3" : "pt-0"} pb-4 relative`}>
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

        {/* Focus Task & Scratchpad Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Today's Focus Task Card */}
          <div className="md:col-span-2 rounded-2xl p-5 border flex flex-col bg-white shadow-sm min-h-[200px]" style={{ borderColor: colors.border }}>
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2" style={{ color: colors.primary }}>
                <Clock className="w-4 h-4" style={{ color: colors.primaryLight }} /> Focus Queue for Today
              </h4>
              <span className="text-[10px] font-semibold" style={{ color: colors.textSecondary }}>
                {focusTasks.length} task{focusTasks.length !== 1 ? "s" : ""} pending focus
              </span>
            </div>



            {focusTasks.length > 0 ? (
              <div className="space-y-3 overflow-y-auto pr-1 flex-1">
                {focusTasks.map(({ task, quadrant }, i) => (
                  <div 
                    key={task.id || i} 
                    onClick={() => {
                      navigate(`/projects/${task.projectId}?tab=tasks&taskId=${task.id}`);
                    }}
                    className="p-3.5 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white hover:bg-gray-50 hover:shadow-sm transition-all duration-200 cursor-pointer" 
                    style={{ borderColor: colors.border }}
                  >
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-bold text-sm truncate max-w-[200px] md:max-w-[280px]" style={{ color: colors.textPrimary }}>
                          {task.title}
                        </h3>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-extrabold uppercase tracking-wide ${quadrant.colorClass}`}>
                          {quadrant.action}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wide bg-gray-100/80 text-gray-600 border border-gray-200/50">
                          {task.status}
                        </span>
                      </div>
                      <p className="text-[11px] line-clamp-1" style={{ color: colors.textSecondary }}>
                        {task.description || "No description provided."}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-400">
                        <Clock className="w-3.5 h-3.5" style={{ color: colors.primaryLight }} />
                        <span className="font-semibold">Due: {new Date(task.deadline).toLocaleDateString()}</span>
                        {task.tags && task.tags.length > 0 && (
                          <span className="truncate">
                            | {task.tags.slice(0, 2).map(t => `#${t}`).join(' ')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 flex-shrink-0 self-end sm:self-center">
                      {task.status === "assigned" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFocusTaskAction(task, "ACCEPT_TASK");
                          }}
                          className="px-3 py-1.5 rounded-lg text-[10px] font-bold text-white transition-all hover:scale-105"
                          style={{ background: colors.gradientPrimary }}
                        >
                          Accept
                        </button>
                      )}
                      {task.status === "accepted" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFocusTaskAction(task, "START_WORK");
                          }}
                          className="px-3 py-1.5 rounded-lg text-[10px] font-bold text-white transition-all hover:scale-105"
                          style={{ background: "linear-gradient(135deg, #10B981, #059669)" }}
                        >
                          Start
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center bg-gray-50 border border-dashed rounded-xl flex-grow flex flex-col justify-center" style={{ borderColor: colors.border }}>
                <CheckCircle className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
                <p className="text-xs font-bold" style={{ color: colors.textPrimary }}>All focus tasks completed!</p>
                <p className="text-[10px] mt-1" style={{ color: colors.textTertiary }}>You're fully up to date on today's goals.</p>
              </div>
            )}
          </div>

          {/* Right Column: Scratchpad, Pomodoro and Checklist */}
          <div className="flex flex-col gap-6">
            {/* Private Notepad Card */}
            <div
              className="rounded-2xl p-5 border flex flex-col justify-between bg-white shadow-sm min-h-[200px]"
              style={{ borderColor: colors.border }}
            >
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2" style={{ color: colors.primary }}>
                  <PenTool className="w-4 h-4" style={{ color: colors.primaryLight }} /> Private Notepad
                </h4>
                <span className="text-[10px]" style={{ color: colors.textTertiary }}>Auto-saves locally</span>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Jot down quick thoughts, temporary checklists, or scrap notes..."
                className="w-full flex-grow text-xs p-2.5 rounded-xl border border-dashed resize-none focus:outline-none focus:ring-1"
                style={{
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                  height: "120px"
                }}
              />
            </div>

            {/* Pomodoro Timer */}
            <div 
              className="rounded-2xl p-5 border flex flex-col bg-white shadow-sm"
              style={{ borderColor: colors.border }}
            >
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2" style={{ color: colors.primary }}>
                  <Clock className="w-4 h-4 animate-pulse" style={{ color: colors.primaryLight }} /> Focus Timer
                </h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{
                  backgroundColor: isBreak ? "rgba(16, 185, 129, 0.1)" : "rgba(153, 51, 0, 0.08)",
                  color: isBreak ? colors.success : colors.primary
                }}>
                  {isBreak ? "Break Mode" : "Focus Mode"}
                </span>
              </div>

              <div className="flex flex-col items-center py-3">
                <div className="text-3xl font-extrabold tracking-widest mb-3 select-none" style={{ color: colors.textPrimary }}>
                  {formatTime(timeLeft)}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPomodoroRunning(!pomodoroRunning)}
                    className="p-2 rounded-xl text-white transition-all hover:scale-105 shadow-sm"
                    style={{ background: pomodoroRunning ? "linear-gradient(135deg, #EF4444, #F59E0B)" : colors.gradientPrimary }}
                    title={pomodoroRunning ? "Pause" : "Start"}
                  >
                    {pomodoroRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => {
                      setPomodoroRunning(false);
                      setTimeLeft(isBreak ? 5 * 60 : 25 * 60);
                    }}
                    className="p-2 rounded-xl border transition-all hover:scale-105 bg-white shadow-sm"
                    style={{ borderColor: colors.border, color: colors.textPrimary }}
                    title="Reset"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setPomodoroRunning(false);
                      const nextMode = !isBreak;
                      setIsBreak(nextMode);
                      setTimeLeft(nextMode ? 5 * 60 : 25 * 60);
                    }}
                    className="text-[10px] px-3 py-2 rounded-xl border transition-all hover:scale-105 bg-white shadow-sm font-bold"
                    style={{ borderColor: colors.border, color: colors.textSecondary }}
                  >
                    Skip to {isBreak ? "Focus" : "Break"}
                  </button>
                </div>
              </div>
            </div>

            {/* Daily Micro-Goals */}
            <div 
              className="rounded-2xl p-5 border flex flex-col bg-white shadow-sm"
              style={{ borderColor: colors.border }}
            >
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2" style={{ color: colors.primary }}>
                  <CheckCircle className="w-4 h-4 text-emerald-600" /> Daily Focus Checklist
                </h4>
                {microGoals.some(g => g.completed) && (
                  <button 
                    onClick={clearCompletedGoals}
                    className="text-[9px] font-bold text-red-500 hover:text-red-600 hover:underline"
                  >
                    Clear Done
                  </button>
                )}
              </div>

              {/* Goals List */}
              <div className="space-y-2 max-h-[140px] overflow-y-auto mb-3 pr-1 scrollbar-thin">
                {microGoals.length > 0 ? (
                  microGoals.map((goal) => (
                    <div 
                      key={goal.id} 
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors"
                    >
                      <label className="flex items-center gap-2 cursor-pointer min-w-0 flex-grow">
                        <input
                          type="checkbox"
                          checked={goal.completed}
                          onChange={() => toggleGoal(goal.id)}
                          className="w-3.5 h-3.5 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 cursor-pointer"
                        />
                        <span className={`text-[11px] truncate select-none ${goal.completed ? "line-through text-gray-400 font-medium" : "text-gray-700 font-bold"}`}>
                          {goal.text}
                        </span>
                      </label>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-[10px] text-gray-400 italic">
                    No items for today. Add one below!
                  </div>
                )}
              </div>

              {/* Form to add custom goal */}
              <form onSubmit={handleAddGoal} className="flex gap-2">
                <input
                  type="text"
                  value={newGoalText}
                  onChange={(e) => setNewGoalText(e.target.value)}
                  placeholder="Add a daily micro-goal..."
                  className="flex-grow text-xs px-2.5 py-1.5 rounded-xl border focus:outline-none focus:ring-1 focus:ring-[#993300]"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary
                  }}
                  maxLength={50}
                />
                <button
                  type="submit"
                  className="p-1.5 rounded-xl text-white transition-all hover:scale-105 flex items-center justify-center animate-none"
                  style={{ background: colors.gradientPrimary }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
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