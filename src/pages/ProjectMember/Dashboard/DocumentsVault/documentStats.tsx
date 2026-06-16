// @/pages/ProjectMember/Dashboard/DocumentsTab/documentStats.tsx
import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  HardDrive,
  FileText,
  File,
  FileSpreadsheet,
  FileImage,
  Layers,
} from "lucide-react";
import { DocumentStatsProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

// Premium dashboard colors matching the dashboard index
const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  secondary: "#B45309",
  background: "#F9FAFB",
  surface: "#FFFFFF",
  accentWarm: "#F59E0B",
  success: "#10B981",
  danger: "#EF4444",
  info: "#3B82F6",
  violet: "#8B5CF6",
  border: "#E5E7EB",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
};

const getFileTypeIcon = (type: string, color: string) => {
  if (type.includes("pdf")) return <FileText size={14} style={{ color }} />;
  if (type.includes("word")) return <FileText size={14} style={{ color }} />;
  if (type.includes("excel") || type.includes("sheet"))
    return <FileSpreadsheet size={14} style={{ color }} />;
  if (type.includes("image")) return <FileImage size={14} style={{ color }} />;
  return <File size={14} className="text-gray-400" />;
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
  const storagePercentage = Math.max(Math.min((storageUsedMB / totalStorageMB) * 100, 100), 0.5); // Min 0.5% for visibility
  const availableStorage = totalStorageMB - storageUsedMB;

  // File type stats config
  const stats = useMemo(
    () => [
      {
        label: "Total Files",
        value: documents.length,
        icon: <Layers size={14} style={{ color: colors.primary }} />,
        color: colors.primary,
        borderColor: "rgba(153, 51, 0, 0.2)",
      },
      {
        label: "PDF Files",
        value: documents.filter((d) => d.mimeType === "application/pdf").length,
        icon: getFileTypeIcon("pdf", colors.danger),
        color: colors.danger,
        borderColor: "rgba(239, 68, 68, 0.2)",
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
        borderColor: "rgba(59, 130, 246, 0.2)",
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
        borderColor: "rgba(16, 185, 129, 0.2)",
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
        borderColor: "rgba(245, 158, 11, 0.2)",
      },
      {
        label: "Others",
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
        icon: <File size={14} className="text-gray-400" />,
        color: colors.textSecondary,
        borderColor: "rgba(107, 114, 128, 0.2)",
      },
    ],
    [documents],
  );

  // Gauge configurations
  const radius = 46;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (storagePercentage / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-3xl p-6 bg-white border border-gray-150 shadow-sm flex flex-col justify-between h-full relative overflow-hidden group"
    >
      {/* Decorative background circle */}
      <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-orange-50/20 rounded-full blur-3xl pointer-events-none z-0" />

      <div className="z-10 flex-grow">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-50 flex items-center justify-center text-[#993300] shadow-inner border border-orange-100/40">
              <HardDrive size={18} />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900 tracking-tight">
                Vault Health & Metrics
              </h3>
              <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">
                Storage Allocation Systems
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[9px] font-black tracking-wider uppercase bg-orange-50 text-[#993300] border border-orange-100">
            Storage Gauge
          </span>
        </div>

        {/* Circular Storage Burn Gauge section */}
        <div className="flex flex-col sm:flex-row items-center gap-6 mb-6 p-4 rounded-2xl bg-gray-50/40 border border-gray-100 shadow-sm">
          {/* SVG Circular Progress */}
          <div className="relative w-28 h-28 flex-shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="56"
                cy="56"
                r={radius}
                stroke="rgba(243, 244, 246, 1)"
                strokeWidth={strokeWidth}
                fill="none"
              />
              {/* Active track */}
              <motion.circle
                cx="56"
                cy="56"
                r={radius}
                stroke="url(#storageBurnGradient)"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                strokeLinecap="round"
                fill="none"
              />
              <defs>
                <linearGradient id="storageBurnGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#993300" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
            </svg>
            {/* Center Info Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-base font-black text-gray-900">
                {storagePercentage < 0.1 ? "0.0%" : `${storagePercentage.toFixed(1)}%`}
              </span>
              <span className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">
                Allocated
              </span>
            </div>
          </div>

          {/* Details column */}
          <div className="flex-grow space-y-2.5 w-full">
            <div className="flex items-center justify-between border-b border-gray-100 pb-1.5">
              <span className="text-[10px] text-gray-400 font-bold uppercase">Used Capacity</span>
              <span className="text-xs font-black text-[#993300]">{storageUsedFormatted}</span>
            </div>
            <div className="flex items-center justify-between border-b border-gray-100 pb-1.5">
              <span className="text-[10px] text-gray-400 font-bold uppercase">Available Space</span>
              <span className="text-xs font-bold text-gray-700">
                {formatStorage(availableStorage * 1024 * 1024)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-400 font-bold uppercase">Total Budget</span>
              <span className="text-xs font-bold text-gray-500">3.2 GB</span>
            </div>
          </div>
        </div>

        {/* Stats Grid of Category Cards */}
        <div className="grid grid-cols-3 gap-2">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.04 }}
              whileHover={{ y: -1, scale: 1.01 }}
              className="rounded-xl p-2.5 border bg-gray-50/35 hover:bg-white transition-all flex flex-col justify-between"
              style={{ borderLeft: `3px solid ${stat.color}` }}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-[9px] font-bold text-gray-400 truncate uppercase tracking-wider">
                  {stat.label.split(" ")[0]}
                </span>
                <div className="p-0.5 rounded-lg flex-shrink-0 bg-gray-100/60">
                  {stat.icon}
                </div>
              </div>
              <p className="text-sm font-black text-gray-950 mt-1 leading-tight pl-0.5">
                {stat.value}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Metric Detail Glass Cards */}
      <div className="z-10 grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100">
        <div className="rounded-xl p-2 bg-gray-50/50 border border-gray-100 text-center">
          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wide">
            Avg. Size
          </p>
          <p className="text-[10px] font-black text-gray-800 mt-0.5 truncate">
            {documents.length > 0
              ? formatStorage(storageUsed / documents.length)
              : "0 B"}
          </p>
        </div>
        <div className="rounded-xl p-2 bg-gray-50/50 border border-gray-100 text-center">
          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wide">
            Largest
          </p>
          <p className="text-[10px] font-black text-gray-800 mt-0.5 truncate">
            {documents.length > 0
              ? formatStorage(
                  Math.max(...documents.map((d) => parseFloat(d.size) || 0))
                )
              : "0 B"}
          </p>
        </div>
        <div className="rounded-xl p-2 bg-gray-50/50 border border-gray-100 text-center">
          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wide">
            Smallest
          </p>
          <p className="text-[10px] font-black text-gray-800 mt-0.5 truncate">
            {documents.length > 0
              ? formatStorage(
                  Math.min(...documents.map((d) => parseFloat(d.size) || Infinity))
                )
              : "0 B"}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default DocumentStats;
