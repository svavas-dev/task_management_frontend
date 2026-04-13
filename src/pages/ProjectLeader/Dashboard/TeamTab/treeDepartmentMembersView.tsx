// @/pages/ProjectLeader/Dashboard/TeamTab/joinRequestsSection.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  Search,
  ChevronLeft,
  Mail,
  Target,
  Users,
  ChevronRight,
} from "lucide-react";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import {
  Department,
  TeamMember,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import {
  getInitials,
  getWorkloadColor,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";

interface TreeDepartmentMembersViewProps {
  loadingMembers: boolean;
  selectedDepartment: Department;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredDepartmentMembers: TeamMember[];
  navigateToDepartments: () => void;
  navigateToMemberDashboard: (member: TeamMember) => void;
  onOpenPerformanceDashboard: (
    member: TeamMember,
    department: Department,
  ) => void;
}

export const TreeDepartmentMembersView: React.FC<
  TreeDepartmentMembersViewProps
> = ({
  loadingMembers,
  selectedDepartment,
  searchQuery,
  setSearchQuery,
  filteredDepartmentMembers,
  navigateToDepartments,
  onOpenPerformanceDashboard,
}) => {
  if (loadingMembers) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div
            className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 mb-4"
            style={{ borderColor: colors.primary }}
          />
          <p style={{ color: colors.textSecondary }}>
            Loading department members...
          </p>
        </div>
      </div>
    );
  }

  const handleMemberClick = (member: TeamMember) => {
    onOpenPerformanceDashboard(member, selectedDepartment);
  };

  return (
    <div className="space-y-6">
      <button
        onClick={navigateToDepartments}
        className="flex items-center gap-2 px-3 py-2 rounded-lg md:hidden"
        style={{ backgroundColor: colors.highlight }}
      >
        <ChevronLeft size={16} style={{ color: colors.textSecondary }} />
        <span style={{ color: colors.textSecondary }}>Back to Departments</span>
      </button>

      <div className="relative max-w-md">
        <Search
          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
          style={{ color: colors.textTertiary }}
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search members by name, email or role..."
          className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
          style={{
            backgroundColor: colors.background,
            color: colors.textPrimary,
            border: `1px solid ${colors.border}`,
          }}
        />
      </div>

      <div>
        <h2
          className="text-xl font-semibold"
          style={{ color: colors.textPrimary }}
        >
          {selectedDepartment.name}
        </h2>
        <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
          {selectedDepartment.description ||
            `View and manage department members`}
        </p>
      </div>

      <div
        className="p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
        }}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-lg"
            style={{
              backgroundColor: selectedDepartment.hodAvatar || colors.primary,
            }}
          >
            {getInitials(selectedDepartment.hodName || "")}
          </div>
          <div>
            <p className="text-xs" style={{ color: colors.textTertiary }}>
              Head of Department
            </p>
            <p className="font-medium" style={{ color: colors.textPrimary }}>
              {selectedDepartment.hodName}
            </p>
            <p className="text-sm" style={{ color: colors.textSecondary }}>
              {selectedDepartment.hodRole}
            </p>
          </div>
        </div>
        <button
          className="px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 self-start md:self-center"
          style={{
            backgroundColor: colors.highlight,
            color: colors.textSecondary,
          }}
        >
          <Mail size={14} /> Contact HOD
        </button>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm" style={{ color: colors.textTertiary }}>
          {filteredDepartmentMembers.length} members
        </p>
      </div>

      <div className="space-y-2">
        {filteredDepartmentMembers.map((member, index) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="relative"
          >
            {index < filteredDepartmentMembers.length - 1 && (
              <div
                className="absolute left-6 top-12 bottom-0 w-0.5"
                style={{ backgroundColor: colors.border }}
              />
            )}
            <div className="relative flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center z-10"
                style={{ backgroundColor: `${member.avatarColor}20` }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium"
                  style={{ backgroundColor: member.avatarColor }}
                >
                  {getInitials(member.name)}
                </div>
              </div>
              <div className="flex-1">
                <motion.button
                  onClick={() => handleMemberClick(member)}
                  whileHover={{ x: 4 }}
                  className="w-full text-left rounded-xl overflow-hidden transition-all hover:shadow-lg"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p
                          className="font-medium"
                          style={{ color: colors.textPrimary }}
                        >
                          {member.name}
                        </p>
                        <p
                          className="text-xs mt-0.5"
                          style={{ color: colors.textTertiary }}
                        >
                          {member.roleDisplay}
                        </p>
                      </div>
                      <ChevronRight
                        size={16}
                        style={{ color: colors.textTertiary }}
                      />
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <Mail
                          size={10}
                          style={{ color: colors.textTertiary }}
                        />
                        <span style={{ color: colors.textSecondary }}>
                          {member.email}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Target
                          size={10}
                          style={{ color: colors.textTertiary }}
                        />
                        <div className="flex-1 flex items-center gap-2">
                          <div
                            className="flex-1 h-1.5 rounded-full overflow-hidden"
                            style={{ backgroundColor: colors.highlight }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${member.workload?.percentage || 0}%`,
                                backgroundColor: getWorkloadColor(
                                  member.workload?.status || "manageable",
                                ),
                              }}
                            />
                          </div>
                          <span
                            className="text-xs"
                            style={{ color: colors.textSecondary }}
                          >
                            {member.workload?.current || 0}/
                            {member.workload?.capacity || 15}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {member.skills.slice(0, 3).map((skill, i) => (
                        <span
                          key={i}
                          className="px-1.5 py-0.5 text-[10px] rounded"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div
                      className="mt-3 pt-2 border-t text-xs"
                      style={{
                        borderColor: colors.divider,
                        color: colors.primary,
                      }}
                    >
                      Click to view performance dashboard →
                    </div>
                  </div>
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredDepartmentMembers.length === 0 && (
          <div className="py-12 text-center">
            <Users
              size={32}
              className="mx-auto mb-3"
              style={{ color: colors.textTertiary }}
            />
            <p style={{ color: colors.textSecondary }}>
              No members match your search
            </p>
            <button
              onClick={() => setSearchQuery("")}
              className="mt-2 text-sm underline"
              style={{ color: colors.primary }}
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
