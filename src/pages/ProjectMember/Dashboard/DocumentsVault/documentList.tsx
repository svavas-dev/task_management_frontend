// @/pages/ProjectMember/Dashboard/DocumentsTab/documentList.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Folder,
  Filter,
  Search,
  FileText,
  Eye,
  Download,
  Trash2,
  FilePlus,
  Upload,
  X,
  ChevronDown,
  Grid,
  List,
  Share2,
} from "lucide-react";
import { DocumentListProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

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

// Helper function to format file size
const formatFileSize = (size: string): string => {
  const bytes = parseFloat(size);
  if (isNaN(bytes)) return "Unknown";

  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
};

// Helper function to get file icon based on type
const getFileIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case "pdf":
      return <FileText size={20} style={{ color: colors.danger }} />;
    case "docx":
    case "doc":
      return <FileText size={20} style={{ color: colors.info }} />;
    case "xlsx":
    case "xls":
    case "csv":
      return <FileText size={20} style={{ color: colors.success }} />;
    case "jpg":
    case "jpeg":
    case "png":
    case "gif":
    case "svg":
      return <FileText size={20} style={{ color: colors.accentWarm }} />;
    default:
      return <FileText size={20} style={{ color: colors.textSecondary }} />;
  }
};

const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  isLoading,
  searchQuery,
  setSearchQuery,
  setShowUploadDocumentModal,
  setShowDocumentTemplateModal,
  setSelectedDocumentForSharing,
  handleDownloadDocument,
  handleDeleteDocument,
}) => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [showSearch, setShowSearch] = useState(false);
  const [filterBy] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"name" | "date" | "size">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.type.toLowerCase().includes(searchQuery.toLowerCase());

    if (filterBy === "all") return matchesSearch;
    if (filterBy === "shared")
      return matchesSearch && doc.sharedWith && doc.sharedWith.length > 0;
    return matchesSearch && doc.type.toLowerCase() === filterBy;
  });

  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    if (sortBy === "name") {
      return sortOrder === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    }
    if (sortBy === "size") {
      const sizeA = parseFloat(a.size) || 0;
      const sizeB = parseFloat(b.size) || 0;
      return sortOrder === "asc" ? sizeA - sizeB : sizeB - sizeA;
    }
    // date
    return sortOrder === "asc"
      ? new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
      : new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
  });

  const toggleSort = (field: "name" | "date" | "size") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-2xl overflow-hidden"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 8px 30px ${colors.shadow}`,
      }}
    >
      {/* Header */}
      <div className="p-6 border-b" style={{ borderColor: colors.divider }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: colors.gradientSubtle,
                border: `1px solid ${colors.border}`,
              }}
            >
              <Folder size={20} style={{ color: colors.primary }} />
            </div>
            <div>
              <h3
                className="text-lg font-semibold tracking-tight"
                style={{ color: colors.textPrimary }}
              >
                Document Vault
              </h3>
              <p
                className="text-xs mt-1"
                style={{ color: colors.textTertiary }}
              >
                Manage and organize your documents
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Document count badge */}
            <div
              className="px-3 py-1.5 rounded-lg text-sm font-medium"
              style={{
                backgroundColor: `${colors.primary}10`,
                color: colors.primary,
              }}
            >
              {documents.length} documents
            </div>

            {/* View mode toggle */}
            <div
              className="flex items-center gap-1 p-1 rounded-lg"
              style={{ backgroundColor: colors.background }}
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode("list")}
                className="p-2 rounded-md transition-all"
                style={{
                  backgroundColor:
                    viewMode === "list" ? colors.surface : "transparent",
                  color:
                    viewMode === "list" ? colors.primary : colors.textTertiary,
                  boxShadow:
                    viewMode === "list" ? `0 2px 8px ${colors.shadow}` : "none",
                }}
              >
                <List size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode("grid")}
                className="p-2 rounded-md transition-all"
                style={{
                  backgroundColor:
                    viewMode === "grid" ? colors.surface : "transparent",
                  color:
                    viewMode === "grid" ? colors.primary : colors.textTertiary,
                  boxShadow:
                    viewMode === "grid" ? `0 2px 8px ${colors.shadow}` : "none",
                }}
              >
                <Grid size={16} />
              </motion.button>
            </div>

            {/* Search toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 rounded-lg transition-all"
              style={{
                backgroundColor: showSearch
                  ? `${colors.primary}10`
                  : "transparent",
                color: showSearch ? colors.primary : colors.textSecondary,
                border: `1px solid ${showSearch ? colors.primary : colors.border}`,
              }}
            >
              <Search size={16} />
            </motion.button>

            {/* Filter dropdown */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {}}
                className="p-2 rounded-lg transition-all flex items-center gap-1"
                style={{
                  backgroundColor:
                    filterBy !== "all" ? `${colors.primary}10` : "transparent",
                  color:
                    filterBy !== "all" ? colors.primary : colors.textSecondary,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <Filter size={16} />
                {filterBy !== "all" && (
                  <span className="text-xs font-medium">{filterBy}</span>
                )}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="relative mt-4">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2"
                  style={{ color: colors.textTertiary }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search documents by name or type..."
                  className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg outline-none transition-all"
                  style={{
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="py-20 text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-10 h-10 mx-auto mb-4 rounded-full border-2 border-t-transparent"
            style={{
              borderColor: `${colors.primary}40`,
              borderTopColor: colors.primary,
            }}
          />
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            Loading documents...
          </p>
        </div>
      ) : documents.length === 0 ? (
        <div className="py-16 text-center">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{
              background: colors.gradientSubtle,
              border: `1px solid ${colors.border}`,
            }}
          >
            <FileText size={32} style={{ color: colors.textTertiary }} />
          </div>
          <h3
            className="text-lg font-semibold mb-2"
            style={{ color: colors.textPrimary }}
          >
            No Documents Found
          </h3>
          <p className="text-sm mb-8" style={{ color: colors.textSecondary }}>
            Upload your first document or create one from templates.
          </p>
          <div className="flex gap-3 justify-center">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowUploadDocumentModal(true)}
              className="px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"
              style={{
                background: colors.gradientPrimary,
                color: "white",
                boxShadow: `0 4px 12px ${colors.primary}30`,
              }}
            >
              <Upload size={16} />
              Upload Document
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowDocumentTemplateModal(true)}
              className="px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.primary,
              }}
            >
              <FilePlus size={16} />
              Create Template
            </motion.button>
          </div>
        </div>
      ) : viewMode === "list" ? (
        /* Table View */
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                <th className="text-left py-4 px-6">
                  <button
                    onClick={() => toggleSort("name")}
                    className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider"
                    style={{ color: colors.textSecondary }}
                  >
                    Document Name
                    {sortBy === "name" && (
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${sortOrder === "asc" ? "rotate-180" : ""}`}
                      />
                    )}
                  </button>
                </th>
                <th className="text-left py-4 px-4">
                  <span
                    className="text-xs font-medium uppercase tracking-wider"
                    style={{ color: colors.textSecondary }}
                  >
                    Type
                  </span>
                </th>
                <th className="text-left py-4 px-4">
                  <button
                    onClick={() => toggleSort("size")}
                    className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider"
                    style={{ color: colors.textSecondary }}
                  >
                    Size
                    {sortBy === "size" && (
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${sortOrder === "asc" ? "rotate-180" : ""}`}
                      />
                    )}
                  </button>
                </th>
                <th className="text-left py-4 px-4">
                  <button
                    onClick={() => toggleSort("date")}
                    className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider"
                    style={{ color: colors.textSecondary }}
                  >
                    Uploaded
                    {sortBy === "date" && (
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${sortOrder === "asc" ? "rotate-180" : ""}`}
                      />
                    )}
                  </button>
                </th>
                <th className="text-left py-4 px-4">
                  <span
                    className="text-xs font-medium uppercase tracking-wider"
                    style={{ color: colors.textSecondary }}
                  >
                    Uploaded By
                  </span>
                </th>
                <th className="text-left py-4 px-4">
                  <span
                    className="text-xs font-medium uppercase tracking-wider"
                    style={{ color: colors.textSecondary }}
                  >
                    Status
                  </span>
                </th>
                <th className="text-left py-4 px-4">
                  <span
                    className="text-xs font-medium uppercase tracking-wider"
                    style={{ color: colors.textSecondary }}
                  >
                    Actions
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedDocuments.map((doc, index) => (
                <motion.tr
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group"
                  style={{
                    borderBottom: `1px solid ${colors.divider}`,
                  }}
                  whileHover={{ backgroundColor: colors.cardBg }}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{
                          background: colors.gradientSubtle,
                          border: `1px solid ${colors.border}`,
                        }}
                      >
                        {getFileIcon(doc.type)}
                      </div>
                      <div>
                        <p
                          className="text-sm font-medium"
                          style={{ color: colors.textPrimary }}
                        >
                          {doc.name}
                        </p>
                        {doc.sharedWith && doc.sharedWith.length > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <Share2
                              size={10}
                              style={{ color: colors.textTertiary }}
                            />
                            <span
                              className="text-xs"
                              style={{ color: colors.textTertiary }}
                            >
                              Shared with {doc.sharedWith.length}{" "}
                              {doc.sharedWith.length === 1
                                ? "person"
                                : "people"}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className="px-2.5 py-1 rounded-md text-xs font-medium"
                      style={{
                        backgroundColor: `${colors.primary}10`,
                        color: colors.textSecondary,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      {doc.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      {formatFileSize(doc.size)}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      {doc.uploadedAt}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      {doc.uploadedByName || doc.uploadedBy}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                        doc.status === "uploaded"
                          ? "bg-green-100 text-green-800"
                          : doc.status === "processing"
                            ? "bg-yellow-100 text-yellow-800"
                            : doc.status === "failed"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setSelectedDocumentForSharing(doc)}
                        className="p-2 rounded-lg transition-all"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                        }}
                        title="Share document"
                      >
                        <Eye size={14} style={{ color: colors.info }} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDownloadDocument(doc)}
                        className="p-2 rounded-lg transition-all"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                        }}
                        title="Download document"
                      >
                        <Download size={14} style={{ color: colors.primary }} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDeleteDocument(doc.id)}
                        className="p-2 rounded-lg transition-all"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                        }}
                        title="Delete document"
                      >
                        <Trash2 size={14} style={{ color: colors.danger }} />
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid View */
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedDocuments.map((doc, index) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="rounded-xl p-4 group"
                style={{
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.border}`,
                }}
                whileHover={{
                  y: -4,
                  boxShadow: `0 12px 30px ${colors.shadowStrong}`,
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{
                      background: colors.gradientSubtle,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    {getFileIcon(doc.type)}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setSelectedDocumentForSharing(doc)}
                      className="p-1.5 rounded-lg"
                      style={{ color: colors.info }}
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      onClick={() => handleDownloadDocument(doc)}
                      className="p-1.5 rounded-lg"
                      style={{ color: colors.primary }}
                    >
                      <Download size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteDocument(doc.id)}
                      className="p-1.5 rounded-lg"
                      style={{ color: colors.danger }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <h4
                  className="text-sm font-medium mb-1 truncate"
                  style={{ color: colors.textPrimary }}
                >
                  {doc.name}
                </h4>

                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="px-2 py-0.5 rounded-md text-xs"
                    style={{
                      backgroundColor: `${colors.primary}10`,
                      color: colors.textSecondary,
                    }}
                  >
                    {doc.type.toUpperCase()}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: colors.textTertiary }}
                  >
                    {formatFileSize(doc.size)}
                  </span>
                </div>

                <div
                  className="flex items-center justify-between text-xs"
                  style={{ color: colors.textTertiary }}
                >
                  <span>{doc.uploadedByName || doc.uploadedBy}</span>
                  <span>{doc.uploadedAt}</span>
                </div>

                {doc.sharedWith && doc.sharedWith.length > 0 && (
                  <div
                    className="mt-2 pt-2"
                    style={{ borderTop: `1px solid ${colors.divider}` }}
                  >
                    <div
                      className="flex items-center gap-1 text-xs"
                      style={{ color: colors.textTertiary }}
                    >
                      <Share2 size={12} />
                      <span>Shared with {doc.sharedWith.length}</span>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default DocumentList;
