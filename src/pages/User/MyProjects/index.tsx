// @/pages/User/MyProjects/index.tsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, LogIn } from "lucide-react";
import { toast } from "react-hot-toast";
import { getMyProjects, registerProject, getUserRoleInProject } from "@/services/pis.service";
import { getChannels } from "@/services/chat.service";
import { DashboardProject } from "@/pages/User/Dashboard/types";
import CreateProjectModal from "@/pages/User/Dashboard/CreateProjectModal/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/JoinProjectModal/joinProjectModal";
import { colors } from "@/pages/User/MyProjects/constants/colours";
import { useProjectData } from "@/hooks/useProjectData";
import ProjectCard from "@/pages/User/MyProjects/projectCard";
import EmptyState from "@/pages/User/MyProjects/emptyState";
import { ProjectsPageSkeleton } from "@/components/skeleton";

const MyProjects: React.FC = () => {
  const navigate = useNavigate();
  const activeView = localStorage.getItem("activeView") || "student";

  // State
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal states
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  // Fetch project data
  const { projectProgress, projectMembers, userRole, loading } =
    useProjectData(projects);

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const projectsRes = await getMyProjects();
      const projectData: DashboardProject[] = projectsRes.data.data || [];

      // Fetch user role for each project in parallel
      const projectsWithRoles = await Promise.all(
        projectData.map(async (project: any) => {
          try {
            const roleRes = await getUserRoleInProject(project.id);
            return { ...project, userRole: roleRes?.role || "" };
          } catch {
            return { ...project, userRole: "" };
          }
        })
      );

      // Filter projects based on activeView
      let filteredProjects: any[];
      if (activeView === "mentor") {
        filteredProjects = projectsWithRoles.filter((p: any) => {
          const roleStr = p.userRole?.toLowerCase() || "";
          return roleStr.includes("mentor") || roleStr.includes("advisor");
        });
      } else {
        filteredProjects = projectsWithRoles.filter((p: any) => {
          const roleStr = p.userRole?.toLowerCase() || "";
          return !roleStr.includes("mentor") && !roleStr.includes("advisor");
        });
      }

      setProjects(filteredProjects);
    } catch (err) {
      console.error("Failed to fetch projects", err);
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProjectSubmit = async () => {
    if (!teamName.trim() || !projectTitle.trim() || !projectCategory.trim())
      return;
    setIsCreating(true);
    try {
      await registerProject({
        Teamname: teamName,
        projectTitle,
        projectCategory,
      });
      getChannels().catch(() => {});
      setShowCreateModal(false);
      setTeamName("");
      setProjectTitle("");
      setProjectCategory("");
      await fetchProjects();
    } catch (err) {
      console.error(err);
      toast.error("Failed to create project");
    } finally {
      setIsCreating(false);
    }
  };

  // Group projects into Ongoing and Completed
  const ongoingProjects = projects.filter((p) => {
    const progress = projectProgress[p.id] ?? p.progress ?? 0;
    return progress < 100;
  });

  const completedProjects = projects.filter((p) => {
    const progress = projectProgress[p.id] ?? p.progress ?? 0;
    return progress === 100;
  });

  const renderActionButtons = () => (
    <div className="flex items-center gap-3">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowJoinModal(true)}
        className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2"
        style={{
          backgroundColor: "transparent",
          border: `1px solid ${colors.primary}`,
          color: colors.primary,
        }}
      >
        <LogIn className="w-4 h-4" /> Join Project
      </motion.button>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowCreateModal(true)}
        className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 text-white"
        style={{
          background: colors.gradientPrimary,
          boxShadow: `0 4px 12px ${colors.primary}30`,
        }}
      >
        <Plus className="w-4 h-4" /> New Project
      </motion.button>
    </div>
  );

  return (
    <div className="w-full px-3 pt-3 pb-4">
      <div className="relative">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 space-y-10"
        >
          {isLoading ? (
            <ProjectsPageSkeleton />
          ) : projects.length === 0 ? (
            <EmptyState
              onCreateClick={() => setShowCreateModal(true)}
              onJoinClick={() => setShowJoinModal(true)}
              hideActions={activeView === "mentor"}
            />
          ) : (
            <>
              {/* Ongoing Projects Section */}
              {ongoingProjects.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: colors.textPrimary }}>
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: colors.primary }} />
                      Ongoing Projects ({ongoingProjects.length})
                    </h2>
                    {activeView !== "mentor" && renderActionButtons()}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {ongoingProjects.map((project, index) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        index={index}
                        progress={
                          projectProgress[project.id] ?? project.progress ?? 0
                        }
                        members={projectMembers[project.id] || []}
                        role={userRole[project.id] || "Member"}
                        isLoadingProgress={loading[project.id]?.progress}
                        isLoadingMembers={loading[project.id]?.members}
                        isLoadingRole={loading[project.id]?.role}
                        onClick={() => navigate(`/projects/${project.id}`)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Completed Projects Section */}
              {completedProjects.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: colors.textPrimary }}>
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: colors.success }} />
                      Completed Projects ({completedProjects.length})
                    </h2>
                    {ongoingProjects.length === 0 && activeView !== "mentor" && renderActionButtons()}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {completedProjects.map((project, index) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        index={index}
                        progress={
                          projectProgress[project.id] ?? project.progress ?? 0
                        }
                        members={projectMembers[project.id] || []}
                        role={userRole[project.id] || "Member"}
                        isLoadingProgress={loading[project.id]?.progress}
                        isLoadingMembers={loading[project.id]?.members}
                        isLoadingRole={loading[project.id]?.role}
                        onClick={() => navigate(`/projects/${project.id}`)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>

      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        teamName={teamName}
        setTeamName={setTeamName}
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        projectCategory={projectCategory}
        setProjectCategory={setProjectCategory}
        isCreating={isCreating}
        setIsCreating={setIsCreating}
        handleCreateProjectSubmit={handleCreateProjectSubmit}
      />

      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        isJoining={isJoining}
        setIsJoining={setIsJoining}
        setUserHasProjects={fetchProjects}
      />
    </div>
  );
};

export default MyProjects;
