// @/pages/ProjectLeader/Dashboard/TeamTab/treeDepartmentsView.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  Search,
  Building2,
  Users,
  X,
  ChevronRight,
  UserPlus,
} from "lucide-react";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import { Department } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import { getInitials } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";

interface TreeDepartmentsViewProps {
  loadingMembers: boolean;
  membersError: string | null;
  departments: Department[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setShowInviteModal: (show: boolean) => void;
  navigateToDepartment: (dept: Department) => void;
}

export const TreeDepartmentsView: React.FC<TreeDepartmentsViewProps> = ({
  loadingMembers,
  membersError,
  departments,
  searchQuery,
  setSearchQuery,
  setShowInviteModal,
  navigateToDepartment,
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
            Loading organization structure...
          </p>
        </div>
      </div>
    );
  }

  if (membersError) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center max-w-md">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: `${colors.danger}20` }}
          >
            <X size={28} style={{ color: colors.danger }} />
          </div>
          <h4
            className="text-lg font-semibold mb-2"
            style={{ color: colors.textPrimary }}
          >
            Failed to Load
          </h4>
          <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>
            {membersError}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 rounded-xl text-sm font-medium"
            style={{ background: colors.gradientPrimary, color: "white" }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (departments.length === 0) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: `${colors.primary}10` }}
          >
            <Building2 size={28} style={{ color: colors.primary }} />
          </div>
          <h4
            className="text-lg font-semibold mb-2"
            style={{ color: colors.textPrimary }}
          >
            No Departments Found
          </h4>
          <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>
            Start by adding members to your project
          </p>
          <button
            onClick={() => setShowInviteModal(true)}
            className="px-6 py-2 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto"
            style={{ background: colors.gradientPrimary, color: "white" }}
          >
            <UserPlus size={16} /> Invite Member
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search
          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
          style={{ color: colors.textTertiary }}
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search departments or members..."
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
          Organization Tree
        </h2>
        <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
          Click on any department to view its members
        </p>
      </div>

      <div className="space-y-2">
        {departments.map((dept, index) => {
          const filteredDeptMembers = dept.members.filter(
            (member) =>
              searchQuery === "" ||
              member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
              (member.roleDisplay?.toLowerCase() || "").includes(
                searchQuery.toLowerCase(),
              ),
          );

          if (searchQuery !== "" && filteredDeptMembers.length === 0)
            return null;

          return (
            <motion.div
              key={dept.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {index < departments.length - 1 && (
                <div
                  className="absolute left-6 top-12 bottom-0 w-0.5"
                  style={{ backgroundColor: colors.border }}
                />
              )}
              <div className="relative flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center z-10"
                  style={{
                    backgroundColor: `${dept.color || colors.primary}20`,
                  }}
                >
                  <Building2
                    size={20}
                    style={{ color: dept.color || colors.primary }}
                  />
                </div>
                <div className="flex-1">
                  <motion.button
                    onClick={() => navigateToDepartment(dept)}
                    whileHover={{ x: 4 }}
                    className="w-full text-left rounded-xl overflow-hidden transition-all hover:shadow-lg"
                    style={{
                      backgroundColor: colors.surface,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3
                            className="text-lg font-semibold"
                            style={{ color: colors.textPrimary }}
                          >
                            {dept.name}
                          </h3>
                          <p
                            className="text-xs mt-1"
                            style={{ color: colors.textTertiary }}
                          >
                            {dept.memberCount} members
                          </p>
                        </div>
                        <ChevronRight
                          size={20}
                          style={{ color: colors.textTertiary }}
                        />
                      </div>
                      <div
                        className="mt-4 flex items-center gap-3 p-3 rounded-lg"
                        style={{ backgroundColor: colors.highlight }}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
                          style={{
                            backgroundColor: dept.hodAvatar || colors.primary,
                          }}
                        >
                          {getInitials(dept.hodName || "")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-xs font-medium truncate"
                            style={{ color: colors.textPrimary }}
                          >
                            {dept.hodName}
                          </p>
                          <p
                            className="text-xs truncate"
                            style={{ color: colors.textTertiary }}
                          >
                            {dept.hodRole} • Head of Department
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        {filteredDeptMembers.slice(0, 3).map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center gap-3 pl-2"
                          >
                            <div
                              className="w-1 h-1 rounded-full"
                              style={{ backgroundColor: colors.textTertiary }}
                            />
                            <div
                              className="w-6 h-6 rounded-md flex items-center justify-center text-white text-[10px] font-medium"
                              style={{ backgroundColor: member.avatarColor }}
                            >
                              {getInitials(member.name)}
                            </div>
                            <span
                              className="text-xs truncate"
                              style={{ color: colors.textSecondary }}
                            >
                              {member.name}
                            </span>
                            <span
                              className="text-[10px] ml-auto"
                              style={{ color: colors.textTertiary }}
                            >
                              {member.roleDisplay}
                            </span>
                          </div>
                        ))}
                        {filteredDeptMembers.length > 3 && (
                          <div className="flex items-center gap-2 pl-2">
                            <div
                              className="w-1 h-1 rounded-full"
                              style={{ backgroundColor: colors.textTertiary }}
                            />
                            <span
                              className="text-xs"
                              style={{ color: colors.primary }}
                            >
                              +{filteredDeptMembers.length - 3} more members
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          );
        })}
        {searchQuery !== "" &&
          departments.filter((dept) =>
            dept.members.some(
              (member) =>
                member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                member.email
                  .toLowerCase()
                  .includes(searchQuery.toLowerCase()) ||
                (member.roleDisplay?.toLowerCase() || "").includes(
                  searchQuery.toLowerCase(),
                ),
            ),
          ).length === 0 && (
            <div className="py-12 text-center">
              <Users
                size={32}
                className="mx-auto mb-3"
                style={{ color: colors.textTertiary }}
              />
              <p style={{ color: colors.textSecondary }}>
                No departments match your search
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
