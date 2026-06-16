// @/pages/ProjectMember/Dashboard/DocumentsTab/documentList.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Folder,
  Search,
  FileText,
  Eye,
  Download,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { DocumentListProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

// Premium color palette matching the dashboard index
const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  accentWarm: "#F59E0B",
  success: "#10B981",
  danger: "#EF4444",
  info: "#3B82F6",
  violet: "#8B5CF6",
  border: "#E5E7EB",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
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

// Get color by file type for physical folders
const getFolderColor = (type: string): string => {
  switch (type.toLowerCase()) {
    case "pdf":
      return colors.danger;
    case "docx":
    case "doc":
    case "word":
      return colors.info;
    case "xlsx":
    case "xls":
    case "csv":
    case "excel":
      return colors.success;
    case "jpg":
    case "jpeg":
    case "png":
    case "gif":
    case "svg":
    case "image":
      return colors.accentWarm;
    case "contract":
      return colors.accentWarm;
    case "invoice":
      return colors.success;
    case "report":
      return colors.info;
    case "proposal":
      return colors.violet;
    default:
      return colors.textSecondary;
  }
};

// Helper function to get file icon
const getFileIcon = (type: string, size = 18) => {
  const color = getFolderColor(type);
  return <FileText size={size} style={{ color }} />;
};

const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  isLoading,
  searchQuery,
  setSearchQuery,
  setShowUploadDocumentModal,
  setSelectedDocumentForSharing,
  handleDownloadDocument,
  handleDeleteDocument,
  teamMembers,
}) => {
  const [showSearch, setShowSearch] = useState(false);
  const [sortBy, setSortBy] = useState<"name" | "date" | "size">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Sort and Filter logic
  const filteredDocuments = documents.filter((doc) => {
    return (
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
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
      className="rounded-3xl overflow-hidden bg-white border border-gray-150 shadow-sm"
    >
      {/* Search and Sort Toolbar */}
      <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4 bg-gray-50/20">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 flex items-center justify-center text-[#993300] border border-orange-100/50">
            <Folder size={20} />
          </div>
          <div>
            <h3 className="text-base font-black text-gray-900 tracking-tight">
              Vault Documents Grid
            </h3>
            <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">
              Browse and Connect Shares
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Sorting Dropdown Link / Indicators */}
          <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-2xl">
            <button
              onClick={() => toggleSort("date")}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                sortBy === "date" ? "bg-white text-[#993300] shadow-sm" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Date
            </button>
            <button
              onClick={() => toggleSort("name")}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                sortBy === "name" ? "bg-white text-[#993300] shadow-sm" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Name
            </button>
            <button
              onClick={() => toggleSort("size")}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                sortBy === "size" ? "bg-white text-[#993300] shadow-sm" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Size
            </button>
          </div>

          {/* File Count Badge */}
          <div className="px-3.5 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-wider bg-orange-50 text-[#993300] border border-orange-100/40">
            {documents.length} Files
          </div>

          {/* Search Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSearch(!showSearch)}
            className="p-2 rounded-xl border border-gray-200 transition-all text-gray-500 bg-white shadow-sm"
            style={{
              backgroundColor: showSearch ? "rgba(153, 51, 0, 0.05)" : undefined,
              borderColor: showSearch ? "#993300" : undefined,
              color: showSearch ? "#993300" : undefined,
            }}
          >
            <Search size={14} />
          </motion.button>
        </div>
      </div>

      {/* Expandable Search Input */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden px-5 bg-gray-50/10"
          >
            <div className="relative mt-4">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents by filename or extension type..."
                className="w-full pl-10 pr-10 py-3 text-xs rounded-2xl outline-none transition-all border border-gray-250 bg-gray-50/30 focus:bg-white focus:border-[#993300] focus:ring-1 focus:ring-[#993300]/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-100"
                >
                  <X size={12} className="text-gray-400" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Files Display */}
      {isLoading ? (
        <div className="py-24 text-center">
          <div className="w-9 h-9 border-4 border-orange-100 border-t-[#993300] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
            Accessing vault files...
          </p>
        </div>
      ) : sortedDocuments.length === 0 ? (
        <div className="py-20 text-center max-w-sm mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-orange-50 flex items-center justify-center mx-auto mb-5 border border-orange-100/40">
            <FileText size={30} className="text-orange-400" />
          </div>
          <h3 className="text-sm font-black text-gray-800 tracking-tight">
            Vault is Empty
          </h3>
          <p className="text-xs text-gray-500 mt-1.5 mb-6 leading-relaxed font-medium">
            Upload external assets to begin organizing your workspace.
          </p>
          <div className="flex gap-2.5 justify-center">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowUploadDocumentModal(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm text-white"
              style={{ background: `linear-gradient(135deg, #993300 0%, #CC4400 100%)` }}
            >
              <Upload size={14} />
              Upload Asset
            </motion.button>
          </div>
        </div>
      ) : (
        /* Grid View: Tactile 3D Physical Folder Shape Explorer */
        <div className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedDocuments.map((doc) => {
              const currentFolderColor = getFolderColor(doc.type);
              return (
                <div key={doc.id} className="relative pt-6 group">
                  {/* Stacking physical sheet layers */}
                  <div className="absolute top-8 left-2 right-2 bottom-0 bg-gray-50 border border-gray-150 rounded-2xl transform rotate-2 opacity-50 z-0 pointer-events-none transition-transform duration-300 group-hover:rotate-4" />
                  <div className="absolute top-7 left-1.5 right-1.5 bottom-0 bg-gray-50/80 border border-gray-150 rounded-2xl transform -rotate-2 opacity-60 z-0 pointer-events-none transition-transform duration-300 group-hover:-rotate-4" />

                  {/* Folder Tab Shape */}
                  <div
                    className="absolute top-1 left-4 h-5 px-3.5 rounded-t-xl text-[9px] font-black uppercase text-white flex items-center justify-center shadow-sm z-25 transition-transform group-hover:-translate-y-0.5"
                    style={{ backgroundColor: currentFolderColor }}
                  >
                    {doc.type.toUpperCase()}
                  </div>

                  {/* Folder Main Body Card */}
                  <div className="relative border border-gray-200 rounded-b-2xl rounded-tr-2xl rounded-tl-none p-4 bg-white shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-40 group-hover:border-orange-200 z-20">
                    <div className="z-10">
                      {/* Card Header & floating tool actions */}
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors shadow-inner"
                          style={{ backgroundColor: `${currentFolderColor}12` }}
                        >
                          {getFileIcon(doc.type, 16)}
                        </div>

                        {/* Floating quick control panel */}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                          <button
                            onClick={() => setSelectedDocumentForSharing(doc)}
                            className="p-1.5 hover:bg-blue-50 border border-transparent hover:border-blue-100 rounded-lg text-gray-400 hover:text-blue-600 transition-all"
                            title="Sharing info"
                          >
                            <Eye size={12} />
                          </button>
                          <button
                            onClick={() => handleDownloadDocument(doc)}
                            className="p-1.5 hover:bg-orange-50 border border-transparent hover:border-orange-100 rounded-lg text-gray-400 hover:text-[#993300] transition-all"
                            title="Download"
                          >
                            <Download size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="p-1.5 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-lg text-gray-400 hover:text-red-600 transition-all"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Filename and details */}
                      <h4
                        className="text-xs font-black text-gray-800 mt-2.5 truncate pr-1 group-hover:text-[#993300] transition-colors"
                        title={doc.name}
                      >
                        {doc.name}
                      </h4>

                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-[10px] text-gray-400 font-bold">
                          {formatFileSize(doc.size)}
                        </span>
                        <span className="text-[9px] text-gray-300 font-bold">•</span>
                        <span className="text-[9px] text-gray-400 font-bold">{doc.uploadedAt}</span>
                      </div>
                    </div>

                    {/* Footer roadmap share node connector */}
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-semibold mt-auto z-10">
                      <div className="flex flex-col">
                        <span className="text-[7px] text-gray-400 font-black uppercase tracking-wider">Owner</span>
                        <span className="text-[10px] font-black text-gray-700 truncate max-w-[70px]">
                          {doc.uploadedByName?.split(" ")[0] || doc.uploadedBy}
                        </span>
                      </div>

                      {/* SVG Share Node Connection path */}
                      <div className="flex items-center">
                        {doc.sharedWith && doc.sharedWith.length > 0 ? (
                          <div className="flex items-center gap-1">
                            <svg className="w-8 h-4 flex-shrink-0" viewBox="0 0 32 16">
                              <line
                                x1="0"
                                y1="8"
                                x2="28"
                                y2="8"
                                stroke="#CC4400"
                                strokeWidth="1.5"
                                strokeDasharray="2 2"
                              />
                              <circle cx="28" cy="8" r="3" fill="#CC4400" className="animate-pulse" />
                            </svg>
                            <div className="flex -space-x-1 overflow-hidden">
                              {doc.sharedWith.slice(0, 2).map((memberId) => {
                                const member = teamMembers?.find((m) => m.id === memberId);
                                return (
                                  <img
                                    key={memberId}
                                    className="h-4.5 w-4.5 rounded-full ring-1 ring-white"
                                    src={
                                      member?.avatar ||
                                      `https://api.dicebear.com/7.x/initials/svg?seed=${member?.name || memberId}`
                                    }
                                    alt={member?.name}
                                    title={member?.name}
                                  />
                                );
                              })}
                              {doc.sharedWith.length > 2 && (
                                <span className="flex items-center justify-center w-4.5 h-4.5 rounded-full ring-1 ring-white bg-orange-50 text-[7px] font-black text-[#993300] border border-orange-100">
                                  +{doc.sharedWith.length - 2}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setSelectedDocumentForSharing(doc)}
                            className="flex items-center gap-0.5 text-gray-400 hover:text-[#993300] transition-colors"
                          >
                            <svg className="w-8 h-4 flex-shrink-0" viewBox="0 0 32 16">
                              <line
                                x1="0"
                                y1="8"
                                x2="28"
                                y2="8"
                                stroke="#E5E7EB"
                                strokeWidth="1.5"
                                strokeDasharray="2 2"
                              />
                              <circle cx="28" cy="8" r="3" fill="#9CA3AF" />
                            </svg>
                            <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 hover:underline">
                              Share
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default DocumentList;
