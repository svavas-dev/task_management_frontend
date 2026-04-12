// src/pages/User/Dashboard/index.tsx
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FolderKanban, CheckSquare, Bell } from "lucide-react";
import EmptyState from "@/pages/User/Dashboard/emptyState";
import LoadingState from "@/pages/User/Dashboard/loadingState";
import ProjectsSection from "@/pages/User/Dashboard/projectsSection";
import TaskStats from "@/pages/User/Dashboard/taskStats";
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

// ============ MOCK DATA ============

// Mock Join Requests - Sent by user to join projects
const MOCK_SENT_REQUESTS: JoinRequest[] = [
  {
    id: "req1",
    projectId: "proj1",
    projectTitle: "E-commerce Platform",
    projectName: "E-commerce Platform",
    Teamname: "Web Warriors",
    teamName: "Web Warriors",
    projectCategory: "Software",
    category: "Software",
    memberCount: 5,
    teamSize: 5,
    status: "pending",
    sentAt: "2024-01-10T10:30:00Z",
    createdAt: "2024-01-10T10:30:00Z",
    message:
      "I have 5 years of React experience and would love to contribute to your e-commerce platform.",
    userId: "user1",
    userName: "Alex Chen",
    userEmail: "alex.chen@example.com",
    requestedRole: "Frontend Developer",
  },
  {
    id: "req2",
    projectId: "proj2",
    projectTitle: "Smart Home System",
    projectName: "Smart Home System",
    Teamname: "IoT Innovators",
    teamName: "IoT Innovators",
    projectCategory: "IoT",
    category: "IoT",
    memberCount: 8,
    teamSize: 8,
    status: "accepted",
    sentAt: "2024-01-05T14:15:00Z",
    createdAt: "2024-01-05T14:15:00Z",
    message: "I specialize in embedded systems and IoT protocols.",
    userId: "user1",
    userName: "Alex Chen",
    userEmail: "alex.chen@example.com",
    requestedRole: "IoT Engineer",
  },
  {
    id: "req3",
    projectId: "proj3",
    projectTitle: "Mobile Banking App",
    projectName: "Mobile Banking App",
    Teamname: "FinTech Solutions",
    teamName: "FinTech Solutions",
    projectCategory: "Software",
    category: "Software",
    memberCount: 12,
    teamSize: 12,
    status: "rejected",
    sentAt: "2024-01-02T09:45:00Z",
    createdAt: "2024-01-02T09:45:00Z",
    message: "Experienced in React Native and secure payment integrations.",
    userId: "user1",
    userName: "Alex Chen",
    userEmail: "alex.chen@example.com",
    requestedRole: "Mobile Developer",
  },
];

// Color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  surface: "rgb(255, 253, 250)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
};

// ============ DASHBOARD COMPONENT ============

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [userHasProjects, setUserHasProjects] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  // Tab state
  const [activeTab, setActiveTab] = useState<
    "projects" | "tasks" | "notifications"
  >("projects");

  // Updated state types
  const [sentRequests, setSentRequests] = useState<JoinRequest[]>([]);
  const [selectedProject] = useState<DashboardProject | JoinRequest | null>(
    null,
  );
  const [selectedProjectType] = useState<"myProject" | "joinRequest">(
    "myProject",
  );
  const [showProjectDetails, setShowProjectDetails] = useState(false);

  // Tab configuration
  const tabs = [
    {
      id: "projects" as const,
      label: "My Projects",
      icon: <FolderKanban size={18} />,
      count: projects.length,
      color: colors.primary,
    },
    {
      id: "tasks" as const,
      label: "My Tasks",
      icon: <CheckSquare size={18} />,
      count: tasks.length,
      color: colors.success,
    },
    {
      id: "notifications" as const,
      label: "Notifications",
      icon: <Bell size={18} />,
      count: sentRequests.filter((req) => req.status === "pending").length,
      color: colors.warning,
    },
  ];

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

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);

        const [projectsRes, tasksRes] = await Promise.all([
          getMyProjects(),
          getMypersonalTasks(),
        ]);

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
        setSentRequests(MOCK_SENT_REQUESTS);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
        setTasks([]);
        setProjects([]);
        setUserHasProjects(false);
        setSentRequests([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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
    <div className="min-h-screen p-4 md:p-6">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-gradient-to-r from-[#8B4513]/5 to-[#D2691E]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-gradient-to-r from-[#228B22]/5 to-[#32CD32]/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Tab Navigation */}
        <div className="mb-6">
          <div
            className="inline-flex p-1 rounded-xl"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 4px 12px ${colors.shadow}`,
            }}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="relative flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all"
                  style={{
                    backgroundColor: isActive
                      ? `${tab.color}10`
                      : "transparent",
                    color: isActive ? tab.color : colors.textSecondary,
                  }}
                >
                  <div className="flex items-center gap-2">
                    {tab.icon}
                    <span className="text-sm">{tab.label}</span>
                  </div>
                  {tab.count > 0 && (
                    <span
                      className="px-1.5 py-0.5 text-xs rounded-full"
                      style={{
                        backgroundColor: isActive
                          ? tab.color
                          : `${colors.textTertiary}20`,
                        color: isActive ? colors.surface : colors.textTertiary,
                      }}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "projects" && (
              <ProjectsSection
                projects={projects}
                navigate={navigate}
                setShowCreateModal={setShowCreateModal}
                onProjectClick={handleProjectClick}
              />
            )}

            {activeTab === "tasks" && <TaskStats tasks={tasks} />}

            {activeTab === "notifications" && (
              <div>
                {/* You can add a simple notifications section here if needed */}
                <p>Notifications section - coming soon</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Project Details Modal - Now supports project and join request types */}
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
