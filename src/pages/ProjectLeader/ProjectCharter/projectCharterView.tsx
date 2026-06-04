// @/pages/ProjectLeader/ProjectCharter/projectCharterView.tsx

import React from "react";
import { FileText, Plus, ArrowLeft } from "lucide-react";
import {
  CharterVersion,
  UserRole,
  ProjectCharterState,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { CharterViewMode } from "@/pages/ProjectLeader/ProjectCharter/charterViewMode";

interface ProjectCharterViewProps {
  projectId: string;
  projectName: string;
  userRole: UserRole;
  state: ProjectCharterState;
  displayVersion: CharterVersion | null;
  isViewingSpecificVersion?: boolean;
  onBackToActiveVersion?: () => void;
  onBackToDashboard: () => void;
  onCreateNewVersion: () => void;
  onEditDraft: () => void;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}

export const ProjectCharterView: React.FC<ProjectCharterViewProps> = ({
  projectId,
  projectName,
  userRole,
  state,
  displayVersion,
  isViewingSpecificVersion = false,
  onBackToActiveVersion,
  onBackToDashboard,
  onCreateNewVersion,
  onEditDraft,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
}) => {
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  // Show view mode - No Charter Found
  if (!displayVersion) {
    return (
      <div className="w-full bg-[#F9FAFB]">
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-[#993300] bg-opacity-10">
            <FileText size={40} className="text-[#993300]" />
          </div>
          <h2 className="text-2xl font-semibold mb-3 text-[#111827]">
            No Charter Found
          </h2>
          <p className="text-base mb-8 text-[#4B5563]">
            This project doesn't have a charter yet. Create one to define
            objectives and success factors.
          </p>
          {isLeader && (
            <button
              onClick={onCreateNewVersion}
              className="px-8 py-3 rounded-md text-base font-medium flex items-center gap-2 mx-auto transition-all hover:shadow-lg"
              style={{
                background: "linear-gradient(135deg, #993300, #CC4400)",
                color: "white",
              }}
            >
              <Plus size={20} />
              Create Project Charter
            </button>
          )}
        </div>
      </div>
    );
  }

  // Show view mode with charter
  return (
    <>
      {/* Back button when viewing a specific version */}
      {isViewingSpecificVersion && onBackToActiveVersion && (
        <div className="mb-4">
          <button
            onClick={onBackToActiveVersion}
            className="px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all hover:shadow-md"
            style={{
              border: `1px solid rgba(139, 105, 73, 0.3)`,
              color: "#4B5563",
              backgroundColor: "white",
            }}
          >
            <ArrowLeft size={16} />
            Back to Active Version
          </button>
        </div>
      )}

      <CharterViewMode
        projectId={projectId}
        projectName={projectName}
        userRole={userRole}
        state={state}
        displayVersion={displayVersion}
        onEdit={onEditDraft}
        onCreateNewVersion={onCreateNewVersion}
        onViewVersion={onViewVersion}
        onEditVersion={onEditVersion}
        onAcceptVersion={onAcceptVersion}
        onMakeActive={onMakeActive}
        onDeleteVersion={onDeleteVersion}
        onGoToDashboard={onBackToDashboard}
      />
    </>
  );
};

export default ProjectCharterView;
