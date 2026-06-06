// @/pages/User/Dashboard/projectsSection.tsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FolderPlus, ChevronRight, ArrowRight } from "lucide-react";
import { ProjectsSectionProps } from "@/pages/User/Dashboard/types";
import ProjectCard from "@/pages/User/MyProjects/projectCard";
import { routes } from "@/config/routes";
import { getProjectProgress } from "@/services/tms.service";
import { getallprojectmembers } from "@/services/pis.service";
import { getUserRoleInProject } from "@/services/pis.service";

// YOUR GORGEOUS cream/beige color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
};

interface Member {
  id: string;
  name: string;
  email?: string;
  role?: string;
}

const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  navigate,
  setShowCreateModal,
  onProjectClick,
}) => {
  const [projectProgress, setProjectProgress] = useState<
    Record<string, number>
  >({});
  const [projectMembers, setProjectMembers] = useState<
    Record<string, Member[]>
  >({});
  const [userRole, setUserRole] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<
    Record<string, { progress: boolean; members: boolean; role: boolean }>
  >({});


  const currentUserId = localStorage.getItem("userId") || "current-user";

  useEffect(() => {
    const fetchProjectData = async () => {
      for (const project of projects) {
        try {
          setLoading((prev) => ({
            ...prev,
            [project.id]: { ...prev[project.id], progress: true },
          }));
          const progressRes = await getProjectProgress(project.id);
          setProjectProgress((prev) => ({
            ...prev,
            [project.id]: progressRes.data?.overallProgress || 0,
          }));
        } catch (error) {
          console.error(
            `Failed to fetch progress for project ${project.id}:`,
            error,
          );
          setProjectProgress((prev) => ({ ...prev, [project.id]: 0 }));
        } finally {
          setLoading((prev) => ({
            ...prev,
            [project.id]: { ...prev[project.id], progress: false },
          }));
        }

        try {
          setLoading((prev) => ({
            ...prev,
            [project.id]: { ...prev[project.id], members: true },
          }));
          const members = await getallprojectmembers(project.id);
          setProjectMembers((prev) => ({ ...prev, [project.id]: members }));
        } catch (error) {
          console.error(
            `Failed to fetch members for project ${project.id}:`,
            error,
          );
          setProjectMembers((prev) => ({ ...prev, [project.id]: [] }));
        } finally {
          setLoading((prev) => ({
            ...prev,
            [project.id]: { ...prev[project.id], members: false },
          }));
        }

        try {
          setLoading((prev) => ({
            ...prev,
            [project.id]: { ...prev[project.id], role: true },
          }));
          const roleRes = await getUserRoleInProject(project.id);
          const role = roleRes.role;
          setUserRole((prev) => ({ ...prev, [project.id]: role }));
        } catch (error) {
          console.error(
            `Failed to fetch user role for project ${project.id}:`,
            error,
          );
          setUserRole((prev) => ({ ...prev, [project.id]: "Member" }));
        } finally {
          setLoading((prev) => ({
            ...prev,
            [project.id]: { ...prev[project.id], role: false },
          }));
        }
      }
    };

    if (projects.length > 0) {
      fetchProjectData();
    }
  }, [projects, currentUserId]);

  const displayProjects = projects.slice(0, 3);

  if (displayProjects.length === 0) {
    return (
      <div className="relative">
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => setShowCreateModal(true)}
          className="group relative overflow-hidden rounded-xl p-5 w-full"
          style={{
            backgroundColor: colors.surface,
            border: `2px dashed ${colors.border}`,
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center transition-all group-hover:scale-110"
                style={{
                  background: colors.gradientLight,
                }}
              >
                <FolderPlus
                  className="w-6 h-6"
                  style={{ color: colors.primary }}
                />
              </div>
              <div className="text-left">
                <h3
                  className="font-semibold text-base"
                  style={{ color: colors.textPrimary }}
                >
                  Start Your First Project
                </h3>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  Create a project to begin collaborating
                </p>
              </div>
            </div>
            <ArrowRight
              className="w-5 h-5 transition-transform group-hover:translate-x-1"
              style={{ color: colors.primary }}
            />
          </div>
        </motion.button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2
            className="text-2xl font-bold"
            style={{ color: colors.textPrimary }}
          >
            Active Projects
          </h2>
          <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
            {projects.length} project{projects.length !== 1 ? "s" : ""}
          </p>
        </div>

        {projects.length > 3 && (
          <motion.button
            whileHover={{ x: 2 }}
            onClick={() => navigate(routes.projects)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg transition-all text-sm"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textPrimary,
            }}
          >
            View All
            <ChevronRight
              className="w-4 h-4"
              style={{ color: colors.primary }}
            />
          </motion.button>
        )}
      </div>

      {/* Project Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayProjects.map((project, index) => {
          const progress = projectProgress[project.id] ?? project.progress ?? 0;
          const members = projectMembers[project.id] || [];
          const role = userRole[project.id] || "Member";
          const isLoadingProgress = loading[project.id]?.progress;
          const isLoadingMembers = loading[project.id]?.members;
          const isLoadingRole = loading[project.id]?.role;

          return (
            <ProjectCard
              key={project.id || index}
              project={project}
              index={index}
              progress={progress}
              members={members}
              role={role}
              isLoadingProgress={isLoadingProgress}
              isLoadingMembers={isLoadingMembers}
              isLoadingRole={isLoadingRole}
              onClick={() => onProjectClick(project)}
            />
          );
        })}

        {/* Add Project Card */}
        {displayProjects.length < 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: displayProjects.length * 0.05 }}
            whileHover={{ y: -2 }}
            onClick={() => setShowCreateModal(true)}
            className="relative cursor-pointer"
          >
            <div
              className="rounded-xl transition-all duration-300 flex flex-col items-center justify-center p-12"
              style={{
                backgroundColor: colors.gradientLight,
                border: `2px dashed ${colors.border}`,
                boxShadow: `0 2px 8px ${colors.shadow}`,
              }}
            >
              <motion.div
                whileHover={{ zoom: 1.1 }}
                transition={{ duration: 0.3 }}
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-3"
                style={{
                  background: colors.gradientLight,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <FolderPlus
                  className="w-7 h-7"
                  style={{ color: colors.primary }}
                />
              </motion.div>
              <h3
                className="text-base font-bold mb-1.5"
                style={{ color: colors.textPrimary }}
              >
                New Project
              </h3>
              <p
                className="text-sm text-center mb-4"
                style={{ color: colors.textSecondary }}
              >
                Create & invite team
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-4 py-1.5 rounded-lg font-medium text-sm"
                style={{
                  background: colors.gradientPrimary,
                  color: "white",
                }}
              >
                Start
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default ProjectsSection;
