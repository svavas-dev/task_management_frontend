// @/pages/User/MyProjects/projectCard.tsx

import React from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { colors } from "@/pages/User/MyProjects/constants/colours";
import {
  getCategoryIcon,
  getCategoryGradient,
} from "@/pages/User/MyProjects/utils/categoryHelpers";
import {
  getInitials,
  getAvatarColor,
} from "@/pages/User/MyProjects/utils/memberHelpers";
import { DashboardProject, Member } from "@/pages/User/MyProjects/types";

interface ProjectCardProps {
  project: DashboardProject;
  index: number;
  progress: number;
  members: Member[];
  role: string;
  isLoadingProgress?: boolean;
  isLoadingMembers?: boolean;
  isLoadingRole?: boolean;
  onClick: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  progress,
  members,
  role,
  isLoadingProgress,
  isLoadingMembers,
  isLoadingRole,
  onClick,
}) => {
  const CategoryIcon = getCategoryIcon(project.projectCategory);
  const categoryGradient = getCategoryGradient(project.projectCategory);
  const displayMembers = members.slice(0, 3);
  const isTeamMember = role.toUpperCase() === "MEMBER";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -6, boxShadow: `0 16px 32px ${colors.shadowStrong}` }}
      onClick={onClick}
      className="group relative rounded-[2rem] p-6 hover:shadow-xl transition-all cursor-pointer border shadow-sm flex flex-col justify-between"
      style={{
        backgroundColor: colors.cardBg,
        borderColor: "rgba(139, 105, 73, 0.2)"
      }}
    >
      <div>
        {/* Header Section */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 
              className="font-extrabold text-base line-clamp-1 group-hover:translate-x-0.5 transition-transform" 
              style={{ color: colors.textPrimary }}
            >
              {project.projectTitle || "Untitled Project"}
            </h3>
            <p className="text-[10px] font-bold mt-1" style={{ color: colors.textSecondary }}>
              {String(project.Teamname || project.teamName || "Unassigned Team")}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <span 
              className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border"
              style={{
                backgroundColor: colors.surface,
                color: role.toLowerCase() === "leader" ? colors.warning : colors.textSecondary,
                borderColor: role.toLowerCase() === "leader" ? `${colors.warning}40` : "rgba(139, 105, 73, 0.15)"
              }}
            >
              {isLoadingRole ? "..." : role}
            </span>
          </div>
        </div>

        {/* Progress & Status Section */}
        <div className="mb-5 space-y-2">
          <div className="flex justify-between text-[10px] font-extrabold">
            <span style={{ color: colors.textSecondary }}>Project Progress</span>
            <span style={{ color: colors.textPrimary }}>{isLoadingProgress ? "..." : `${Math.round(progress)}%`}</span>
          </div>
          <div className="w-full rounded-full h-2 bg-gray-200/60 shadow-inner overflow-hidden relative">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${isLoadingProgress ? 0 : progress}%` }}
              transition={{ duration: 0.8 }}
              className="h-2 rounded-full" 
              style={{ background: categoryGradient || colors.gradientPrimary }}
            />
          </div>
        </div>

        {/* Details 2-Column Grid */}
        <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold tracking-tight mb-5">
          {/* Column 1: Category Info */}
          <div className="p-3 rounded-xl bg-white border border-gray-100/80 shadow-sm flex items-center gap-2.5">
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white flex-shrink-0 animate-none"
              style={{ background: categoryGradient }}
            >
              <CategoryIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[8px] text-gray-400 font-extrabold">NIC Code</p>
              <p className="text-[10px] truncate text-gray-700 font-bold">{project.projectCategory || "General"}</p>
            </div>
          </div>

          {/* Column 2: Collaborators */}
          <div className="p-3 rounded-xl bg-white border border-gray-100/80 shadow-sm flex flex-col justify-center">
            <p className="text-[8px] text-gray-400 font-extrabold mb-1">Team Members</p>
            <div className="flex items-center gap-1.5">
              <div className="flex -space-x-1.5 overflow-hidden">
                {isLoadingMembers ? (
                  <div className="w-5 h-5 rounded-full bg-gray-200 animate-pulse" />
                ) : (
                  displayMembers.map((member, i) => (
                    <div
                      key={member.id || i}
                      className="w-5 h-5 rounded-full border flex items-center justify-center text-[8px] font-black text-white"
                      style={{
                        backgroundColor: getAvatarColor(member.name, i),
                        borderColor: "#FFF"
                      }}
                      title={member.name}
                    >
                      {getInitials(member.name)}
                    </div>
                  ))
                )}
                {members.length > 3 && (
                  <div className="w-5 h-5 rounded-full border bg-gray-50 flex items-center justify-center text-[7px] font-bold text-gray-500" style={{ borderColor: "#FFF" }}>
                    +{members.length - 3}
                  </div>
                )}
              </div>
              <span className="text-[9px] text-gray-500 font-bold">
                {isLoadingMembers ? "..." : `${members.length}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div 
        className="flex items-center justify-between pt-3" 
        style={{ borderTop: `1px solid ${colors.divider}` }}
      >
        <div className="flex items-center gap-2">
          <div className="relative">
            <div
              className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"
            />
            <div
              className="absolute -inset-1 rounded-full bg-emerald-500 animate-ping opacity-25"
            />
          </div>
          <span
            className="text-xs font-bold text-emerald-600"
          >
            Active
          </span>
        </div>

        <motion.div
          whileHover={{ x: 2 }}
          className="text-xs font-black flex items-center gap-1 transition-transform"
          style={{ color: colors.primary }}
        >
          {isTeamMember ? "View Project" : "Details"}
          <ChevronRight className="w-3.5 h-3.5" />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ProjectCard;
