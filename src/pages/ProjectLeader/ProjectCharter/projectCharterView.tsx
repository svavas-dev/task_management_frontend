// @/pages/ProjectLeader/ProjectCharter/projectCharterView.tsx
import React, { useState } from "react";
import { FileText, Plus } from "lucide-react";
import { CharterVersion, UserRole, ProjectCharterState } from "@/pages/ProjectLeader/ProjectCharter/types";
import { CharterViewMode } from "@/pages/ProjectLeader/ProjectCharter/charterViewMode";
import { CharterEditMode } from "@/pages/ProjectLeader/ProjectCharter/charterEditMode";

interface ProjectCharterViewProps {
  projectId: string;
  projectName: string;
  userRole: UserRole;
  state: ProjectCharterState;
  displayVersion: CharterVersion | null;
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
  onCreateNewVersion,
  onEditDraft,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingVersion, setEditingVersion] = useState<CharterVersion | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  const handleEdit = () => {
    if (displayVersion) {
      setEditingVersion(displayVersion);
      setIsEditing(true);
    }
  };

  const handleCreateNew = () => {
    setIsCreatingNew(true);
  };

  const handleEditorSubmit = () => {
    if (isCreatingNew) {
      onCreateNewVersion();
    } else if (isEditing && editingVersion) {
      onEditDraft();
    }
    setIsEditing(false);
    setEditingVersion(null);
    setIsCreatingNew(false);
  };

  const handleEditorCancel = () => {
    setIsEditing(false);
    setEditingVersion(null);
    setIsCreatingNew(false);
  };

  // Show edit mode
  if (isEditing && editingVersion) {
    return (
      <CharterEditMode
        initialData={editingVersion}
        userRole={userRole}
        projectId={projectId}
        onSubmit={handleEditorSubmit}
        onCancel={handleEditorCancel}
      />
    );
  }

  // Show create mode
  if (isCreatingNew) {
    return (
      <CharterEditMode
        userRole={userRole}
        isCreatingNewVersion={true}
        projectId={projectId}
        onSubmit={handleEditorSubmit}
        onCancel={handleEditorCancel}
      />
    );
  }

  // Show view mode - No Charter Found
  if (!displayVersion) {
    return (
      <div className="w-full bg-[#F9FAFB]">
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-[#993300] bg-opacity-10">
            <FileText size={40} className="text-[#993300]" />
          </div>
          <h2 className="text-2xl font-semibold mb-3 text-[#111827]">No Charter Found</h2>
          <p className="text-base mb-8 text-[#4B5563]">
            This project doesn't have a charter yet. Create one to define objectives and success factors.
          </p>
          {isLeader && (
            <button
              onClick={handleCreateNew}
              className="px-8 py-3 rounded-md text-base font-medium flex items-center gap-2 mx-auto transition-all hover:shadow-lg"
              style={{ background: "linear-gradient(135deg, #993300, #CC4400)", color: "white" }}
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
    <CharterViewMode
      projectId={projectId}
      projectName={projectName}
      userRole={userRole}
      state={state}
      displayVersion={displayVersion}
      onEdit={handleEdit}
      onCreateNewVersion={handleCreateNew}
      onViewVersion={onViewVersion}
      onEditVersion={onEditVersion}
      onAcceptVersion={onAcceptVersion}
      onMakeActive={onMakeActive}
      onDeleteVersion={onDeleteVersion}
    />
  );
};

export default ProjectCharterView;