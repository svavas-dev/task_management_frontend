// @/pages/User/MyProjects/projectCard.tsx

import React from "react";
import { motion } from "framer-motion";
import { ChevronRight, Calendar, MapPin } from "lucide-react";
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
  itemType?: "project" | "event";
  isLoadingProgress?: boolean;
  isLoadingMembers?: boolean;
  isLoadingRole?: boolean;
  onClick: () => void;
}

// Alternating style generator based on card index
const getAlternateTheme = (index: number) => {
  if (index % 2 === 0) {
    // Sthitih Muddy Beige theme (Owner/Leader style) - Richer & slightly darker sand
    return {
      color: "#2D6A4F",
      bg: "#DFD4C4",
      border: "#B8A790",
      badgeBg: "#2D6A4F",
      badgeText: "#FFFFFF",
      shadow: "rgba(45, 106, 79, 0.15)",
      textPrimary: "#1B4332",
      textSecondary: "#3B5B47",
      btnColor: "#2D6A4F"
    };
  } else {
    // Sthitih Light Forest Green / Sage theme (Member/Default style) - Richer & slightly darker sage
    return {
      color: "#1B4332",
      bg: "#D3E2DB",
      border: "#A4C3B2",
      badgeBg: "#1B4332",
      badgeText: "#FFFFFF",
      shadow: "rgba(27, 67, 50, 0.15)",
      textPrimary: "#1B4332",
      textSecondary: "#3B5B47",
      btnColor: "#1B4332"
    };
  }
};

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  progress,
  members,
  role,
  itemType = "project",
  isLoadingProgress,
  isLoadingMembers,
  isLoadingRole,
  onClick,
}) => {
  const displayMembers = members.slice(0, 3);
  const isTeamMember = role.toUpperCase() === "MEMBER";
  const roleTheme = getAlternateTheme(index);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -6, scale: 1.01, boxShadow: `0 20px 40px ${roleTheme.shadow}` }}
      onClick={onClick}
      className="group relative rounded-[2rem] p-6 hover:shadow-xl transition-all cursor-pointer border shadow-sm flex flex-col justify-between w-full"
      style={{
        background: roleTheme.bg,
        borderColor: roleTheme.border,
        height: "320px"
      }}
    >
      <div>
        {/* Header Section */}
        <div className="flex justify-between items-start mb-4 gap-4">
          <div className="min-w-0 flex-1">
            <h3 
              className="font-black text-lg sm:text-xl truncate group-hover:translate-x-0.5 transition-transform" 
              style={{ color: roleTheme.textPrimary }}
            >
              {project.projectTitle || "Untitled Workspace"}
            </h3>
            <p className="text-xs font-extrabold mt-1 truncate" style={{ color: roleTheme.textSecondary }}>
              {String(project.Teamname || project.teamName || "Workspace")}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <span 
              className="px-3 py-1 rounded-lg text-xs font-extrabold uppercase tracking-wider border shadow-sm"
              style={{
                backgroundColor: roleTheme.badgeBg,
                color: roleTheme.badgeText,
                borderColor: "rgba(255, 255, 255, 0.25)"
              }}
            >
              {isLoadingRole ? "..." : role}
            </span>
          </div>
        </div>

        {/* Event Details Box (No Progress Bar for Events) OR Project Progress Bar */}
        {itemType === "event" ? (
          <div className="mb-5 space-y-2 p-3 rounded-2xl bg-white/70 border border-white/60 shadow-sm">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="flex items-center gap-1.5 text-gray-500">
                <Calendar className="w-3.5 h-3.5 text-emerald-700" /> Event Schedule
              </span>
              <span className="font-black text-emerald-900">
                {(project as any).start_date || (project as any).startDate
                  ? `${new Date((project as any).start_date || (project as any).startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                  : "Active Hackathon"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs font-black pt-1.5 border-t border-gray-200/50">
              <span className="flex items-center gap-1.5 text-gray-500">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" /> Mode & Access
              </span>
              <span className="font-black text-gray-800 capitalize">
                {(project as any).event_mode || (project as any).mode || project.projectCategory || "Online / Offline"}
              </span>
            </div>
          </div>
        ) : (
          <div className="mb-5 space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span style={{ color: roleTheme.textSecondary }}>Progress & Completion</span>
              <span className="font-black" style={{ color: roleTheme.textPrimary }}>{isLoadingProgress ? "..." : `${Math.round(progress)}%`}</span>
            </div>
            <div className="w-full rounded-full h-3 bg-gray-200/60 shadow-inner overflow-hidden relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${isLoadingProgress ? 0 : progress}%` }}
                transition={{ duration: 0.8 }}
                className="h-3 rounded-full" 
                style={{ background: roleTheme.color }}
              />
            </div>
          </div>
        )}

        {/* Details 2-Column Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs uppercase font-bold tracking-tight mb-5">
          {/* Column 1: Category / Mode Info */}
          <div className="p-3 rounded-xl bg-white border border-gray-100/80 shadow-sm flex flex-col justify-center">
            <p className="text-[10px] text-gray-400 font-extrabold mb-1">{itemType === "event" ? "Event Mode" : "Category / Code"}</p>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-700 font-black truncate">
                {project.projectCategory || (itemType === "event" ? "Hackathon" : "General")}
              </span>
            </div>
          </div>

          {/* Column 2: Collaborators / Details */}
          <div className="p-3 rounded-xl bg-white border border-gray-100/80 shadow-sm flex flex-col justify-center">
            <p className="text-[10px] text-gray-400 font-extrabold mb-1">{itemType === "event" ? "Event Status" : "Team Members"}</p>
            <div className="flex items-center gap-1.5">
              {itemType === "event" ? (
                <span className="text-xs text-emerald-700 font-black uppercase">
                  {String(project.status || "Active")}
                </span>
              ) : (
                <>
                  <div className="flex -space-x-1.5 overflow-hidden">
                    {isLoadingMembers ? (
                      <div className="w-6 h-6 rounded-full bg-gray-200 animate-pulse" />
                    ) : (
                      displayMembers.map((member, i) => (
                        <div
                          key={member.id || i}
                          className="w-6 h-6 rounded-full border flex items-center justify-center text-[9px] font-black text-white"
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
                      <div className="w-6 h-6 rounded-full border bg-gray-50 flex items-center justify-center text-[8px] font-bold text-gray-500" style={{ borderColor: "#FFF" }}>
                        +{members.length - 3}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 font-black">
                    {isLoadingMembers ? "..." : `${members.length}`}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div 
        className="flex items-center justify-between pt-3" 
        style={{ borderTop: `1px solid ${roleTheme.border}` }}
      >
        <span
          className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide shadow-sm"
          style={{
            backgroundColor: itemType === "event" ? "#2D6A4F" : "#785340",
            color: "#FFFFFF"
          }}
        >
          {itemType === "event" ? "Event" : "Project"}
        </span>

        <motion.div
          whileHover={{ x: 2 }}
          className="text-sm font-black flex items-center gap-1 transition-transform"
          style={{ color: roleTheme.btnColor }}
        >
          {itemType === "event" ? "Event Workspace" : (isTeamMember ? "View Project" : "Details")}
          <ChevronRight className="w-3.5 h-3.5" />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ProjectCard;
