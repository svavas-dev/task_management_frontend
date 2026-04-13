// @/pages/ProjectLeader/Dashboard/TeamTab/joinRequestsSection.tsx

import React from "react";
import {
  ChevronLeft,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  MessageCircle,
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

interface TreeMemberDashboardViewProps {
  selectedMember: TeamMember;
  selectedDepartment: Department;
  navigateToDepartment: (dept: Department) => void;
}

export const TreeMemberDashboardView: React.FC<
  TreeMemberDashboardViewProps
> = ({ selectedMember, selectedDepartment, navigateToDepartment }) => {
  return (
    <div className="space-y-6">
      <button
        onClick={() => navigateToDepartment(selectedDepartment)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg md:hidden"
        style={{ backgroundColor: colors.highlight }}
      >
        <ChevronLeft size={16} style={{ color: colors.textSecondary }} />
        <span style={{ color: colors.textSecondary }}>
          Back to {selectedDepartment.name}
        </span>
      </button>

      <div className="flex items-center gap-4">
        <div
          className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl"
          style={{ backgroundColor: selectedMember.avatarColor }}
        >
          {getInitials(selectedMember.name)}
        </div>
        <div>
          <h2
            className="text-xl font-semibold"
            style={{ color: colors.textPrimary }}
          >
            {selectedMember.name}
          </h2>
          <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
            {selectedMember.roleDisplay} • {selectedDepartment.name}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div
            className="rounded-xl p-5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h4
              className="text-sm font-medium mb-3"
              style={{ color: colors.textTertiary }}
            >
              Contact
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={14} style={{ color: colors.textTertiary }} />
                <span style={{ color: colors.textSecondary }}>
                  {selectedMember.email}
                </span>
              </div>
              {selectedMember.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone size={14} style={{ color: colors.textTertiary }} />
                  <span style={{ color: colors.textSecondary }}>
                    {selectedMember.phone}
                  </span>
                </div>
              )}
              {selectedMember.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin size={14} style={{ color: colors.textTertiary }} />
                  <span style={{ color: colors.textSecondary }}>
                    {selectedMember.location}
                  </span>
                </div>
              )}
              {selectedMember.joinDate && (
                <div className="flex items-center gap-2 text-sm">
                  <CalendarDays
                    size={14}
                    style={{ color: colors.textTertiary }}
                  />
                  <span style={{ color: colors.textSecondary }}>
                    Joined{" "}
                    {new Date(selectedMember.joinDate).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div
            className="rounded-xl p-5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h4
              className="text-sm font-medium mb-3"
              style={{ color: colors.textTertiary }}
            >
              Skills
            </h4>
            <div className="flex flex-wrap gap-2">
              {selectedMember.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 text-xs rounded-lg"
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
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div
            className="rounded-xl p-5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h4
              className="text-sm font-medium mb-4"
              style={{ color: colors.textTertiary }}
            >
              Current Workload
            </h4>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span style={{ color: colors.textSecondary }}>
                    Tasks Assigned
                  </span>
                  <span
                    style={{
                      color: getWorkloadColor(
                        selectedMember.workload?.status || "manageable",
                      ),
                    }}
                  >
                    {selectedMember.workload?.current || 0}/
                    {selectedMember.workload?.capacity || 15}
                  </span>
                </div>
                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: colors.highlight }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${selectedMember.workload?.percentage || 0}%`,
                      backgroundColor: getWorkloadColor(
                        selectedMember.workload?.status || "manageable",
                      ),
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: colors.highlight }}
                >
                  <p className="text-xs" style={{ color: colors.textTertiary }}>
                    Completed
                  </p>
                  <p
                    className="text-lg font-semibold mt-1"
                    style={{ color: colors.success }}
                  >
                    {selectedMember.completedTasks || 24}
                  </p>
                </div>
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: colors.highlight }}
                >
                  <p className="text-xs" style={{ color: colors.textTertiary }}>
                    In Progress
                  </p>
                  <p
                    className="text-lg font-semibold mt-1"
                    style={{ color: colors.warning }}
                  >
                    {selectedMember.currentTasks || 8}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            className="rounded-xl p-5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h4
              className="text-sm font-medium mb-4"
              style={{ color: colors.textTertiary }}
            >
              Recent Activity
            </h4>
            <div className="space-y-3">
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div
                    className="w-2 h-2 mt-2 rounded-full"
                    style={{ backgroundColor: colors.primary }}
                  />
                  <div>
                    <p
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      Completed task: "Implement user authentication"
                    </p>
                    <p
                      className="text-xs mt-1"
                      style={{ color: colors.textTertiary }}
                    >
                      2 hours ago
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              className="flex-1 px-4 py-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
              style={{
                backgroundColor: colors.highlight,
                color: colors.textSecondary,
              }}
            >
              <MessageCircle size={16} /> Message
            </button>
            <button
              className="flex-1 px-4 py-3 rounded-lg text-sm font-medium text-white"
              style={{ background: colors.gradientPrimary }}
            >
              Full Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
