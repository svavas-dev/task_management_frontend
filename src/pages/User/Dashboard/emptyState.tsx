// @/pages/User/Dashboard/emptyState.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Sparkles,
  ArrowRight,
  Coffee,
  Rocket,
  HeartHandshake,
  LayoutGrid,
} from "lucide-react";
import { EmptyStateProps } from "@/pages/User/Dashboard/types";
import CreateProjectModal from "@/pages/User/Dashboard/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/JoinProjectModal/joinProjectModal";

// Your elegant cream/beige color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
  gradientSuccess:
    "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientWarning:
    "linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))",
  gradientDanger:
    "linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))",
};

const EmptyState: React.FC<EmptyStateProps> = ({
  setShowJoinModal,
  setShowCreateModal,
}) => {
  // Add state for the modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  // Add state for create project form (needed by CreateProjectModal)
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Add state for join project (needed by JoinProjectModal)
  const [isJoining, setIsJoining] = useState(false);

  // Floating animation variants
  const floatVariants = {
    initial: { y: 0 },
    animate: {
      y: [-8, 8, -8],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: [0.25, 0.1, 0.25, 1] as const,
      },
    },
  };

  // This function just passes the submit to the modal's internal handler
  // The actual API call is inside the modal
  const handleCreateProjectSubmit = async () => {
    // This will be called by the modal after successful creation
    // We just need to close the modal and reset state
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
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: colors.background }}
    >
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Warm gradient orbs */}
        <motion.div
          variants={floatVariants}
          initial="initial"
          animate="animate"
          className="absolute top-1/4 -left-20 w-80 h-80 rounded-full"
          style={{
            background: `radial-gradient(circle, ${colors.primary}08, transparent 70%)`,
          }}
        />
        <motion.div
          variants={floatVariants}
          initial="initial"
          animate="animate"
          custom={1}
          className="absolute bottom-1/4 -right-20 w-96 h-96 rounded-full"
          style={{
            background: `radial-gradient(circle, ${colors.success}08, transparent 70%)`,
          }}
        />

        {/* Subtle pattern overlay */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(${colors.primary}20 1px, transparent 1px)`,
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="max-w-5xl w-full relative">
        {/* Welcome Header with Charm */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          {/* Animated Logo */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 20,
              delay: 0.1,
            }}
            className="relative inline-block mb-6"
          >
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center shadow-2xl"
              style={{
                background: colors.gradientPrimary,
                boxShadow: `0 20px 40px ${colors.primary}30`,
              }}
            >
              <LayoutGrid className="w-12 h-12 text-white" />
            </div>

            {/* Floating sparkles */}
            <motion.div
              animate={{
                rotate: 360,
                scale: [1, 1.2, 1],
              }}
              transition={{
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 2, repeat: Infinity },
              }}
              className="absolute -top-2 -right-2"
            >
              <Sparkles
                className="w-6 h-6"
                style={{ color: colors.accentWarm }}
              />
            </motion.div>

            {/* Coffee cup for warmth */}
            <motion.div
              animate={{
                rotate: [-10, 10, -10],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -bottom-2 -left-2 w-8 h-8 rounded-xl flex items-center justify-center"
              style={{
                background: colors.gradientLight,
                border: `1px solid ${colors.border}`,
              }}
            >
              <Coffee className="w-4 h-4" style={{ color: colors.primary }} />
            </motion.div>
          </motion.div>

          {/* Warm Welcome Text */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold mb-4"
            style={{
              color: colors.textPrimary,
              letterSpacing: "-0.02em",
            }}
          >
            Welcome to your
            <span
              className="block mt-1"
              style={{
                background: colors.gradientPrimary,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Creative Workspace
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-lg max-w-2xl mx-auto"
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

        {/* Action Cards - Warm & Inviting */}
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

            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                  style={{
                    background: colors.gradientPrimary,
                    boxShadow: `0 12px 24px ${colors.primary}30`,
                  }}
                >
                  <Rocket className="w-8 h-8 text-white" />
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
                className="text-2xl font-bold mb-2"
                style={{ color: colors.textPrimary }}
              >
                Create New Project
              </h3>

              <p
                className="text-sm mb-6"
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
                        className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold"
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

            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                  style={{
                    background: colors.gradientSuccess,
                    boxShadow: `0 12px 24px ${colors.success}30`,
                  }}
                >
                  <HeartHandshake className="w-8 h-8 text-white" />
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
                className="text-2xl font-bold mb-2"
                style={{ color: colors.textPrimary }}
              >
                Join Existing Project
              </h3>

              <p
                className="text-sm mb-6"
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

        {/* Inspirational Footer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-16 text-center"
        >
          <div
            className="inline-flex items-center gap-3 px-6 py-3 rounded-full"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 4px 12px ${colors.shadow}`,
            }}
          >
            <Sparkles
              className="w-4 h-4"
              style={{ color: colors.accentWarm }}
            />
            <p className="text-sm" style={{ color: colors.textSecondary }}>
              <span style={{ color: colors.textPrimary, fontWeight: 500 }}>
                Pro tip:
              </span>{" "}
              Start by creating a project or joining an existing team. Your
              workspace will come to life!
            </p>
          </div>

          {/* Decorative dots */}
          <div className="flex justify-center gap-2 mt-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    i === 1
                      ? colors.primary
                      : i === 2
                        ? colors.success
                        : colors.accentWarm,
                  opacity: 0.3,
                }}
              />
            ))}
          </div>
        </motion.div>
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
