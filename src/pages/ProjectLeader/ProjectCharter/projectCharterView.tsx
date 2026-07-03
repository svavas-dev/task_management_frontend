// @/pages/ProjectLeader/ProjectCharter/projectCharterView.tsx

import React from "react";
import {
  CharterVersion,
  UserRole,
  ProjectCharterState,
  ProjectMentor,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { CharterViewMode } from "@/pages/ProjectLeader/ProjectCharter/charterViewMode";
import { StartJourneyLanding } from "@/pages/ProjectLeader/ProjectCharter/startJourneyLanding";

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
  projectMentors?: ProjectMentor[];
  onSendToReview?: (versionId: string, mentorIds: string[]) => void;
  onReviewDecision?: (versionId: string, decision: 'APPROVED' | 'FEEDBACK', comments?: string) => void;
}

export const ProjectCharterView: React.FC<ProjectCharterViewProps> = ({
  projectId,
  projectName,
  userRole,
  state,
  displayVersion,
  onBackToDashboard,
  onCreateNewVersion,
  onEditDraft,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
  projectMentors = [],
  onSendToReview,
  onReviewDecision,
}) => {
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  // Show landing page - No Charter Found
  if (!displayVersion) {
    return (
      <StartJourneyLanding
        onCreateNewVersion={onCreateNewVersion}
        isLeader={isLeader}
      />
    );
  }

  // Show view mode with charter
  return (
    <div className="w-full md:min-h-[calc(100vh-64px)] -m-1 md:-m-2 p-4 md:p-6 bg-[#A89888] flex flex-col flex-grow">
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
        projectMentors={projectMentors}
        onSendToReview={onSendToReview}
        onReviewDecision={onReviewDecision}
      />
    </div>
  );
};

export default ProjectCharterView;
