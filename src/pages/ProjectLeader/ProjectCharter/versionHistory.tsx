// @/pages/ProjectLeader/ProjectCharter/versionHistory.tsx

import React from "react";
import {
  Calendar,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  Check,
  GitBranch,
  Users,
  History,
} from "lucide-react";
import {
  CharterVersion,
  UserRole,
} from "@/pages/ProjectLeader/ProjectCharter/types";

const StatusBadgeSmall: React.FC<{
  status: CharterVersion["status"];
  isActive?: boolean;
}> = ({ status, isActive }) => {
  const getStatusConfig = () => {
    switch (status) {
      case "ACCEPTED":
        return { color: "#10B981", bg: "#10B98115", label: "Accepted" };
      case "DRAFT":
        return { color: "#6B7280", bg: "#F3F4F6", label: "Draft" };
      case "NEEDS_REVISION":
        return { color: "#F59E0B", bg: "#FEF3C7", label: "Needs Revision" };
      case "REJECTED":
        return { color: "#EF4444", bg: "#FEE2E2", label: "Rejected" };
      case "SUBMITTED":
        return { color: "#2D6A4F", bg: "#2D6A4F15", label: "Under Review" };
      default:
        return { color: "#6B7280", bg: "#F3F4F6", label: status };
    }
  };
  const config = getStatusConfig();
  return (
    <span
      className="text-xs px-2 py-0.5 rounded font-medium"
      style={{
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid rgba(45, 106, 79, 0.2)`,
      }}
    >
      {config.label}
      {isActive && <span className="ml-1">• Active</span>}
    </span>
  );
};

interface VersionHistoryProps {
  versions: CharterVersion[];
  activeVersionId: string | null;
  userRole: UserRole;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}

export const VersionHistory: React.FC<VersionHistoryProps> = ({
  versions,
  activeVersionId,
  userRole,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
}) => {
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";
  const sortedVersions = [...versions].sort(
    (a, b) => b.versionNumber - a.versionNumber,
  );

  return (
    <div className="space-y-3">
      {sortedVersions.map((version) => {
        const isActive = version.id === activeVersionId;
        const isEditable = version.status === "DRAFT";
        const isAcceptable =
          version.status === "SUBMITTED" || version.status === "DRAFT";
        const isActivatable = version.status === "ACCEPTED" && !isActive;

        return (
          <div
            key={version.id}
            className="relative p-4 rounded-lg transition-all hover:shadow-md"
            style={{
              backgroundColor: "#D8CBB5",
              border: `1px solid ${isActive ? "#1B4332" : "#B8A790"}`,
              boxShadow: isActive
                ? "0 0 0 2px rgba(45, 106, 79, 0.15)"
                : "none",
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-black text-[#1B4332]">
                  Version {version.versionNumber}
                </span>
                <StatusBadgeSmall status={version.status} isActive={isActive} />
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={12} className="text-[#2D6A4F]" />
                <span className="text-xs text-[#2D6A4F] font-bold">
                  {new Date(version.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <p className="text-sm line-clamp-2 mb-3 text-[#1B4332] font-semibold">
              {version.projectAim || version.aim || "No description provided"}
            </p>

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-[#2D6A4F] font-bold">
                  <GitBranch size={12} style={{ color: "#2D6A4F" }} />
                  <span>{version.successFactors?.length || 0} CSFs</span>
                </span>
                <span className="flex items-center gap-1.5 text-[#2D6A4F] font-bold">
                  <Users size={12} style={{ color: "#1B4332" }} />
                  <span>
                    {version.rolesAndResponsibilities?.length || 0} Roles
                  </span>
                </span>
              </div>
            </div>

            <div
              className="flex items-center justify-end gap-2 pt-3 border-t"
              style={{ borderColor: "rgba(45, 106, 79, 0.15)" }}
            >
              <button
                onClick={() => onViewVersion(version.id)}
                className="px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105"
                style={{
                  backgroundColor: "#BFB09C",
                  color: "#1B4332",
                  border: `1px solid #B8A790`,
                }}
                title="View Version"
              >
                <Eye size={12} />
                View
              </button>

              {isLeader && isEditable && (
                <>
                  <button
                    onClick={() => onAcceptVersion(version.id)}
                    className="px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105"
                    style={{ backgroundColor: "#2D6A4F", color: "white" }}
                    title="Accept Version"
                  >
                    <CheckCircle size={12} />
                    Accept
                  </button>
                  <button
                    onClick={() => onEditVersion(version.id)}
                    className="px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105"
                    style={{ backgroundColor: "#1B4332", color: "white" }}
                    title="Edit Version"
                  >
                    <Edit2 size={12} />
                    Edit
                  </button>
                  <button
                    onClick={() => onDeleteVersion(version.id)}
                    className="px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105"
                    style={{ backgroundColor: "#EF4444", color: "white" }}
                    title="Delete Version"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </>
              )}

              {isLeader && isAcceptable && !isEditable && (
                <button
                  onClick={() => onAcceptVersion(version.id)}
                  className="px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105"
                  style={{ backgroundColor: "#2D6A4F", color: "white" }}
                  title="Accept Version"
                >
                  <CheckCircle size={12} />
                  Accept
                </button>
              )}

              {isLeader && isActivatable && (
                <button
                  onClick={() => onMakeActive(version.id)}
                  className="px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all hover:scale-105"
                  style={{ backgroundColor: "#2D6A4F", color: "white" }}
                  title="Make Active"
                >
                  <Check size={12} />
                  Set Active
                </button>
              )}
            </div>
          </div>
        );
      })}
      {versions.length === 0 && (
        <div
          className="text-center py-8 rounded-lg"
          style={{
            border: `1px solid #B8A790`,
            backgroundColor: "#DFD4C4",
          }}
        >
          <History size={32} className="mx-auto mb-3 text-[#1B4332]" />
          <p className="text-sm text-[#1B4332] font-black">No versions created yet</p>
          <p className="text-xs mt-1 text-[#2D6A4F] font-bold">
            Create your first charter version to get started
          </p>
        </div>
      )}
    </div>
  );
};
