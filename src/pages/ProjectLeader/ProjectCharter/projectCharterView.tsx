// @/pages/ProjectLeader/ProjectCharter/projectCharterView.tsx

import React from "react";
import { FileText, Plus } from "lucide-react";
import { motion } from "framer-motion";
import {
  CharterVersion,
  UserRole,
  ProjectCharterState,
  ProjectMentor,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { CharterViewMode } from "@/pages/ProjectLeader/ProjectCharter/charterViewMode";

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
  onSendToReview?: (versionId: string, mentorId: string) => void;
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

  // Show view mode - No Charter Found
  if (!displayVersion) {
    return (
      <div className="w-full flex items-center justify-center py-10 px-4 bg-[#F9FAFB]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl w-full"
        >
          <div
            className="bg-white rounded-3xl p-10 text-center relative overflow-hidden"
            style={{
              border: "1px solid rgba(153, 51, 0, 0.15)",
              boxShadow: "0 20px 50px rgba(153, 51, 0, 0.05)",
            }}
          >
            {/* Background design elements */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-[#993300]/5 to-[#CC4400]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-tr from-[#993300]/5 to-[#CC4400]/5 rounded-full blur-3xl pointer-events-none" />

            {/* Icon container */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-md"
              style={{
                background: "linear-gradient(135deg, rgba(153, 51, 0, 0.08), rgba(204, 68, 0, 0.08))",
                border: "1px solid rgba(153, 51, 0, 0.15)",
              }}
            >
              <FileText size={36} style={{ color: "#993300" }} />
            </motion.div>

            {/* Typography */}
            <h2
              className="text-3xl font-extrabold mb-4 tracking-tight"
              style={{ color: "rgb(79, 60, 42)" }}
            >
              Start Your Project Journey
            </h2>
            <p
              className="text-base max-w-lg mx-auto mb-8 leading-relaxed"
              style={{ color: "rgb(124, 94, 66)" }}
            >
              Every great project begins with a clear scope. Establish your project's objectives, success metrics, and team responsibilities to launch successfully.
            </p>

            {/* Feature Cards/Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left mb-10">
              {[
                {
                  title: "Aim & Vision",
                  desc: "Define core goals and target outcomes",
                  icon: "🎯"
                },
                {
                  title: "Success Factors",
                  desc: "Assign weights and target TRLs",
                  icon: "📊"
                },
                {
                  title: "Team Structure",
                  desc: "Clarify stakeholder roles & responsibilities",
                  icon: "👥"
                },
                {
                  title: "Milestones",
                  desc: "Map project start, end and checkpoints",
                  icon: "🗓️"
                }
              ].map((step, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl flex items-start gap-3 transition-colors hover:bg-amber-50/20"
                  style={{
                    backgroundColor: "rgb(251, 247, 242)",
                    border: "1px solid rgba(153, 51, 0, 0.08)",
                  }}
                >
                  <div className="text-xl p-1.5 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center justify-center">{step.icon}</div>
                  <div>
                    <h4 className="font-bold text-sm" style={{ color: "rgb(79, 60, 42)" }}>{step.title}</h4>
                    <p className="text-xs mt-0.5" style={{ color: "rgb(124, 94, 66)" }}>{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Button */}
            {isLeader && (
              <motion.button
                whileHover={{ scale: 1.02, translateY: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onCreateNewVersion}
                className="px-8 py-4 rounded-xl text-base font-semibold flex items-center justify-center gap-3 mx-auto transition-all"
                style={{
                  background: "linear-gradient(135deg, #993300, #CC4400)",
                  color: "white",
                  boxShadow: "0 10px 25px rgba(153, 51, 0, 0.25)",
                }}
              >
                <Plus size={20} />
                Create Project Charter
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  // Show view mode with charter
  return (
    <>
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
    </>
  );
};

export default ProjectCharterView;
