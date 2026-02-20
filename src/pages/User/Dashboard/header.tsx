// @/components/dashboard/Header.tsx
import React from "react";
import { motion } from "framer-motion";
import { FolderPlus, UserPlus, LayoutGrid, ChevronRight, Sparkles, CheckCircle } from "lucide-react";
import { HeaderProps } from "./types";

// Your elegant cream/beige color palette with sage green
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  
  // Your sage green
  success: "rgb(135, 157, 115)",        // Muted sage green
  successLight: "rgb(155, 177, 135)",   // Lighter sage green
  successDark: "rgb(115, 137, 95)",     // Darker sage green
  warning: "rgb(204, 160, 85)",         // Golden amber
  danger: "rgb(200, 130, 120)",         // Muted coral
  
  // UI elements
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.05)",
  shadowStrong: "rgba(0, 0, 0, 0.1)",
  greenHighlight: "rgba(135, 157, 115, 0.08)", // Subtle sage highlight
  
  // Gradients
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSuccess: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))", // Sage green gradient
  gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
};

const Header: React.FC<HeaderProps> = ({
  setShowJoinModal,
  setShowCreateModal,
}) => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      {/* Main Header Row - Bold & Visible */}
      <div className="flex items-center justify-between">
        {/* Left Section - Strong Visual Identity */}
        <div className="flex items-center gap-4">
          {/* Icon Container - With Green Accent */}
          <motion.div
            whileHover={{ scale: 1.05, rotate: 2 }}
            whileTap={{ scale: 0.98 }}
            className="relative"
          >
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ 
                background: colors.gradientPrimary,
                boxShadow: `0 8px 16px ${colors.primary}30`
              }}
            >
              <LayoutGrid className="w-6 h-6 text-white" />
            </div>
            {/* Status indicator - Now using sage green */}
            <div 
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 flex items-center justify-center"
              style={{ 
                backgroundColor: colors.surface,
                borderColor: colors.primary,
              }}
            >
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.success }} />
            </div>
            {/* Subtle green glow */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -inset-1 rounded-2xl"
              style={{
                background: `radial-gradient(circle, ${colors.success}20, transparent 70%)`,
                zIndex: -1
              }}
            />
          </motion.div>

          {/* Title Area - Bold Typography */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 
                className="text-2xl md:text-3xl font-bold tracking-tight"
                style={{ 
                  color: colors.textPrimary,
                  letterSpacing: '-0.02em'
                }}
              >
                My Workspace
              </h1>
              <div 
                className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1"
                style={{ 
                  backgroundColor: `${colors.success}12`, // Sage green background
                  color: colors.successDark,
                  border: `1px solid ${colors.success}30`
                }}
              >
                <Sparkles className="w-3 h-3" style={{ color: colors.success }} />
                <span>Dashboard</span>
              </div>
            </div>
            
            {/* Breadcrumb - Subtle Context */}
            <div className="flex items-center gap-1.5 text-xs">
              <span style={{ color: colors.textTertiary }}>Home</span>
              <ChevronRight size={12} style={{ color: colors.textTertiary }} />
              <span style={{ color: colors.textSecondary }}>Dashboard</span>
              <ChevronRight size={12} style={{ color: colors.textTertiary }} />
              <span style={{ color: colors.success, fontWeight: 500 }}>Overview</span> {/* Sage green */}
            </div>
          </div>
        </div>

        {/* Right Section - Action Buttons with Presence */}
        <div className="flex items-center gap-3">
          {/* Join Button - Refined Secondary with Green Hover */}
          <motion.button
            whileHover={{ y: -2, boxShadow: `0 8px 16px ${colors.shadow}` }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowJoinModal(true)}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl transition-all duration-200 group"
            style={{ 
              backgroundColor: colors.surface,
              border: `1.5px solid ${colors.border}`,
              boxShadow: `0 2px 4px ${colors.shadow}`
            }}
          >
            <UserPlus className="w-4 h-4 transition-colors group-hover:text-[colors.success]" style={{ color: colors.primary }} />
            <span className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
              Join Project
            </span>
            {/* Green accent dot on hover */}
            <motion.div
              initial={{ scale: 0 }}
              whileHover={{ scale: 1 }}
              className="w-1.5 h-1.5 rounded-full ml-1"
              style={{ backgroundColor: colors.success }}
            />
          </motion.button>

          {/* Create Button - Primary Action - With Green Elements */}
          <motion.button
            whileHover={{ 
              y: -2, 
              boxShadow: `0 12px 24px ${colors.success}40` // Green shadow on hover
            }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowCreateModal(true)}
            className="relative flex items-center gap-2.5 px-5 py-2.5 rounded-xl transition-all duration-200 shadow-lg overflow-hidden group"
            style={{ 
              background: colors.gradientSuccess, // Now using sage green gradient
              boxShadow: `0 8px 16px ${colors.success}30`
            }}
          >
            {/* Animated shine effect */}
            <motion.div
              className="absolute inset-0 w-full h-full"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                transform: 'translateX(-100%)',
              }}
              animate={{
                transform: ['translateX(-100%)', 'translateX(100%)'],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatDelay: 2,
              }}
            />
            
            <FolderPlus className="w-4 h-4 text-white" />
            <span className="text-sm font-semibold text-white">
              Create Project
            </span>
            
            {/* Subtle glow dot - Now green */}
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full"
              style={{ 
                backgroundColor: colors.successLight,
                boxShadow: `0 0 8px ${colors.successLight}`
              }}
            />
          </motion.button>
        </div>
      </div>

      {/* Subtle Stats Bar - With Green Elements */}
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-6 mt-5 pt-4"
        style={{ borderTop: `1px solid ${colors.divider}` }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.success }} />
          <span className="text-xs" style={{ color: colors.textSecondary }}>12 Active Projects</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.warning }} />
          <span className="text-xs" style={{ color: colors.textSecondary }}>4 Pending Invites</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }} />
          <span className="text-xs" style={{ color: colors.textSecondary }}>3 Recent Updates</span>
        </div>
        
        {/* Completion badge with green */}
        <div className="flex items-center gap-2 ml-auto">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full" style={{ backgroundColor: `${colors.success}12` }}>
            <CheckCircle className="w-3 h-3" style={{ color: colors.success }} />
            <span className="text-xs font-medium" style={{ color: colors.successDark }}>
              78% Complete
            </span>
          </div>
          <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
            Last active: Today
          </span>
        </div>
      </motion.div>

      {/* Optional: Quick success message banner - Uncomment if needed */}
      {/* <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        transition={{ delay: 0.2 }}
        className="mt-4 p-3 rounded-lg flex items-center gap-2"
        style={{ 
          backgroundColor: `${colors.success}12`,
          border: `1px solid ${colors.success}30`
        }}
      >
        <Sparkles className="w-4 h-4" style={{ color: colors.success }} />
        <span className="text-xs" style={{ color: colors.successDark }}>
          You're making great progress! 3 tasks completed today.
        </span>
      </motion.div> */}
    </motion.header>
  );
};

export default Header;