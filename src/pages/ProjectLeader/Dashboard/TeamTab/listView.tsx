// @/pages/ProjectLeader/Dashboard/TeamTab/listView.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  Search,
  Mail,
  Building2,
  Target,
  Users,
  X,
  ChevronRight,
} from "lucide-react";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import {
  TeamMember,
  Department,
  ListSubMode,
  ViewLevel,
  DisplayMode,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import {
  getInitials,
  getWorkloadColor,
  getWorkloadEmoji,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";
import { ListSubModeToggle } from "@/pages/ProjectLeader/Dashboard/TeamTab/viewToggles";

interface ListViewProps {
  loadingMembers: boolean;
  membersError: string | null;
  filteredMembers: TeamMember[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  listSubMode: ListSubMode;
  setListSubMode: (mode: ListSubMode) => void;
  departments: Department[];
  setDisplayMode: (mode: DisplayMode) => void;
  setSelectedDepartment: (dept: Department | null) => void;
  setSelectedMember: (member: TeamMember | null) => void;
  setCurrentView: (view: ViewLevel) => void;
  setBreadcrumbs: (
    crumbs: Array<{ label: string; onClick: () => void }>,
  ) => void;
  navigateToDepartments: () => void;
  navigateToDepartment: (dept: Department) => void;
  onOpenPerformanceDashboard: (
    member: TeamMember,
    department: Department,
  ) => void;
}

const TeamMemberCard: React.FC<{
  member: TeamMember;
  onClick: () => void;
  index: number;
}> = ({ member, onClick, index }) => (
  <motion.button
    onClick={onClick}
    className="w-full text-left rounded-xl p-5 transition-all hover:shadow-lg"
    style={{
      backgroundColor: colors.surface,
      border: `1px solid ${colors.border}`,
    }}
    whileHover={{ y: -2 }}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05 }}
  >
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-lg"
          style={{ backgroundColor: member.avatarColor }}
        >
          {getInitials(member.name)}
        </div>
        <div>
          <p className="font-medium" style={{ color: colors.textPrimary }}>
            {member.name}
          </p>
          <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
            {member.roleDisplay}
          </p>
        </div>
      </div>
    </div>
    <div className="space-y-2 mt-3">
      <div className="flex items-center gap-2 text-xs">
        <Mail size={12} style={{ color: colors.textTertiary }} />
        <span className="truncate" style={{ color: colors.textSecondary }}>
          {member.email}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Building2 size={12} style={{ color: colors.textTertiary }} />
        <span className="text-xs" style={{ color: colors.textSecondary }}>
          {member.department}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Target size={12} style={{ color: colors.textTertiary }} />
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
          <span className="text-xs" style={{ color: colors.textSecondary }}>
            {member.workload?.current || 0}/{member.workload?.capacity || 15}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1 mt-2">
        {member.skills.slice(0, 3).map((skill, i) => (
          <span
            key={i}
            className="px-1.5 py-0.5 text-xs rounded"
            style={{
              backgroundColor: colors.highlight,
              color: colors.textSecondary,
            }}
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
    <div
      className="mt-4 pt-3 border-t flex items-center justify-between"
      style={{ borderColor: colors.divider }}
    >
      <span className="text-xs" style={{ color: colors.primary }}>
        View Performance Dashboard
      </span>
      <ChevronRight size={14} style={{ color: colors.textTertiary }} />
    </div>
  </motion.button>
);

const TeamMemberRow: React.FC<{ member: TeamMember; onClick: () => void }> = ({
  member,
  onClick,
}) => (
  <motion.tr
    className="border-t cursor-pointer hover:bg-opacity-50 transition-colors"
    style={{ borderColor: colors.divider }}
    whileHover={{ backgroundColor: colors.highlight }}
    onClick={onClick}
  >
    <td className="px-4 py-3">
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium"
          style={{ backgroundColor: member.avatarColor }}
        >
          {getInitials(member.name)}
        </div>
        <div>
          <p className="font-medium" style={{ color: colors.textPrimary }}>
            {member.name}
          </p>
          <p className="text-xs" style={{ color: colors.textTertiary }}>
            {member.email}
          </p>
        </div>
      </div>
    </td>
    <td className="px-4 py-3" style={{ color: colors.textSecondary }}>
      {member.department}
    </td>
    <td className="px-4 py-3" style={{ color: colors.textSecondary }}>
      {member.roleDisplay}
    </td>
    <td className="px-4 py-3">
      <div className="flex items-center gap-2">
        <span
          style={{
            color: getWorkloadColor(member.workload?.status || "manageable"),
          }}
        >
          {getWorkloadEmoji(member.workload?.status || "manageable")}
        </span>
        <span style={{ color: colors.textSecondary }}>
          {member.workload?.current || 0}/{member.workload?.capacity || 15}
        </span>
        <div
          className="w-16 h-1.5 rounded-full overflow-hidden"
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
      </div>
    </td>
    <td className="px-4 py-3">
      <div className="flex gap-1">
        {member.skills.slice(0, 2).map((skill, i) => (
          <span
            key={i}
            className="px-1.5 py-0.5 text-xs rounded"
            style={{
              backgroundColor: colors.highlight,
              color: colors.textSecondary,
            }}
          >
            {skill}
          </span>
        ))}
        {member.skills.length > 2 && (
          <span className="text-xs" style={{ color: colors.textTertiary }}>
            +{member.skills.length - 2}
          </span>
        )}
      </div>
    </td>
    <td className="px-4 py-3">
      <ChevronRight size={16} style={{ color: colors.textTertiary }} />
    </td>
  </motion.tr>
);

export const ListView: React.FC<ListViewProps> = ({
  loadingMembers,
  membersError,
  filteredMembers,
  searchQuery,
  setSearchQuery,
  listSubMode,
  setListSubMode,
  departments,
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
          <p style={{ color: colors.textSecondary }}>Loading team members...</p>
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

  const handleMemberClick = (member: TeamMember) => {
    const dept = departments.find((d) => d.name === member.department);
    if (dept) {
      onOpenPerformanceDashboard(member, dept);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
            style={{ color: colors.textTertiary }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search team members by name, email or role..."
            className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
            style={{
              backgroundColor: colors.background,
              color: colors.textPrimary,
              border: `1px solid ${colors.border}`,
            }}
          />
        </div>
        <div className="flex items-center gap-2 self-end">
          <span className="text-sm" style={{ color: colors.textTertiary }}>
            {filteredMembers.length} members
          </span>
          <ListSubModeToggle
            listSubMode={listSubMode}
            setListSubMode={setListSubMode}
          />
        </div>
      </div>

      {listSubMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member, index) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              onClick={() => handleMemberClick(member)}
              index={index}
            />
          ))}
          {filteredMembers.length === 0 && (
            <div className="col-span-full py-12 text-center">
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
      ) : (
        <div
          className="rounded-xl overflow-hidden border"
          style={{ borderColor: colors.border }}
        >
          <table className="w-full text-sm">
            <thead style={{ backgroundColor: colors.highlight }}>
              <tr>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Member
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Department
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Role
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Workload
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Skills
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: colors.textSecondary }}
                ></th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member) => (
                <TeamMemberRow
                  key={member.id}
                  member={member}
                  onClick={() => handleMemberClick(member)}
                />
              ))}
              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center">
                    <p style={{ color: colors.textTertiary }}>
                      No members found
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
