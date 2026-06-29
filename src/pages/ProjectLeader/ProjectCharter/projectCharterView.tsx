// @/pages/ProjectLeader/ProjectCharter/projectCharterView.tsx

import React from "react";
import { Plus, Target, BarChart3, Users, Calendar } from "lucide-react";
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

  // Show view mode - No Charter Found
  if (!displayVersion) {
    return (
      <div className="w-full md:min-h-[calc(100vh-64px)] -m-1 md:-m-2 p-4 md:p-6 bg-[#BFB09C] flex flex-col flex-grow">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full flex-grow flex flex-col h-full"
        >
          {/* #F1DABB */}
          <div
            className="bg-[#BFB09C] rounded-3xl pt-8 pb-12 md:pt-12 md:pb-16 lg:pt-12 lg:pb-20 px-8 md:px-16 lg:px-20 relative overflow-hidden w-full flex-grow flex flex-col justify-between border"
            style={{
              borderColor: "rgba(45, 106, 79, 0.15)",
              boxShadow: "0 20px 50px rgba(45, 106, 79, 0.05)",
            }}
          >
            {/* Background design elements in logo green */}
            <div className="absolute -right-10 w-48 h-40 bg-gradient-to-br from-[#2D6A4F]/5 to-[#1B4332]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-gradient-to-tr from-[#2D6A4F]/5 to-[#1B4332]/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row items-stretch justify-between gap-12 lg:gap-24 relative z-10 w-full flex-grow py-2">
              {/* Left Side: Call to Action */}
              <div className="flex-1 flex flex-col justify-between text-center md:text-left py-2">
                <div className="space-y-6">
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#1B4332] leading-tight">
                    Start Your Project Journey
                  </h2>
                  <p className="text-sm sm:text-base font-semibold text-[#1B4332]/90 leading-relaxed">
                    Every great project begins with a clear scope. Establish your project's objectives, success metrics, and team responsibilities to launch successfully.
                  </p>
                </div>

                {isLeader && (
                  <div className="pt-6">
                    <motion.button
                      whileHover={{ scale: 1.02, translateY: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onCreateNewVersion}
                      className="px-6 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 mx-auto md:mx-0 transition-all text-white shadow-md shadow-[#2D6A4F]/15"
                      style={{
                        background: "linear-gradient(135deg, #2D6A4F, #1B4332)",
                      }}
                    >
                      <Plus size={16} />
                      Create Project Charter
                    </motion.button>
                  </div>
                )}
              </div>

              {/* Right Side: Informational steps (no clickable boxes) */}
              <div className="flex-1 w-full flex flex-col justify-between md:border-l md:border-[#2D6A4F]/15 md:pl-16 text-left py-2">
                <h3 className="text-[11px] font-black text-[#2D6A4F] uppercase tracking-widest">
                  Key Focus Areas
                </h3>
                <div className="flex-grow flex flex-col justify-between gap-6 md:gap-0 mt-4 md:mt-0">
                  {[
                    {
                      title: "Aim & Vision",
                      desc: "Define core goals and target outcomes",
                      icon: Target
                    },
                    {
                      title: "Success Factors",
                      desc: "Define CSFs for your project.",
                      icon: BarChart3
                    },
                    {
                      title: "Team Structure",
                      desc: "Clarify stakeholder roles & responsibilities",
                      icon: Users
                    },
                    {
                      title: "Milestones",
                      desc: "Map project start, end and checkpoints",
                      icon: Calendar
                    }
                  ].map((step, idx) => {
                    const IconComponent = step.icon;
                    return (
                      <div
                        key={idx}
                        className="flex items-start gap-4"
                      >
                        <div className="p-2 bg-[#2D6A4F]/10 text-[#2D6A4F] rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5">
                          <IconComponent size={18} />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm sm:text-base text-[#1B4332]">{step.title}</h4>
                          <p className="text-xs sm:text-sm font-semibold text-[#1B4332]/80 mt-0.5 leading-relaxed">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Show view mode with charter
  return (
    <div className="w-full md:min-h-[calc(100vh-64px)] -m-1 md:-m-2 p-4 md:p-6 bg-[#BFB09C] flex flex-col flex-grow">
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
