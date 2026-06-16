// @/pages/User/Dashboard/emptyState.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  ArrowRight,
  Rocket,
  HeartHandshake,
  User as UserIcon,
  X,
} from "lucide-react";
import { routes } from "@/config/routes";
import { EmptyStateProps } from "@/pages/User/Dashboard/types";
import CreateProjectModal from "@/pages/User/Dashboard/CreateProjectModal/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/JoinProjectModal/joinProjectModal";

// Savanna Earthy Palette (matching login page)
const colors = {
  primary: "#8B5A2B",          // weatheredSaddle
  primaryLight: "#C66B3D",     // desertSaddle
  primaryDark: "#2C1810",      // espresso
  secondary: "#A67B5B",
  tertiary: "#C4A882",
  surface: "#FDF6E9",          // cream
  textPrimary: "#2C1810",      // espresso
  textSecondary: "#8B5A2B",    // weatheredSaddle
  textTertiary: "#A68B6B",
  success: "#3D4B3D",          // forest
  border: "rgba(139, 90, 43, 0.15)",
  shadow: "rgba(44, 24, 16, 0.04)",
  shadowStrong: "rgba(44, 24, 16, 0.10)",
  gradientPrimary:
    "linear-gradient(135deg, #8B5A2B, #C66B3D)",
  gradientSuccess:
    "linear-gradient(135deg, #3D4B3D, #5A6B5A)",
};

const EmptyState: React.FC<EmptyStateProps> = ({
  setShowJoinModal,
  setShowCreateModal,
  isProfileComplete = true,
}) => {
  const navigate = useNavigate();
  const [showProfileBanner, setShowProfileBanner] = useState<boolean>(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const handleCreateProjectSubmit = async () => {
    setIsCreateModalOpen(false);
    setTeamName("");
    setProjectTitle("");
    setProjectCategory("");
    setShowCreateModal(false);
  };

  const handleCloseCreateModal = () => {
    setIsCreateModalOpen(false);
    setTeamName("");
    setProjectTitle("");
    setProjectCategory("");
    setShowCreateModal(false);
  };

  const handleCloseJoinModal = () => {
    setIsJoinModalOpen(false);
    setShowJoinModal(false);
  };

  return (
    <div className="min-h-screen">
      <div className="px-3 pt-3 pb-4 relative">
        {/* Profile Completion Banner */}
        {showProfileBanner && !isProfileComplete && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest(".dismiss-btn")) {
                return;
              }
              navigate(routes.profile);
            }}
            className="mb-4 p-4 rounded-xl flex items-center justify-between shadow-md relative overflow-hidden cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #993300, #CC4400)",
              color: "white",
              border: "1px solid rgba(153, 51, 0, 0.2)"
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/10 flex-shrink-0">
                <UserIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-sm">Complete Your Profile</h4>
                <p className="text-xs text-white/90 mt-0.5">
                  Please complete your profile to enable full access to all platform features.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(routes.profile)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#993300] hover:bg-white/90 transition-colors shadow-sm"
              >
                Go to Profile
              </button>
              <button
                onClick={() => setShowProfileBanner(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors dismiss-btn"
                title="Dismiss"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Centered Welcome Content */}
        <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 8rem)' }}>
          <div className="max-w-5xl w-full">
            {/* Welcome Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-10"
            >
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl md:text-5xl font-bold mb-3"
                style={{
                  color: colors.textPrimary,
                  letterSpacing: "-0.02em",
                }}
              >
                Welcome to your
                <span
                  className="block mt-1"
                  style={{ color: colors.primaryLight }}
                >
                  Creative Workspace
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-base max-w-2xl mx-auto"
                style={{ color: colors.textSecondary }}
              >
                Your canvas is blank, but your potential isn't.
                <span
                  className="block mt-1 text-sm"
                  style={{ color: colors.textTertiary }}
                >
                  Start your journey by creating something new or joining an
                  existing adventure.
                </span>
              </motion.p>
            </motion.div>

            {/* Action Cards */}
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {/* Create Project Card */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                whileHover={{
                  y: -8,
                  boxShadow: `0 24px 48px ${colors.shadowStrong}`,
                }}
                className="relative group cursor-pointer rounded-2xl overflow-hidden"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  boxShadow: `0 8px 24px ${colors.shadow}`,
                }}
                onClick={() => setIsCreateModalOpen(true)}
              >
                {/* Top accent bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: colors.gradientPrimary }}
                />

                <div className="p-6">
                  <div className="flex items-start justify-between mb-5">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                      style={{
                        background: colors.gradientPrimary,
                        boxShadow: `0 12px 24px ${colors.primary}30`,
                      }}
                    >
                      <Rocket className="w-7 h-7 text-white" />
                    </div>

                    <div
                      className="px-3 py-1.5 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: `${colors.primary}12`,
                        color: colors.primary,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      Start Fresh
                    </div>
                  </div>

                  <h3
                    className="text-xl font-bold mb-1.5"
                    style={{ color: colors.textPrimary }}
                  >
                    Create New Project
                  </h3>

                  <p
                    className="text-sm mb-5"
                    style={{ color: colors.textSecondary }}
                  >
                    Bring your ideas to life. Start from scratch and build something
                    amazing with your team.
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {[1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-bold"
                            style={{
                              backgroundColor:
                                i === 1
                                  ? colors.primary
                                  : i === 2
                                    ? colors.secondary
                                    : colors.tertiary,
                              borderColor: colors.surface,
                              color: "white",
                            }}
                          >
                            {String.fromCharCode(65 + i)}
                          </div>
                        ))}
                      </div>
                      <span
                        className="text-xs"
                        style={{ color: colors.textTertiary }}
                      >
                        +3 collaborators
                      </span>
                    </div>

                    <motion.div
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-1"
                      style={{ color: colors.primary }}
                    >
                      <span className="text-sm font-medium">Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  </div>
                </div>

                {/* Subtle hover glow */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at top right, ${colors.primary}08, transparent 70%)`,
                  }}
                />
              </motion.div>

              {/* Join Project Card */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 100 }}
                whileHover={{
                  y: -8,
                  boxShadow: `0 24px 48px ${colors.shadowStrong}`,
                }}
                className="relative group cursor-pointer rounded-2xl overflow-hidden"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  boxShadow: `0 8px 24px ${colors.shadow}`,
                }}
                onClick={() => setIsJoinModalOpen(true)}
              >
                {/* Top accent bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: colors.gradientSuccess }}
                />

                <div className="p-6">
                  <div className="flex items-start justify-between mb-5">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                      style={{
                        background: colors.gradientSuccess,
                        boxShadow: `0 12px 24px ${colors.success}30`,
                      }}
                    >
                      <HeartHandshake className="w-7 h-7 text-white" />
                    </div>

                    <div
                      className="px-3 py-1.5 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: `${colors.success}12`,
                        color: colors.success,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      Join Team
                    </div>
                  </div>

                  <h3
                    className="text-xl font-bold mb-1.5"
                    style={{ color: colors.textPrimary }}
                  >
                    Join Existing Project
                  </h3>

                  <p
                    className="text-sm mb-5"
                    style={{ color: colors.textSecondary }}
                  >
                    Collaborate with others. Find a project that matches your skills
                    and start contributing.
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Users
                          className="w-5 h-5"
                          style={{ color: colors.success }}
                        />
                        <span
                          className="text-sm font-medium"
                          style={{ color: colors.textPrimary }}
                        >
                          24+
                        </span>
                      </div>
                      <span
                        className="text-xs"
                        style={{ color: colors.textTertiary }}
                      >
                        active projects
                      </span>
                    </div>

                    <motion.div
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-1"
                      style={{ color: colors.success }}
                    >
                      <span className="text-sm font-medium">Browse Projects</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  </div>
                </div>

                {/* Subtle hover glow */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at top right, ${colors.success}08, transparent 70%)`,
                  }}
                />
              </motion.div>
            </div>

            {/* Onboarding Stepper Roadmap */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="mt-12 p-6 rounded-2xl border bg-white/40 backdrop-blur-md max-w-4xl mx-auto text-left shadow-sm"
              style={{ borderColor: colors.border }}
            >
              <h3 className="text-sm font-extrabold uppercase tracking-wider mb-6 text-amber-800 text-center">
                Your Onboarding Roadmap
              </h3>
              
              <div className="grid md:grid-cols-3 gap-6 relative">
                {/* Step 1 */}
                <div className="flex flex-col items-center text-center p-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs bg-amber-100 border border-amber-200 text-[#8B5A2B] mb-3 shadow-sm">
                    1
                  </div>
                  <h4 className="text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-1">
                    Complete Profile
                  </h4>
                  <p className="text-[11px] text-gray-500 max-w-[200px]">
                    Verify details under settings to activate full mentor, leading, and review capabilities.
                  </p>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center text-center p-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs bg-amber-100 border border-amber-200 text-[#8B5A2B] mb-3 shadow-sm">
                    2
                  </div>
                  <h4 className="text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-1">
                    Launch or Join Project
                  </h4>
                  <p className="text-[11px] text-gray-500 max-w-[200px]">
                    Create a fresh project studio above, or search by code to request access to a classmate's team.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center text-center p-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs bg-amber-100 border border-amber-200 text-[#8B5A2B] mb-3 shadow-sm">
                    3
                  </div>
                  <h4 className="text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-1">
                    Accept Focus Tasks
                  </h4>
                  <p className="text-[11px] text-gray-500 max-w-[200px]">
                    Once joined, check your personal backlog, click Accept, and collaborate towards milestones!
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={handleCloseCreateModal}
        teamName={teamName}
        setTeamName={setTeamName}
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        projectCategory={projectCategory}
        setProjectCategory={setProjectCategory}
        isCreating={isCreating}
        setIsCreating={setIsCreating}
        handleCreateProjectSubmit={handleCreateProjectSubmit}
      />

      <JoinProjectModal
        isOpen={isJoinModalOpen}
        onClose={handleCloseJoinModal}
        isJoining={isJoining}
        setIsJoining={setIsJoining}
      />
    </div>
  );
};

export default EmptyState;
