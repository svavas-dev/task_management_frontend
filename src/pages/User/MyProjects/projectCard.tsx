// @/pages/User/MyProjects/projectCard.tsx

import React from "react";
import { motion } from "framer-motion";
import { Users as UsersIcon, ChevronRight, Crown, User } from "lucide-react";
import { colors } from "@/pages/User/MyProjects/constants/colours";
import {
  getCategoryIcon,
  getCategoryColor,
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
  const categoryColor = getCategoryColor(project.projectCategory);
  const categoryGradient = getCategoryGradient(project.projectCategory);
  const displayMembers = members.slice(0, 3);
  const isTeamMember = role === "MEMBER";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -6, boxShadow: `0 16px 32px ${colors.shadowStrong}` }}
      onClick={onClick}
      className="group relative rounded-2xl cursor-pointer transition-all duration-300"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 4px 12px ${colors.shadow}`,
      }}
    >
      {/* Top Accent Bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
        style={{ background: categoryGradient, opacity: 0.8 }}
      />

      <div className="p-6">
        {/* Header Section */}
        <div className="flex items-start justify-between mb-4">
          {/* Icon with gradient background */}
          <div className="relative">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center shadow-md"
              style={{
                background: categoryGradient,
                boxShadow: `0 8px 16px ${categoryColor}30`,
              }}
            >
              <CategoryIcon className="w-7 h-7 text-white" />
            </div>

            {/* Role Badge */}
            {!isLoadingRole && (
              <div
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center shadow-md"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                {role.toLowerCase() === "leader" ? (
                  <Crown
                    className="w-3 h-3"
                    style={{ color: colors.warning }}
                  />
                ) : (
                  <User
                    className="w-3 h-3"
                    style={{ color: colors.textSecondary }}
                  />
                )}
              </div>
            )}
          </div>

          {/* Category Badge - Centered */}
          <div
            className="px-3 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider shadow-sm"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textSecondary,
              marginLeft: "auto",
              marginRight: "auto",
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
            }}
          >
            {project.projectCategory || "Project"}
          </div>

          {/* Role text */}
          <div
            className="px-2 py-1 rounded-md text-xs font-medium"
            style={{
              backgroundColor:
                role.toLowerCase() === "leader"
                  ? `${colors.warning}15`
                  : `${colors.textSecondary}10`,
              color:
                role.toLowerCase() === "leader"
                  ? colors.warning
                  : colors.textSecondary,
              border: `1px solid ${role.toLowerCase() === "leader" ? `${colors.warning}30` : colors.border}`,
            }}
          >
            {isLoadingRole ? "..." : role}
          </div>
        </div>

        {/* Title & Team */}
        <div className="mb-4">
          <h3
            className="text-lg font-bold mb-1.5 line-clamp-1 group-hover:translate-x-0.5 transition-transform"
            style={{ color: colors.textPrimary }}
          >
            {project.projectTitle || "Untitled Project"}
          </h3>
          <div className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded-md flex items-center justify-center"
              style={{ backgroundColor: `${colors.primary}10` }}
            >
              <UsersIcon
                className="w-3 h-3"
                style={{ color: colors.primary }}
              />
            </div>
            <span
              className="text-sm truncate"
              style={{ color: colors.textSecondary }}
            >
              {String(
                project.Teamname || project.teamName || "Unassigned Team",
              )}
            </span>
          </div>
        </div>

        {/* Progress Section */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span
              className="text-xs font-medium"
              style={{ color: colors.textTertiary }}
            >
              Overall Progress
            </span>
            <span
              className="text-sm font-bold"
              style={{ color: colors.primary }}
            >
              {isLoadingProgress ? "..." : `${Math.round(progress)}%`}
            </span>
          </div>
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: `${colors.primary}10` }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: isLoadingProgress ? 0 : `${progress}%` }}
              transition={{ duration: 1, delay: 0.2 + index * 0.1 }}
              className="h-full rounded-full"
              style={{ background: categoryGradient }}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between pt-3"
          style={{ borderTop: `1px solid ${colors.divider}` }}
        >
          {/* Members section - hidden for MEMBER */}
          {!isTeamMember && (
            <div className="flex items-center gap-1.5">
              <div className="flex -space-x-2">
                {isLoadingMembers ? (
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((_, i) => (
                      <div
                        key={i}
                        className="w-6 h-6 rounded-full border-2 animate-pulse"
                        style={{
                          backgroundColor: `${colors.primary}20`,
                          borderColor: colors.surface,
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <>
                    {displayMembers.length > 0 ? (
                      displayMembers.map((member, i) => (
                        <div
                          key={member.id || i}
                          className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[9px] font-bold"
                          style={{
                            backgroundColor: getAvatarColor(member.name, i),
                            borderColor: colors.surface,
                            color: "white",
                            zIndex: 3 - i,
                          }}
                          title={`${member.name}${member.role ? ` (${member.role})` : ""}`}
                        >
                          {getInitials(member.name)}
                        </div>
                      ))
                    ) : (
                      <div
                        className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[9px] font-medium"
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.textTertiary,
                        }}
                      >
                        0
                      </div>
                    )}

                    {!isLoadingMembers && members.length > 3 && (
                      <div
                        className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[9px] font-medium"
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.textSecondary,
                        }}
                      >
                        +{members.length - 3}
                      </div>
                    )}
                  </>
                )}
              </div>
              <span className="text-xs" style={{ color: colors.textSecondary }}>
                {isLoadingMembers
                  ? "..."
                  : `${members.length} member${members.length !== 1 ? "s" : ""}`}
              </span>
            </div>
          )}

          {/* Status - always shown */}
          <div
            className={`flex items-center gap-1.5 ${isTeamMember ? "ml-auto" : ""}`}
          >
            <div className="relative">
              <div
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: colors.success }}
              />
              <div
                className="absolute -inset-1 rounded-full animate-ping opacity-20"
                style={{ backgroundColor: colors.success }}
              />
            </div>
            <span
              className="text-xs font-medium"
              style={{ color: colors.success }}
            >
              Active
            </span>
          </div>
        </div>

        {/* Hover indicator */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          whileHover={{ opacity: 1, x: 0 }}
          className="absolute bottom-4 right-4"
        >
          <ChevronRight className="w-5 h-5" style={{ color: colors.primary }} />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ProjectCard;
