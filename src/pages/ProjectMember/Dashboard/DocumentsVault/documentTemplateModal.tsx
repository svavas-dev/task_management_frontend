// @/pages/ProjectMember/Dashboard/DocumentsTab/documentTemplateModal.tsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  ChevronRight,
  Search,
  X,
  File,
  FileSpreadsheet,
  FileImage,
  FileCode,
} from "lucide-react";
import { DocumentTemplateModalProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

// Elegant brown color palette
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
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.04)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle:
    "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
};

// Helper function to get template icon based on type
const getTemplateIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case "document":
    case "doc":
    case "docx":
      return <FileText size={24} color={colors.info} />;
    case "spreadsheet":
    case "excel":
    case "xlsx":
    case "csv":
      return <FileSpreadsheet size={24} color={colors.success} />;
    case "presentation":
    case "ppt":
    case "pptx":
      return <FileImage size={24} color={colors.accentWarm} />;
    case "code":
    case "json":
    case "xml":
    case "javascript":
    case "typescript":
    case "html":
    case "css":
      return <FileCode size={24} color={colors.primary} />;
    default:
      return <File size={24} color={colors.textSecondary} />;
  }
};

const DocumentTemplateModal: React.FC<DocumentTemplateModalProps> = ({
  searchQuery,
  filteredTemplates,
  setSearchQuery,
  setShowDocumentTemplateModal,
  handleCreateDocument,
}) => {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        onClick={() => setShowDocumentTemplateModal(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 25px 60px ${colors.shadowStrong}`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className="flex justify-between items-center p-6 border-b"
            style={{ borderColor: colors.divider }}
          >
            <div>
              <h3
                className="text-xl font-semibold tracking-tight"
                style={{ color: colors.textPrimary }}
              >
                Document Templates
              </h3>
              <p
                className="text-sm mt-1"
                style={{ color: colors.textSecondary }}
              >
                Choose a template to get started
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Search Input */}
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2"
                  style={{ color: colors.textTertiary }}
                />
                <input
                  type="text"
                  placeholder="Search templates..."
                  className="pl-9 pr-4 py-2 text-sm rounded-lg outline-none transition-all w-64"
                  style={{
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  >
                    <X size={14} style={{ color: colors.textTertiary }} />
                  </button>
                )}
              </div>

              {/* Close Button */}
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: colors.background }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowDocumentTemplateModal(false)}
                className="p-2 rounded-lg transition-all"
                style={{
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                }}
              >
                <X size={18} />
              </motion.button>
            </div>
          </div>

          {/* Template Grid */}
          <div
            className="p-6 overflow-y-auto"
            style={{ maxHeight: "calc(90vh - 140px)" }}
          >
            {filteredTemplates.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center"
              >
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{
                    background: colors.gradientSubtle,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <FileText size={32} style={{ color: colors.textTertiary }} />
                </div>
                <h4
                  className="text-base font-medium mb-2"
                  style={{ color: colors.textPrimary }}
                >
                  No templates found
                </h4>
                <p className="text-sm" style={{ color: colors.textSecondary }}>
                  Try a different search term
                </p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map((template, index) => (
                  <motion.div
                    key={template.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{
                      y: -4,
                      boxShadow: `0 12px 30px ${colors.shadowStrong}`,
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleCreateDocument(template)}
                    className="rounded-xl p-5 cursor-pointer transition-all group"
                    style={{
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{
                          background: colors.gradientSubtle,
                          border: `1px solid ${colors.border}`,
                        }}
                      >
                        {template.icon || getTemplateIcon(template.type)}
                      </div>
                      <span
                        className="px-2.5 py-1 rounded-md text-xs font-medium"
                        style={{
                          backgroundColor: `${colors.primary}10`,
                          color: colors.textSecondary,
                          border: `1px solid ${colors.border}`,
                        }}
                      >
                        {template.type}
                      </span>
                    </div>

                    <h5
                      className="text-base font-semibold mb-2 group-hover transition-colors"
                      style={{
                        color: colors.textPrimary,
                      }}
                    >
                      {template.name}
                    </h5>

                    <p
                      className="text-xs mb-4 line-clamp-2"
                      style={{ color: colors.textSecondary }}
                    >
                      {template.description}
                    </p>

                    <div
                      className="flex items-center justify-between mt-4 pt-3"
                      style={{ borderTop: `1px solid ${colors.divider}` }}
                    >
                      <span
                        className="text-xs"
                        style={{ color: colors.textTertiary }}
                      >
                        {template.fields?.length || 0} fields
                      </span>
                      <div
                        className="flex items-center gap-1 text-xs font-medium"
                        style={{ color: colors.primary }}
                      >
                        <span>Use template</span>
                        <ChevronRight
                          size={14}
                          className="group-hover:translate-x-1 transition-transform"
                          style={{ color: colors.primary }}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="p-4 border-t flex items-center justify-between"
            style={{ borderColor: colors.divider }}
          >
            <p className="text-xs" style={{ color: colors.textTertiary }}>
              {filteredTemplates.length} template
              {filteredTemplates.length !== 1 ? "s" : ""} available
            </p>
            <button
              onClick={() => setShowDocumentTemplateModal(false)}
              className="px-4 py-2 text-sm font-medium rounded-lg transition-all"
              style={{
                backgroundColor: colors.background,
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
              }}
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DocumentTemplateModal;
