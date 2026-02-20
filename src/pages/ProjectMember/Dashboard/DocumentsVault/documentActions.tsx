// @/pages/ProjectMember/Dashboard/DocumentsTab/documentActions.tsx
import React from "react";
import { motion } from "framer-motion";
import { FilePlus, Upload } from "lucide-react";
import { DocumentActionsProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

// Elegant brown color palette from DashboardIndex
const colors = {
  // Primary colors - Earthy, sophisticated browns
  primary: "rgb(139, 105, 73)", // Rich cocoa brown
  primaryLight: "rgb(168, 135, 105)", // Lighter cocoa
  primaryDark: "rgb(109, 84, 60)", // Dark chocolate

  // Secondary colors - Warm neutrals
  secondary: "rgb(181, 153, 127)", // Warm taupe
  tertiary: "rgb(198, 175, 154)", // Soft beige

  // Background colors
  background: "rgb(245, 240, 233)", // Warm cream background
  surface: "rgb(255, 253, 250)", // Almost white surface
  cardBg: "rgb(251, 247, 242)", // Slightly tinted card background

  // Text colors - All from the brown family
  textPrimary: "rgb(79, 60, 42)", // Deep brown for primary text
  textSecondary: "rgb(124, 94, 66)", // Medium brown
  textTertiary: "rgb(156, 133, 109)", // Light brown for subtle text
  textLight: "rgb(198, 175, 154)", // Very light brown for disabled

  // Accent colors - Subtle, harmonious
  accentWarm: "rgb(206, 158, 106)", // Warm amber-brown
  accentCool: "rgb(156, 141, 124)", // Cool taupe
  success: "rgb(135, 157, 115)", // Muted sage green
  warning: "rgb(204, 160, 85)", // Golden amber
  danger: "rgb(200, 130, 120)", // Muted coral
  info: "rgb(138, 158, 188)", // Muted blue

  // UI elements
  border: "rgba(139, 105, 73, 0.15)", // Subtle cocoa borders
  divider: "rgba(139, 105, 73, 0.08)", // Very subtle dividers
  shadow: "rgba(0, 0, 0, 0.04)", // Soft shadow
  shadowStrong: "rgba(0, 0, 0, 0.08)", // Stronger shadow

  // Gradients
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle:
    "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
};

const DocumentActions: React.FC<DocumentActionsProps> = ({
  setShowDocumentTemplateModal,
  setShowUploadDocumentModal,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-xl p-6"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 8px 30px ${colors.shadow}`,
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{
            background: colors.gradientSubtle,
            border: `1px solid ${colors.border}`,
          }}
        >
          <FilePlus size={20} style={{ color: colors.primary }} />
        </div>
        <h3
          className="text-lg font-semibold tracking-tight"
          style={{ color: colors.textPrimary }}
        >
          Create Document
        </h3>
      </div>

      {/* Description */}
      <p
        className="text-sm mb-6 leading-relaxed"
        style={{ color: colors.textSecondary }}
      >
        Choose from our professional templates or upload your own documents.
      </p>

      {/* Action Buttons */}
      <div className="space-y-4">
        {/* Browse Templates Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowDocumentTemplateModal(true)}
          className="w-full px-5 py-3.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all"
          style={{
            background: colors.gradientPrimary,
            color: "white",
            boxShadow: `0 4px 12px ${colors.primary}30`,
          }}
        >
          <FilePlus size={18} />
          <span>Browse Templates</span>
        </motion.button>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div
              className="w-full"
              style={{ borderTop: `1px solid ${colors.divider}` }}
            ></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span
              className="px-3"
              style={{
                backgroundColor: colors.surface,
                color: colors.textTertiary,
              }}
            >
              or
            </span>
          </div>
        </div>

        {/* Upload Area */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowUploadDocumentModal(true)}
          className="relative rounded-xl p-6 text-center cursor-pointer transition-all"
          style={{
            border: `2px dashed ${colors.border}`,
            backgroundColor: colors.cardBg,
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.borderColor = colors.primaryLight)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.borderColor = colors.border)
          }
        >
          <Upload
            size={32}
            className="mx-auto mb-3"
            style={{ color: colors.primary }}
          />
          <p
            className="text-sm font-medium mb-1"
            style={{ color: colors.textPrimary }}
          >
            Upload Documents
          </p>
          <p className="text-xs" style={{ color: colors.textTertiary }}>
            Drag & drop or browse files
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default DocumentActions;
