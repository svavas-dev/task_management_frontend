// @/pages/ProjectMember/Dashboard/DocumentsTab/documentStats.tsx
import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Folder,
  HardDrive,
  FileText,
  File,
  FileSpreadsheet,
  FileImage,
} from "lucide-react";
import { DocumentStatsProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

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

// Helper function to get file type icon
const getFileTypeIcon = (type: string, color: string) => {
  if (type.includes("pdf")) return <FileText size={16} color={color} />;
  if (type.includes("word")) return <FileText size={16} color={color} />;
  if (type.includes("excel") || type.includes("sheet"))
    return <FileSpreadsheet size={16} color={color} />;
  if (type.includes("image")) return <FileImage size={16} color={color} />;
  return <File size={16} color={color} />;
};

const DocumentStats: React.FC<DocumentStatsProps> = ({ documents }) => {
  // Calculate storage used
  const storageUsed = useMemo(() => {
    return documents.reduce((total, doc) => {
      const sizeInBytes = parseFloat(doc.size);
      return total + (isNaN(sizeInBytes) ? 0 : sizeInBytes);
    }, 0);
  }, [documents]);

  // Format storage for display
  const formatStorage = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024)
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const storageUsedFormatted = formatStorage(storageUsed);
  const storageUsedMB = storageUsed / (1024 * 1024);
  const totalStorageMB = 3.2 * 1024; // 3.2 GB in MB
  const storagePercentage = Math.min(
    (storageUsedMB / totalStorageMB) * 100,
    100,
  );
  const availableStorage = totalStorageMB - storageUsedMB;

  // Calculate file type statistics
  const stats = useMemo(
    () => [
      {
        label: "Total Documents",
        value: documents.length,
        icon: <Folder size={16} color={colors.primary} />,
        color: colors.primary,
      },
      {
        label: "PDF Files",
        value: documents.filter((d) => d.mimeType === "application/pdf").length,
        icon: getFileTypeIcon("pdf", colors.danger),
        color: colors.danger,
      },
      {
        label: "Word Docs",
        value: documents.filter(
          (d) =>
            d.mimeType?.includes("word") ||
            d.type === "docx" ||
            d.type === "doc",
        ).length,
        icon: getFileTypeIcon("word", colors.info),
        color: colors.info,
      },
      {
        label: "Excel Files",
        value: documents.filter(
          (d) =>
            d.mimeType?.includes("excel") ||
            d.type === "xlsx" ||
            d.type === "xls" ||
            d.type === "csv",
        ).length,
        icon: getFileTypeIcon("excel", colors.success),
        color: colors.success,
      },
      {
        label: "Images",
        value: documents.filter(
          (d) =>
            d.mimeType?.includes("image") ||
            ["jpg", "jpeg", "png", "gif", "svg"].includes(d.type),
        ).length,
        icon: getFileTypeIcon("image", colors.accentWarm),
        color: colors.accentWarm,
      },
      {
        label: "Other",
        value: documents.filter((d) => {
          const type = d.mimeType || d.type;
          return (
            !type?.includes("pdf") &&
            !type?.includes("word") &&
            !type?.includes("excel") &&
            !type?.includes("sheet") &&
            !type?.includes("image")
          );
        }).length,
        icon: <File size={16} color={colors.textSecondary} />,
        color: colors.textSecondary,
      },
    ],
    [documents],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-2xl overflow-hidden h-full flex flex-col"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 8px 30px ${colors.shadow}`,
      }}
    >
      {/* Header - Reduced padding */}
      <div
        className="p-3 border-b flex-shrink-0"
        style={{ borderColor: colors.divider }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: colors.gradientSubtle,
              border: `1px solid ${colors.border}`,
            }}
          >
            <HardDrive size={16} color={colors.primary} />
          </div>
          <div>
            <h3
              className="text-base font-semibold tracking-tight"
              style={{ color: colors.textPrimary }}
            >
              Document Statistics
            </h3>
            <p className="text-xs" style={{ color: colors.textTertiary }}>
              Overview of your document vault
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable Content Area - Reduced padding */}
      <div className="p-4 flex-grow overflow-y-auto">
        {/* Stats Grid - Smaller boxes */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="rounded-xl p-2"
              style={{
                backgroundColor: colors.cardBg,
                border: `1px solid ${colors.border}`,
              }}
              whileHover={{
                y: -1,
                boxShadow: `0 4px 12px ${colors.shadow}`,
              }}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center"
                  style={{
                    background: colors.gradientSubtle,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  {stat.icon}
                </div>
                <span
                  className="text-[10px] font-medium truncate"
                  style={{ color: colors.textSecondary }}
                >
                  {stat.label}
                </span>
              </div>
              <p
                className="text-base font-semibold tracking-tight ml-[26px]"
                style={{ color: colors.textPrimary }}
              >
                {stat.value}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Storage Usage - More compact */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-3 pt-3"
          style={{ borderTop: `1px solid ${colors.divider}` }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <HardDrive size={14} color={colors.textSecondary} />
              <span
                className="text-xs font-medium"
                style={{ color: colors.textPrimary }}
              >
                Storage Usage
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="text-xs font-medium"
                style={{ color: colors.textPrimary }}
              >
                {storageUsedFormatted}
              </span>
              <span
                className="text-[10px]"
                style={{ color: colors.textTertiary }}
              >
                / 3.2 GB
              </span>
            </div>
          </div>

          {/* Progress Bar - Thinner */}
          <div className="relative">
            <div
              className="w-full h-1 rounded-full overflow-hidden"
              style={{ backgroundColor: `${colors.primary}10` }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${storagePercentage}%` }}
                transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{
                  background: colors.gradientPrimary,
                }}
              />
            </div>
          </div>

          {/* Storage Details - Compact */}
          <div className="flex justify-between items-center mt-1.5">
            <div className="flex items-center gap-1.5">
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: colors.primary }}
              />
              <span
                className="text-[10px]"
                style={{ color: colors.textSecondary }}
              >
                Used ({Math.round(storagePercentage)}%)
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: colors.textLight }}
              />
              <span
                className="text-[10px]"
                style={{ color: colors.textSecondary }}
              >
                Available ({formatStorage(availableStorage * 1024 * 1024)})
              </span>
            </div>
          </div>

          {/* Quick Stats - More compact */}
          <div className="grid grid-cols-3 gap-1 mt-2">
            <div
              className="rounded-lg p-1.5 text-center"
              style={{ backgroundColor: colors.background }}
            >
              <p
                className="text-[9px] mb-0.5"
                style={{ color: colors.textTertiary }}
              >
                Avg. Size
              </p>
              <p
                className="text-xs font-medium"
                style={{ color: colors.textPrimary }}
              >
                {documents.length > 0
                  ? formatStorage(storageUsed / documents.length)
                  : "0 B"}
              </p>
            </div>
            <div
              className="rounded-lg p-1.5 text-center"
              style={{ backgroundColor: colors.background }}
            >
              <p
                className="text-[9px] mb-0.5"
                style={{ color: colors.textTertiary }}
              >
                Largest
              </p>
              <p
                className="text-xs font-medium truncate"
                style={{ color: colors.textPrimary }}
              >
                {documents.length > 0
                  ? formatStorage(
                      Math.max(
                        ...documents.map((d) => parseFloat(d.size) || 0),
                      ),
                    )
                  : "0 B"}
              </p>
            </div>
            <div
              className="rounded-lg p-1.5 text-center"
              style={{ backgroundColor: colors.background }}
            >
              <p
                className="text-[9px] mb-0.5"
                style={{ color: colors.textTertiary }}
              >
                Smallest
              </p>
              <p
                className="text-xs font-medium truncate"
                style={{ color: colors.textPrimary }}
              >
                {documents.length > 0
                  ? formatStorage(
                      Math.min(
                        ...documents.map((d) => parseFloat(d.size) || Infinity),
                      ),
                    )
                  : "0 B"}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default DocumentStats;
