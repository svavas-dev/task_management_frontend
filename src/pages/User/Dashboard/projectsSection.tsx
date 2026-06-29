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

  const displayProjects = projects;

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
      <style>{`
        .carousel-no-scrollbar::-webkit-scrollbar {
          display: none !important;
        }
        .carousel-no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
      `}</style>

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2
            className="text-xl md:text-2xl font-extrabold tracking-tight"
            style={{ color: colors.textPrimary }}
          >
            Here's what you're building
          </h2>
          <p className="text-xs mt-0.5" style={{ color: colors.textSecondary }}>
            {projects.length} project{projects.length !== 1 ? "s" : ""} active in your pipeline
          </p>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ x: 2 }}
            onClick={() => navigate(routes.projects)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl transition-all text-xs font-bold shadow-sm"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textPrimary,
            }}
          >
            View All
            <ChevronRight
              className="w-3.5 h-3.5"
              style={{ color: colors.primary }}
            />
          </motion.button>
        </div>
      </div>

      {/* Project Slider - Scrollbar-free */}
      <div 
        className="flex flex-row overflow-x-auto gap-5 pt-4 pb-4 px-2 -mt-4 -mx-2 snap-x select-none carousel-no-scrollbar"
        style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
      >
        {displayProjects.map((project, index) => {
          const progress = projectProgress[project.id] ?? project.progress ?? 0;
          const members = projectMembers[project.id] || [];
          const role = userRole[project.id] || "Member";
          const isLoadingProgress = loading[project.id]?.progress;
          const isLoadingMembers = loading[project.id]?.members;
          const isLoadingRole = loading[project.id]?.role;

          return (
            <div 
              key={project.id || index} 
              className="w-[300px] md:w-[340px] snap-start flex-shrink-0"
            >
              <ProjectCard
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
            </div>
          );
        })}

        {/* Unconditional Add Project Card at the end */}
        <div className="w-[300px] md:w-[340px] snap-start flex-shrink-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: displayProjects.length * 0.05 }}
            whileHover={{ y: -4, scale: 1.01 }}
            onClick={() => setShowCreateModal(true)}
            className="relative cursor-pointer h-full"
          >
            <div
              className="rounded-2xl transition-all duration-300 flex flex-col items-center justify-center p-10 bg-white border border-dashed shadow-sm hover:shadow-md h-full"
              style={{
                borderColor: "rgba(45, 106, 79, 0.25)",
                height: "320px"
              }}
            >
              <motion.div
                whileHover={{ rotate: 90, scale: 1.1 }}
                transition={{ duration: 0.3 }}
                className="w-12 h-12 rounded-full flex items-center justify-center mb-3 bg-emerald-50 border border-emerald-100 shadow-sm"
              >
                <FolderPlus
                  className="w-5 h-5"
                  style={{ color: "#2D6A4F" }}
                />
              </motion.div>
              <h3
                className="text-sm font-extrabold mb-1"
                style={{ color: colors.textPrimary }}
              >
                New Project
              </h3>
              <p
                className="text-xs text-center mb-4"
                style={{ color: colors.textSecondary }}
              >
                Create & invite team
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-1.5 rounded-xl font-bold text-xs text-white shadow-sm"
                style={{
                  background: "linear-gradient(135deg, #2D6A4F, #1B4332)",
                }}
              >
                Create Project
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectsSection;
