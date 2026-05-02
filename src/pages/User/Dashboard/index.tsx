// @/pages/User/Dashboard/index.tsx
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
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
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
        setTasks([]);
        setProjects([]);
        setUserHasProjects(false);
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
        <TaskStats tasks={tasks} />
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