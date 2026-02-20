// @/pages/ProjectLeader/Dashboard/ResourcesTab/DocumentsVault/uploadModal.tsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  X,
  Loader2,
  AlertCircle,
  File,
  CheckCircle,
} from "lucide-react";
import { UploadModalProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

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

const UploadModal: React.FC<UploadModalProps> = ({
  showUploadDocumentModal,
  isUploading,
  fileInputRef,
  setShowUploadDocumentModal,
  handleUploadDocument,
}) => {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState(0);

  React.useEffect(() => {
    if (isUploading) {
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 95) {
            clearInterval(interval);
            return 95;
          }
          return prev + 5;
        });
      }, 100);
      return () => clearInterval(interval);
    } else {
      setUploadProgress(0);
      setSelectedFile(null);
    }
  }, [isUploading]);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
      handleUploadDocument(files);
    }
  };

  if (!showUploadDocumentModal) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        onClick={() => !isUploading && setShowUploadDocumentModal(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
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
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: colors.gradientSubtle,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <Upload size={20} color={colors.primary} />
              </div>
              <div>
                <h3
                  className="text-lg font-semibold tracking-tight"
                  style={{ color: colors.textPrimary }}
                >
                  Upload Document
                </h3>
                <p
                  className="text-xs mt-1"
                  style={{ color: colors.textSecondary }}
                >
                  Add files to your document vault
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: colors.background }}
              whileTap={{ scale: 0.95 }}
              onClick={() => !isUploading && setShowUploadDocumentModal(false)}
              disabled={isUploading}
              className="p-2 rounded-lg transition-all disabled:opacity-50"
              style={{
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
              }}
            >
              <X
                size={18}
                color={isUploading ? colors.textTertiary : colors.textSecondary}
              />
            </motion.button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Upload Area */}
            <motion.div
              whileHover={!isUploading ? { scale: 1.02 } : {}}
              whileTap={!isUploading ? { scale: 0.98 } : {}}
              className={`relative rounded-xl p-8 text-center cursor-pointer transition-all ${
                !isUploading ? "cursor-pointer" : "cursor-default"
              }`}
              style={{
                border: `2px dashed ${isUploading ? colors.primary : colors.border}`,
                backgroundColor: isUploading
                  ? `${colors.primary}05`
                  : colors.background,
              }}
              onClick={() => !isUploading && fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                multiple={false}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(e.target.files)}
                disabled={isUploading}
              />

              {isUploading ? (
                <>
                  {/* Upload Progress */}
                  <div className="mb-4">
                    <div className="relative w-20 h-20 mx-auto mb-4">
                      <svg className="w-20 h-20 transform -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          stroke={colors.divider}
                          strokeWidth="4"
                          fill="none"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          stroke={colors.primary}
                          strokeWidth="4"
                          fill="none"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 36}`}
                          strokeDashoffset={`${2 * Math.PI * 36 * (1 - uploadProgress / 100)}`}
                          style={{ transition: "stroke-dashoffset 0.2s" }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span
                          className="text-sm font-semibold"
                          style={{ color: colors.primary }}
                        >
                          {uploadProgress}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedFile && (
                    <div className="mb-3">
                      <p
                        className="text-sm font-medium mb-1 truncate"
                        style={{ color: colors.textPrimary }}
                      >
                        {selectedFile.name}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: colors.textTertiary }}
                      >
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  )}

                  <p
                    className="text-sm font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    Uploading document...
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: colors.textTertiary }}
                  >
                    Please don't close this window
                  </p>
                </>
              ) : selectedFile ? (
                <>
                  {/* File Selected State */}
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{
                      background: colors.gradientSubtle,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <File size={28} color={colors.primary} />
                  </div>
                  <p
                    className="text-sm font-medium mb-1"
                    style={{ color: colors.textPrimary }}
                  >
                    {selectedFile.name}
                  </p>
                  <p
                    className="text-xs mb-4"
                    style={{ color: colors.textTertiary }}
                  >
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready
                    to upload
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle size={16} color={colors.success} />
                    <span className="text-xs" style={{ color: colors.success }}>
                      File selected
                    </span>
                  </div>
                </>
              ) : (
                <>
                  {/* Default State */}
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{
                      background: colors.gradientSubtle,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <Upload size={28} color={colors.primary} />
                  </div>
                  <p
                    className="text-sm font-medium mb-1"
                    style={{ color: colors.textPrimary }}
                  >
                    Click to select file
                  </p>
                  <p
                    className="text-xs mb-4"
                    style={{ color: colors.textSecondary }}
                  >
                    or drag and drop here
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {["PDF", "DOCX", "XLSX", "Images"].map((type) => (
                      <span
                        key={type}
                        className="px-2 py-1 rounded-md text-xs"
                        style={{
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textTertiary,
                        }}
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </motion.div>

            {/* Upload Progress Message */}
            {isUploading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 rounded-lg"
                style={{
                  backgroundColor: `${colors.warning}10`,
                  border: `1px solid ${colors.warning}30`,
                }}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle size={16} color={colors.warning} />
                  <p className="text-xs" style={{ color: colors.warning }}>
                    Upload in progress. Please don't close this window.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Supported Formats Info */}
            {!isUploading && !selectedFile && (
              <p
                className="text-xs text-center mt-4"
                style={{ color: colors.textTertiary }}
              >
                Supports: PDF, DOCX, XLSX, PPTX, TXT, Images (max 50MB)
              </p>
            )}

            {/* Footer Actions */}
            <div
              className="flex gap-3 pt-6 mt-4"
              style={{ borderTop: `1px solid ${colors.divider}` }}
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (isUploading) {
                    // Don't close while uploading
                    return;
                  }
                  setShowUploadDocumentModal(false);
                }}
                disabled={isUploading}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: isUploading
                    ? colors.gradientPrimary
                    : colors.primary,
                  color: "white",
                  boxShadow: `0 4px 12px ${colors.primary}30`,
                  opacity: isUploading ? 0.7 : 1,
                }}
              >
                {isUploading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" color="white" />
                    <span>Uploading... {uploadProgress}%</span>
                  </>
                ) : (
                  <>
                    <Upload size={16} color="white" />
                    <span>{selectedFile ? "Upload File" : "Done"}</span>
                  </>
                )}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (!isUploading) {
                    setSelectedFile(null);
                    setShowUploadDocumentModal(false);
                  }
                }}
                disabled={isUploading}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                style={{
                  backgroundColor: colors.background,
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                }}
              >
                {isUploading ? "Uploading..." : "Cancel"}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default UploadModal;
