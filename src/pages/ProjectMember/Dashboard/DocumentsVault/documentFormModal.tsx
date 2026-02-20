// @/pages/ProjectMember/Dashboard/DocumentsTab/documentFormModal.tsx
import React from "react";
import { motion } from "framer-motion";
import { Save, X, Loader2, FileText } from "lucide-react";
import { DocumentFormModalProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

// Elegant brown color palette
const colors = {
  primary: "rgb(139, 105, 73)", // Rich cocoa brown
  primaryLight: "rgb(168, 135, 105)", // Lighter cocoa
  primaryDark: "rgb(109, 84, 60)", // Dark chocolate
  secondary: "rgb(181, 153, 127)", // Warm taupe
  tertiary: "rgb(198, 175, 154)", // Soft beige
  background: "rgb(245, 240, 233)", // Warm cream background
  surface: "rgb(255, 253, 250)", // Almost white surface
  cardBg: "rgb(251, 247, 242)", // Slightly tinted card background
  textPrimary: "rgb(79, 60, 42)", // Deep brown for primary text
  textSecondary: "rgb(124, 94, 66)", // Medium brown
  textTertiary: "rgb(156, 133, 109)", // Light brown for subtle text
  textLight: "rgb(198, 175, 154)", // Very light brown for disabled
  accentWarm: "rgb(206, 158, 106)", // Warm amber-brown
  accentCool: "rgb(156, 141, 124)", // Cool taupe
  success: "rgb(135, 157, 115)", // Muted sage green
  warning: "rgb(204, 160, 85)", // Golden amber
  danger: "rgb(200, 130, 120)", // Muted coral
  info: "rgb(138, 158, 188)", // Muted blue
  border: "rgba(139, 105, 73, 0.15)", // Subtle cocoa borders
  divider: "rgba(139, 105, 73, 0.08)", // Very subtle dividers
  shadow: "rgba(0, 0, 0, 0.04)", // Soft shadow
  shadowStrong: "rgba(0, 0, 0, 0.08)", // Stronger shadow
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle:
    "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
};

const DocumentFormModal: React.FC<DocumentFormModalProps> = ({
  selectedTemplate,
  documentFormData,
  isUploading,
  setSelectedTemplate,
  handleInputChange,
  handleSaveDocument,
}) => {
  if (!selectedTemplate) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{ backgroundColor: "rgba(79, 60, 42, 0.5)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
        style={{
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: `0 25px 50px -12px rgba(79, 60, 42, 0.25)`,
        }}
      >
        {/* Header */}
        <div
          className="flex justify-between items-center p-6 border-b"
          style={{ borderColor: colors.divider }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{
                background: colors.gradientSubtle,
                border: `1px solid ${colors.border}`,
              }}
            >
              <FileText size={24} style={{ color: colors.primary }} />
            </div>
            <div>
              <h3
                className="text-xl font-semibold tracking-tight"
                style={{ color: colors.textPrimary }}
              >
                Create {selectedTemplate.name}
              </h3>
              <p
                className="text-sm mt-1"
                style={{ color: colors.textSecondary }}
              >
                Fill in the details below to generate your document
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSelectedTemplate(null)}
            className="p-2 rounded-lg transition-all"
            style={{
              backgroundColor: colors.background,
              border: `1px solid ${colors.border}`,
              color: colors.textSecondary,
            }}
          >
            <X size={20} />
          </motion.button>
        </div>

        {/* Body */}
        <div
          className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]"
          style={{ backgroundColor: colors.background }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {selectedTemplate.fields.map((field) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
              >
                <label
                  className="block text-sm font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  {field.label}
                  {field.required && (
                    <span className="ml-1" style={{ color: colors.danger }}>
                      *
                    </span>
                  )}
                </label>

                {field.type === "textarea" ? (
                  <textarea
                    className="w-full px-4 py-3 rounded-xl focus:outline-none transition-all"
                    style={{
                      backgroundColor: colors.surface,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                      minHeight: "100px",
                    }}
                    value={documentFormData[field.id] || ""}
                    onChange={(e) =>
                      handleInputChange(field.id, e.target.value)
                    }
                    required={field.required}
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                    onFocus={(e) =>
                      (e.target.style.borderColor = colors.primary)
                    }
                    onBlur={(e) => (e.target.style.borderColor = colors.border)}
                  />
                ) : field.type === "select" ? (
                  <select
                    className="w-full px-4 py-3 rounded-xl focus:outline-none transition-all appearance-none"
                    style={{
                      backgroundColor: colors.surface,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='${encodeURIComponent(colors.textSecondary)}' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 1rem center",
                      backgroundSize: "16px",
                    }}
                    value={documentFormData[field.id] || ""}
                    onChange={(e) =>
                      handleInputChange(field.id, e.target.value)
                    }
                    required={field.required}
                    onFocus={(e) =>
                      (e.target.style.borderColor = colors.primary)
                    }
                    onBlur={(e) => (e.target.style.borderColor = colors.border)}
                  >
                    <option value="" style={{ color: colors.textTertiary }}>
                      Select {field.label}
                    </option>
                    {field.options?.map((option, idx) => (
                      <option
                        key={idx}
                        value={option}
                        style={{ color: colors.textPrimary }}
                      >
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    className="w-full px-4 py-3 rounded-xl focus:outline-none transition-all"
                    style={{
                      backgroundColor: colors.surface,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                    }}
                    value={documentFormData[field.id] || ""}
                    onChange={(e) =>
                      handleInputChange(field.id, e.target.value)
                    }
                    required={field.required}
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                    onFocus={(e) =>
                      (e.target.style.borderColor = colors.primary)
                    }
                    onBlur={(e) => (e.target.style.borderColor = colors.border)}
                  />
                )}
              </motion.div>
            ))}
          </div>

          {/* Footer Actions */}
          <div
            className="flex gap-4 mt-8 pt-6 border-t"
            style={{ borderColor: colors.divider }}
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSaveDocument}
              disabled={isUploading}
              className="flex-1 px-6 py-3.5 rounded-xl font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: colors.gradientPrimary,
                color: "white",
                boxShadow: `0 4px 12px ${colors.primary}30`,
              }}
            >
              {isUploading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Creating Document...</span>
                </>
              ) : (
                <>
                  <Save size={20} />
                  <span>Save Document</span>
                </>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedTemplate(null)}
              disabled={isUploading}
              className="flex-1 px-6 py-3.5 rounded-xl font-medium transition-all disabled:opacity-50"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
              }}
            >
              Cancel
            </motion.button>
          </div>

          {/* Form progress indicator */}
          <div
            className="mt-4 text-xs text-right"
            style={{ color: colors.textTertiary }}
          >
            {
              Object.keys(documentFormData).filter(
                (key) => documentFormData[key],
              ).length
            }{" "}
            of {selectedTemplate.fields.length} fields completed
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default DocumentFormModal;
