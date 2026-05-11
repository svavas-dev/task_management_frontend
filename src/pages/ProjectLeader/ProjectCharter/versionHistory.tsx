// @/pages/ProjectLeader/ProjectCharter/versionHistory.tsx

// VersionHistory.tsx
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
import { CharterVersion, UserRole } from "@/pages/ProjectLeader/ProjectCharter/types";

// Status Badge for Version History
const StatusBadgeSmall: React.FC<{ status: CharterVersion["status"]; isActive?: boolean }> = ({ status, isActive }) => {
  const getStatusConfig = () => {
    switch (status) {
      case "ACCEPTED": return { color: "#10B981", bg: "#10B98115", label: "Accepted" };
      case "DRAFT": return { color: "#6B7280", bg: "#F9FAFB", label: "Draft" };
      case "NEEDS_REVISION": return { color: "#F59E0B", bg: "#F59E0B15", label: "Needs Revision" };
      case "REJECTED": return { color: "#EF4444", bg: "#EF444415", label: "Rejected" };
      case "SUBMITTED": return { color: "#CC4400", bg: "#CC440015", label: "Submitted" };
      default: return { color: "#6B7280", bg: "#F9FAFB", label: status };
    }
  };
  const config = getStatusConfig();
  return (
    <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: config.bg, color: config.color }}>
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
  const sortedVersions = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);

  return (
    <div className="space-y-3">
      {sortedVersions.map((version) => {
        const isActive = version.id === activeVersionId;
        return (
          <div
            key={version.id}
            className="group relative p-4 rounded-lg border transition-all hover:shadow-sm"
            style={{
              backgroundColor: "#FFFFFF",
              borderColor: isActive ? "#993300" : "#E5E7EB",
              boxShadow: isActive ? "0 0 0 1px #993300" : "none",
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[#111827]">Version {version.versionNumber}</span>
                <StatusBadgeSmall status={version.status} isActive={isActive} />
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={12} className="text-[#6B7280]" />
                <span className="text-xs text-[#6B7280]">{new Date(version.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <p className="text-sm line-clamp-2 mb-3 text-[#4B5563]">
              {version.projectAim || version.aim || "No description provided"}
            </p>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-[#6B7280]">
                  <GitBranch size={12} style={{ color: "#993300" }} />
                  <span>{version.successFactors.length} CSFs</span>
                </span>
                <span className="flex items-center gap-1.5 text-[#6B7280]">
                  <Users size={12} style={{ color: "#662200" }} />
                  <span>{version.rolesAndResponsibilities?.length || 0} Roles</span>
                </span>
              </div>
              {version.versionDate && (
                <span className="text-xs text-[#6B7280]">Updated: {new Date(version.versionDate).toLocaleDateString()}</span>
              )}
            </div>
            <div className="flex items-center justify-end gap-1 pt-3 border-t opacity-0 group-hover:opacity-100 transition-opacity" style={{ borderColor: "#E5E7EB" }}>
              <button
                onClick={() => onViewVersion(version.id)}
                className="p-1.5 rounded-md transition-all hover:scale-105"
                style={{ backgroundColor: "#F9FAFB", color: "#4B5563" }}
                title="View Version"
              >
                <Eye size={14} />
              </button>
              {isLeader && (
                <>
                  {version.status === "DRAFT" && (
                    <>
                      <button
                        onClick={() => onAcceptVersion(version.id)}
                        className="p-1.5 rounded-md transition-all hover:scale-105"
                        style={{ backgroundColor: "#10B98115", color: "#10B981" }}
                        title="Accept Version"
                      >
                        <CheckCircle size={14} />
                      </button>
                      <button
                        onClick={() => onEditVersion(version.id)}
                        className="p-1.5 rounded-md transition-all hover:scale-105"
                        style={{ backgroundColor: "#99330015", color: "#993300" }}
                        title="Edit Version"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => onDeleteVersion(version.id)}
                        className="p-1.5 rounded-md transition-all hover:scale-105"
                        style={{ backgroundColor: "#EF444415", color: "#EF4444" }}
                        title="Delete Version"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                  {version.status === "ACCEPTED" && !isActive && (
                    <button
                      onClick={() => onMakeActive(version.id)}
                      className="p-1.5 rounded-md transition-all hover:scale-105"
                      style={{ backgroundColor: "#10B98115", color: "#10B981" }}
                      title="Make Active"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
      {versions.length === 0 && (
        <div className="text-center py-8 rounded-lg border" style={{ borderColor: "#E5E7EB", backgroundColor: "#F9FAFB" }}>
          <History size={32} className="mx-auto mb-3 text-[#6B7280]" />
          <p className="text-sm text-[#4B5563]">No versions created yet</p>
          <p className="text-xs mt-1 text-[#6B7280]">Create your first charter version to get started</p>
        </div>
      )}
    </div>
  );
};