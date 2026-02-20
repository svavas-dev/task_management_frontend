// @/pages/ProjectMember/Dashboard/DocumentsTab/index.tsx
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { 
  FilePlus, Upload, X, Loader2, FileText, Folder, HardDrive, 
  Download, Trash2, Search, Grid, List, Share2, Users, 
  UserCheck, AlertCircle, File, CheckCircle, User, Mail,
  ChevronDown
} from 'lucide-react';
import { 
  uploadProjectDocument, 
  attachDocumentToProject, 
  getProjectDocuments,
  getProjectTeamMembers 
} from '@/services/pis.service';

// ============================================================================
// TYPES
// ============================================================================

export interface ProjectDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
  uploadedBy: string;
  uploadedByName?: string;
  tags: string[];
  url: string;
  projectId: string;
  mimeType: string;
  status: 'pending' | 'uploaded' | 'processing' | 'failed';
  sharedWith?: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface ApiDocument {
  id: string;
  name: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
  uploadedBy: string;
  uploadedByName?: string;
  fileUrl: string;
  projectId: string;
  sharedWith?: string[];
}

export interface ApiTeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface DocumentsTabProps {
  projectId: string;
}

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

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
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle: "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const getFileType = (mimeType: string): string => {
  const mimeMap: Record<string, string> = {
    'application/pdf': 'PDF',
    'application/msword': 'Word',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
    'application/vnd.ms-excel': 'Excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
    'application/vnd.ms-powerpoint': 'PowerPoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint',
    'text/plain': 'Text',
    'image/jpeg': 'JPEG',
    'image/png': 'PNG',
    'image/gif': 'GIF',
  };
  return mimeMap[mimeType] || mimeType.split('/')[1] || 'File';
};

const formatFileSize = (size: string): string => {
  const bytes = parseFloat(size);
  if (isNaN(bytes)) return 'Unknown';
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
};

const getFileIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'pdf':
      return <FileText size={20} color={colors.danger} />;
    case 'docx':
    case 'doc':
      return <FileText size={20} color={colors.info} />;
    case 'xlsx':
    case 'xls':
    case 'csv':
      return <FileText size={20} color={colors.success} />;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'svg':
      return <FileText size={20} color={colors.accentWarm} />;
    default:
      return <FileText size={20} color={colors.textSecondary} />;
  }
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

// ----------------------------------------------------------------------------
// DocumentActions Component
// ----------------------------------------------------------------------------
interface DocumentActionsProps {
  setShowUploadDocumentModal: (show: boolean) => void;
}

const DocumentActions: React.FC<DocumentActionsProps> = ({
  setShowUploadDocumentModal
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
        boxShadow: `0 8px 30px ${colors.shadow}`
      }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ 
            background: colors.gradientSubtle,
            border: `1px solid ${colors.border}`,
          }}
        >
          <FilePlus size={20} color={colors.primary} />
        </div>
        <h3 className="text-lg font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
          Document Actions
        </h3>
      </div>

      <p className="text-sm mb-6 leading-relaxed" style={{ color: colors.textSecondary }}>
        Upload documents to your project vault.
      </p>

      <div className="space-y-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowUploadDocumentModal(true)}
          className="w-full px-5 py-3.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all"
          style={{ 
            background: colors.gradientPrimary,
            color: 'white',
            boxShadow: `0 4px 12px ${colors.primary}30`
          }}
        >
          <Upload size={18} />
          <span>Upload Document</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

// ----------------------------------------------------------------------------
// DocumentStats Component
// ----------------------------------------------------------------------------
interface DocumentStatsProps {
  documents: ProjectDocument[];
}

const DocumentStats: React.FC<DocumentStatsProps> = ({ documents }) => {
  const storageUsed = useMemo(() => {
    return documents.reduce((total, doc) => {
      const sizeInBytes = parseFloat(doc.size);
      return total + (isNaN(sizeInBytes) ? 0 : sizeInBytes);
    }, 0);
  }, [documents]);

  const formatStorage = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const storageUsedFormatted = formatStorage(storageUsed);
  const storageUsedMB = storageUsed / (1024 * 1024);
  const totalStorageMB = 3.2 * 1024;
  const storagePercentage = Math.min((storageUsedMB / totalStorageMB) * 100, 100);

  const stats = useMemo(() => [
    { 
      label: 'Total Documents', 
      value: documents.length,
      icon: <Folder size={16} color={colors.primary} />,
      color: colors.primary
    },
    { 
      label: 'PDF Files', 
      value: documents.filter(d => d.mimeType === 'application/pdf').length,
      icon: <FileText size={16} color={colors.danger} />,
      color: colors.danger
    },
    { 
      label: 'Word Docs', 
      value: documents.filter(d => d.mimeType?.includes('word') || d.type === 'docx' || d.type === 'doc').length,
      icon: <FileText size={16} color={colors.info} />,
      color: colors.info
    },
    { 
      label: 'Excel Files', 
      value: documents.filter(d => d.mimeType?.includes('excel') || d.type === 'xlsx' || d.type === 'xls' || d.type === 'csv').length,
      icon: <FileText size={16} color={colors.success} />,
      color: colors.success
    },
    { 
      label: 'Images', 
      value: documents.filter(d => d.mimeType?.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(d.type)).length,
      icon: <FileText size={16} color={colors.accentWarm} />,
      color: colors.accentWarm
    },
  ], [documents]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-2xl overflow-hidden h-full flex flex-col"
      style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 8px 30px ${colors.shadow}`
      }}
    >
      <div className="p-3 border-b" style={{ borderColor: colors.divider }}>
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
            <h3 className="text-base font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
              Document Statistics
            </h3>
            <p className="text-xs" style={{ color: colors.textTertiary }}>
              Overview of your document vault
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 flex-grow overflow-y-auto">
        <div className="grid grid-cols-2 gap-1.5">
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
              whileHover={{ y: -1, boxShadow: `0 4px 12px ${colors.shadow}` }}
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
                <span className="text-[10px] font-medium truncate" style={{ color: colors.textSecondary }}>
                  {stat.label}
                </span>
              </div>
              <p className="text-base font-semibold tracking-tight ml-[26px]" style={{ color: colors.textPrimary }}>
                {stat.value}
              </p>
            </motion.div>
          ))}
        </div>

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
              <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                Storage Usage
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                {storageUsedFormatted}
              </span>
              <span className="text-[10px]" style={{ color: colors.textTertiary }}>
                / 3.2 GB
              </span>
            </div>
          </div>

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
                style={{ background: colors.gradientPrimary }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

// ----------------------------------------------------------------------------
// DocumentList Component
// ----------------------------------------------------------------------------
interface DocumentListProps {
  documents: ProjectDocument[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setShowUploadDocumentModal: (show: boolean) => void;
  setSelectedDocumentForSharing: (doc: ProjectDocument | null) => void;
  handleDownloadDocument: (doc: ProjectDocument) => void;
  handleDeleteDocument: (id: string) => void;
}

const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  isLoading,
  searchQuery,
  setSearchQuery,
  setShowUploadDocumentModal,
  setSelectedDocumentForSharing,
  handleDownloadDocument,
  handleDeleteDocument
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [showSearch, setShowSearch] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    if (sortBy === 'name') {
      return sortOrder === 'asc' 
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    }
    if (sortBy === 'size') {
      const sizeA = parseFloat(a.size) || 0;
      const sizeB = parseFloat(b.size) || 0;
      return sortOrder === 'asc' ? sizeA - sizeB : sizeB - sizeA;
    }
    return sortOrder === 'asc'
      ? new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
      : new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
  });

  const toggleSort = (field: 'name' | 'date' | 'size') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl p-20 text-center" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="w-10 h-10 mx-auto mb-4 rounded-full border-2 border-t-transparent"
          style={{ borderColor: `${colors.primary}40`, borderTopColor: colors.primary }}
        />
        <p className="text-sm" style={{ color: colors.textSecondary }}>Loading documents...</p>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl py-16 text-center"
        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
      >
        <div 
          className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
        >
          <FileText size={32} color={colors.textTertiary} />
        </div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>
          No Documents Found
        </h3>
        <p className="text-sm mb-8" style={{ color: colors.textSecondary }}>
          Upload your first document to get started.
        </p>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowUploadDocumentModal(true)}
          className="px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto"
          style={{ background: colors.gradientPrimary, color: 'white', boxShadow: `0 4px 12px ${colors.primary}30` }}
        >
          <Upload size={16} />
          Upload Document
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl overflow-hidden"
      style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 8px 30px ${colors.shadow}`
      }}
    >
      <div className="p-6 border-b" style={{ borderColor: colors.divider }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
            >
              <Folder size={20} color={colors.primary} />
            </div>
            <div>
              <h3 className="text-lg font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                Document Vault
              </h3>
              <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                Manage and organize your documents
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div 
              className="px-3 py-1.5 rounded-lg text-sm font-medium"
              style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}
            >
              {documents.length} documents
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg" style={{ backgroundColor: colors.background }}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode('list')}
                className="p-2 rounded-md transition-all"
                style={{
                  backgroundColor: viewMode === 'list' ? colors.surface : 'transparent',
                  color: viewMode === 'list' ? colors.primary : colors.textTertiary,
                  boxShadow: viewMode === 'list' ? `0 2px 8px ${colors.shadow}` : 'none',
                }}
              >
                <List size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode('grid')}
                className="p-2 rounded-md transition-all"
                style={{
                  backgroundColor: viewMode === 'grid' ? colors.surface : 'transparent',
                  color: viewMode === 'grid' ? colors.primary : colors.textTertiary,
                  boxShadow: viewMode === 'grid' ? `0 2px 8px ${colors.shadow}` : 'none',
                }}
              >
                <Grid size={16} />
              </motion.button>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 rounded-lg transition-all"
              style={{ 
                backgroundColor: showSearch ? `${colors.primary}10` : 'transparent',
                color: showSearch ? colors.primary : colors.textSecondary,
                border: `1px solid ${showSearch ? colors.primary : colors.border}`,
              }}
            >
              <Search size={16} />
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="relative mt-4">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2" color={colors.textTertiary} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search documents by name or type..."
                  className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg outline-none transition-all"
                  style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <X size={14} color={colors.textTertiary} />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {viewMode === 'list' ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                <th className="text-left py-4 px-6">
                  <button onClick={() => toggleSort('name')} className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                    Document Name
                    {sortBy === 'name' && (
                      <ChevronDown size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
                    )}
                  </button>
                </th>
                <th className="text-left py-4 px-4">
                  <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>Type</span>
                </th>
                <th className="text-left py-4 px-4">
                  <button onClick={() => toggleSort('size')} className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                    Size
                    {sortBy === 'size' && (
                      <ChevronDown size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
                    )}
                  </button>
                </th>
                <th className="text-left py-4 px-4">
                  <button onClick={() => toggleSort('date')} className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                    Uploaded
                    {sortBy === 'date' && (
                      <ChevronDown size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
                    )}
                  </button>
                </th>
                <th className="text-left py-4 px-4">
                  <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>Uploaded By</span>
                </th>
                <th className="text-left py-4 px-4">
                  <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>Actions</span>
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
                  style={{ borderBottom: `1px solid ${colors.divider}` }}
                  whileHover={{ backgroundColor: colors.cardBg }}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                      >
                        {getFileIcon(doc.type)}
                      </div>
                      <div>
                        <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                          {doc.name}
                        </p>
                        {doc.sharedWith && doc.sharedWith.length > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <Share2 size={10} color={colors.textTertiary} />
                            <span className="text-xs" style={{ color: colors.textTertiary }}>
                              Shared with {doc.sharedWith.length} {doc.sharedWith.length === 1 ? 'person' : 'people'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span 
                      className="px-2.5 py-1 rounded-md text-xs font-medium"
                      style={{ backgroundColor: `${colors.primary}10`, color: colors.textSecondary, border: `1px solid ${colors.border}` }}
                    >
                      {doc.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm" style={{ color: colors.textSecondary }}>{formatFileSize(doc.size)}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm" style={{ color: colors.textSecondary }}>{doc.uploadedAt}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm" style={{ color: colors.textSecondary }}>{doc.uploadedByName || doc.uploadedBy}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setSelectedDocumentForSharing(doc)}
                        className="p-2 rounded-lg transition-all"
                        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                        title="Share document"
                      >
                        <Share2 size={14} color={colors.info} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDownloadDocument(doc)}
                        className="p-2 rounded-lg transition-all"
                        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                        title="Download document"
                      >
                        <Download size={14} color={colors.primary} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDeleteDocument(doc.id)}
                        className="p-2 rounded-lg transition-all"
                        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                        title="Delete document"
                      >
                        <Trash2 size={14} color={colors.danger} />
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedDocuments.map((doc, index) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="rounded-xl p-4 group"
                style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
                whileHover={{ y: -4, boxShadow: `0 12px 30px ${colors.shadowStrong}` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                  >
                    {getFileIcon(doc.type)}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setSelectedDocumentForSharing(doc)} className="p-1.5 rounded-lg" style={{ color: colors.info }}>
                      <Share2 size={14} />
                    </button>
                    <button onClick={() => handleDownloadDocument(doc)} className="p-1.5 rounded-lg" style={{ color: colors.primary }}>
                      <Download size={14} />
                    </button>
                    <button onClick={() => handleDeleteDocument(doc.id)} className="p-1.5 rounded-lg" style={{ color: colors.danger }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                
                <h4 className="text-sm font-medium mb-1 truncate" style={{ color: colors.textPrimary }}>
                  {doc.name}
                </h4>
                
                <div className="flex items-center gap-2 mb-2">
                  <span 
                    className="px-2 py-0.5 rounded-md text-xs"
                    style={{ backgroundColor: `${colors.primary}10`, color: colors.textSecondary }}
                  >
                    {doc.type.toUpperCase()}
                  </span>
                  <span className="text-xs" style={{ color: colors.textTertiary }}>{formatFileSize(doc.size)}</span>
                </div>
                
                <div className="flex items-center justify-between text-xs" style={{ color: colors.textTertiary }}>
                  <span>{doc.uploadedByName || doc.uploadedBy}</span>
                  <span>{doc.uploadedAt}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

// ----------------------------------------------------------------------------
// UploadModal Component
// ----------------------------------------------------------------------------
interface UploadModalProps {
  showUploadDocumentModal: boolean;
  isUploading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  setShowUploadDocumentModal: (show: boolean) => void;
  handleUploadDocument: (files: FileList | null) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({
  showUploadDocumentModal,
  isUploading,
  fileInputRef,
  setShowUploadDocumentModal,
  handleUploadDocument
}) => {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState(0);

  React.useEffect(() => {
    if (isUploading) {
      const interval = setInterval(() => {
        setUploadProgress(prev => {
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
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        onClick={() => !isUploading && setShowUploadDocumentModal(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}`, boxShadow: `0 25px 60px ${colors.shadowStrong}` }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: colors.divider }}>
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
              >
                <Upload size={20} color={colors.primary} />
              </div>
              <div>
                <h3 className="text-lg font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                  Upload Document
                </h3>
                <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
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
              style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
            >
              <X size={18} color={isUploading ? colors.textTertiary : colors.textSecondary} />
            </motion.button>
          </div>

          <div className="p-6">
            <motion.div
              whileHover={!isUploading ? { scale: 1.02 } : {}}
              whileTap={!isUploading ? { scale: 0.98 } : {}}
              className={`relative rounded-xl p-8 text-center cursor-pointer transition-all ${
                !isUploading ? 'cursor-pointer' : 'cursor-default'
              }`}
              style={{ 
                border: `2px dashed ${isUploading ? colors.primary : colors.border}`,
                backgroundColor: isUploading ? `${colors.primary}05` : colors.background,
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
                  <div className="mb-4">
                    <div className="relative w-20 h-20 mx-auto mb-4">
                      <svg className="w-20 h-20 transform -rotate-90">
                        <circle cx="40" cy="40" r="36" stroke={colors.divider} strokeWidth="4" fill="none" />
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
                          style={{ transition: 'stroke-dashoffset 0.2s' }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-semibold" style={{ color: colors.primary }}>
                          {uploadProgress}%
                        </span>
                      </div>
                    </div>
                  </div>
                  {selectedFile && (
                    <div className="mb-3">
                      <p className="text-sm font-medium mb-1 truncate" style={{ color: colors.textPrimary }}>
                        {selectedFile.name}
                      </p>
                      <p className="text-xs" style={{ color: colors.textTertiary }}>
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  )}
                  <p className="text-sm font-medium" style={{ color: colors.textSecondary }}>
                    Uploading document...
                  </p>
                  <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                    Please don't close this window
                  </p>
                </>
              ) : selectedFile ? (
                <>
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                  >
                    <File size={28} color={colors.primary} />
                  </div>
                  <p className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                    {selectedFile.name}
                  </p>
                  <p className="text-xs mb-4" style={{ color: colors.textTertiary }}>
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload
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
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                  >
                    <Upload size={28} color={colors.primary} />
                  </div>
                  <p className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                    Click to select file
                  </p>
                  <p className="text-xs mb-4" style={{ color: colors.textSecondary }}>
                    or drag and drop here
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {['PDF', 'DOCX', 'XLSX', 'Images'].map((type) => (
                      <span
                        key={type}
                        className="px-2 py-1 rounded-md text-xs"
                        style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textTertiary }}
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </motion.div>

            {isUploading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 rounded-lg"
                style={{ backgroundColor: `${colors.warning}10`, border: `1px solid ${colors.warning}30` }}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle size={16} color={colors.warning} />
                  <p className="text-xs" style={{ color: colors.warning }}>
                    Upload in progress. Please don't close this window.
                  </p>
                </div>
              </motion.div>
            )}

            {!isUploading && !selectedFile && (
              <p className="text-xs text-center mt-4" style={{ color: colors.textTertiary }}>
                Supports: PDF, DOCX, XLSX, PPTX, TXT, Images (max 50MB)
              </p>
            )}

            <div className="flex gap-3 pt-6 mt-4" style={{ borderTop: `1px solid ${colors.divider}` }}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (isUploading) return;
                  setShowUploadDocumentModal(false);
                }}
                disabled={isUploading}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                style={{ background: isUploading ? colors.gradientPrimary : colors.primary, color: 'white', boxShadow: `0 4px 12px ${colors.primary}30`, opacity: isUploading ? 0.7 : 1 }}
              >
                {isUploading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" color="white" />
                    <span>Uploading... {uploadProgress}%</span>
                  </>
                ) : (
                  <>
                    <Upload size={16} color="white" />
                    <span>{selectedFile ? 'Upload File' : 'Done'}</span>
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
                style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textSecondary }}
              >
                {isUploading ? 'Uploading...' : 'Cancel'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ----------------------------------------------------------------------------
// ShareDocumentModal Component
// ----------------------------------------------------------------------------
interface ShareDocumentModalProps {
  document: ProjectDocument;
  teamMembers: TeamMember[];
  onClose: () => void;
  onShareUpdate: (documentId: string, memberIds: string[]) => void;
}

const ShareDocumentModal: React.FC<ShareDocumentModalProps> = ({
  document,
  teamMembers,
  onClose,
  onShareUpdate
}) => {
  const [selectedMembers, setSelectedMembers] = useState<string[]>(
    document.sharedWith || []
  );
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMembers = useMemo(() => {
    return teamMembers.filter(member => 
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.role.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [teamMembers, searchQuery]);

  const handleToggleMember = useCallback((memberId: string) => {
    setSelectedMembers(prev => prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]);
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedMembers.length === filteredMembers.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(filteredMembers.map(member => member.id));
    }
  }, [selectedMembers.length, filteredMembers]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      onShareUpdate(document.id, selectedMembers);
      toast.success('Document sharing updated successfully!');
      onClose();
    } catch (error) {
      console.error('Failed to update sharing:', error);
      toast.error('Failed to update sharing');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
          style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}`, boxShadow: `0 25px 60px ${colors.shadowStrong}` }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: colors.divider }}>
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
              >
                <Share2 size={20} color={colors.primary} />
              </div>
              <div>
                <h3 className="text-lg font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                  Share Document
                </h3>
                <p className="text-xs mt-1 max-w-md truncate" style={{ color: colors.textSecondary }}>
                  {document.name}
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: colors.background }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="p-2 rounded-lg transition-all"
              style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
            >
              <X size={18} />
            </motion.button>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2" color={colors.textTertiary} />
                  <input
                    type="text"
                    placeholder="Search team members..."
                    className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg outline-none transition-all"
                    style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSelectAll}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap"
                  style={{ 
                    backgroundColor: selectedMembers.length === filteredMembers.length && filteredMembers.length > 0 ? colors.background : colors.primary,
                    border: `1px solid ${colors.border}`,
                    color: selectedMembers.length === filteredMembers.length && filteredMembers.length > 0 ? colors.textSecondary : 'white',
                  }}
                >
                  {selectedMembers.length === filteredMembers.length && filteredMembers.length > 0 ? 'Deselect All' : 'Select All'}
                </motion.button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users size={14} color={colors.textTertiary} />
                  <span className="text-sm" style={{ color: colors.textSecondary }}>
                    {selectedMembers.length} of {filteredMembers.length} members selected
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
              {filteredMembers.length === 0 ? (
                <div className="py-12 text-center">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
                    style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                  >
                    <Users size={24} color={colors.textTertiary} />
                  </div>
                  <p className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                    No members found
                  </p>
                  <p className="text-xs" style={{ color: colors.textSecondary }}>
                    {searchQuery ? 'Try a different search term' : 'No team members available'}
                  </p>
                </div>
              ) : (
                filteredMembers.map((member) => {
                  const isSelected = selectedMembers.includes(member.id);
                  return (
                    <motion.div
                      key={member.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      whileHover={{ backgroundColor: isSelected ? `${colors.primary}10` : colors.background }}
                      className="flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all"
                      style={{ 
                        backgroundColor: isSelected ? `${colors.primary}08` : 'transparent',
                        border: `1px solid ${isSelected ? `${colors.primary}20` : colors.border}`,
                      }}
                      onClick={() => handleToggleMember(member.id)}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden"
                          style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                        >
                          {member.avatar ? (
                            <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                          ) : (
                            <User size={18} color={colors.primary} />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate" style={{ color: colors.textPrimary }}>
                            {member.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs" style={{ color: colors.textTertiary }}>
                              {member.role}
                            </span>
                            <span className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.divider }} />
                            <div className="flex items-center gap-1">
                              <Mail size={10} color={colors.textTertiary} />
                              <span className="text-xs truncate" style={{ color: colors.textTertiary }}>
                                {member.email}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span 
                          className="px-2.5 py-1 rounded-md text-xs font-medium"
                          style={{ 
                            backgroundColor: isSelected ? `${colors.success}15` : colors.background,
                            color: isSelected ? colors.success : colors.textTertiary,
                            border: `1px solid ${isSelected ? `${colors.success}20` : colors.border}`,
                          }}
                        >
                          {isSelected ? 'Has Access' : 'No Access'}
                        </span>

                        <div 
                          className="w-5 h-5 rounded-md flex items-center justify-center cursor-pointer transition-all"
                          style={{ 
                            backgroundColor: isSelected ? colors.primary : 'transparent',
                            border: `2px solid ${isSelected ? colors.primary : colors.border}`,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleMember(member.id);
                          }}
                        >
                          {isSelected && <UserCheck size={12} color="white" />}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            <div className="flex gap-3 pt-6 mt-6" style={{ borderTop: `1px solid ${colors.divider}` }}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: colors.gradientPrimary, color: 'white', boxShadow: `0 4px 12px ${colors.primary}30` }}
              >
                {isSaving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" color="white" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Share2 size={16} color="white" />
                    <span>Save Changes</span>
                  </>
                )}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                disabled={isSaving}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textSecondary }}
              >
                Cancel
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ============================================================================
// MAIN DOCUMENTS TAB COMPONENT
// ============================================================================

const DocumentsTab: React.FC<DocumentsTabProps> = ({ projectId }) => {
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadDocumentModal, setShowUploadDocumentModal] = useState(false);
  const [selectedDocumentForSharing, setSelectedDocumentForSharing] = useState<ProjectDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null) as React.RefObject<HTMLInputElement>;

  // Fetch project documents
  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getProjectDocuments(projectId);
      const documentsData = response.data.data as ApiDocument[] || [];

      const mappedDocs: ProjectDocument[] = documentsData.map((doc: ApiDocument) => ({
        id: doc.id,
        name: doc.name || 'Untitled Document',
        type: getFileType(doc.mimeType),
        size: String(doc.fileSize || 0),
        uploadedAt: new Date(doc.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        uploadedBy: doc.uploadedBy || 'Unknown',
        uploadedByName: doc.uploadedByName || doc.uploadedBy || 'Unknown User',
        tags: [],
        url: doc.fileUrl,
        projectId: doc.projectId,
        mimeType: doc.mimeType,
        status: 'uploaded' as const,
        sharedWith: doc.sharedWith || []
      }));

      setDocuments(mappedDocs);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
      toast.error('Failed to load documents');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // Fetch team members
  const fetchTeamMembers = useCallback(async () => {
    try {
      const response = await getProjectTeamMembers(projectId);
      const membersData = response.data.data as ApiTeamMember[] || [];
      
      const mappedMembers: TeamMember[] = membersData.map((member: ApiTeamMember) => ({
        id: member.id,
        name: member.name || `User ${member.id}`,
        email: member.email || '',
        role: member.role || 'Team Member',
        avatar: member.avatar
      }));
      
      setTeamMembers(mappedMembers);
    } catch (error) {
      console.error('Failed to fetch team members:', error);
      toast.error('Failed to load team members');
    }
  }, [projectId]);

  // Initial fetch
  useEffect(() => {
    fetchDocuments();
    fetchTeamMembers();
  }, [fetchDocuments, fetchTeamMembers]);

  // Upload document handler
  const handleUploadDocument = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      toast.error('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading('Uploading document...');

    try {
      const file = files[0];

      if (file.size > 50 * 1024 * 1024) {
        throw new Error('File size must be less than 50MB');
      }

      const uploadResponse = await uploadProjectDocument(file);
      const documentId = uploadResponse.data.data.id;

      await attachDocumentToProject({
        documentId,
        projectId
      });

      await fetchDocuments();
      toast.success('Document uploaded successfully!', { id: toastId });
      setShowUploadDocumentModal(false);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      toast.error(errorMessage, { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  // Handle document deletion
  const handleDeleteDocument = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    const toastId = toast.loading('Deleting document...');
    
    try {
      // API to be implemented: Delete document
      setDocuments(prev => prev.filter(doc => doc.id !== id));
      toast.success('Document deleted successfully!', { id: toastId });
    } catch (error) {
      console.error('Failed to delete document:', error);
      toast.error('Failed to delete document', { id: toastId });
    }
  };

  // Download document
  const handleDownloadDocument = (doc: ProjectDocument) => {
    try {
      if (doc.url && doc.url !== '#') {
        const link = document.createElement('a');
        let downloadUrl = doc.url;
        
        if (downloadUrl.startsWith('/')) {
          const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;
          downloadUrl = `${baseUrl}${downloadUrl}`;
        }
        
        link.href = downloadUrl;
        link.download = doc.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success(`Downloading ${doc.name}...`);
      } else {
        toast.error('No file URL available');
      }
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download document');
    }
  };

  // Update document sharing
  const handleUpdateSharing = (documentId: string, memberIds: string[]) => {
    setDocuments(prev =>
      prev.map(doc => doc.id === documentId ? { ...doc, sharedWith: memberIds } : doc)
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocumentActions
          setShowUploadDocumentModal={setShowUploadDocumentModal}
        />
        <DocumentStats documents={documents} />
      </div>

      <DocumentList
        documents={documents}
        isLoading={isLoading}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        setShowUploadDocumentModal={setShowUploadDocumentModal}
        setSelectedDocumentForSharing={setSelectedDocumentForSharing}
        handleDownloadDocument={handleDownloadDocument}
        handleDeleteDocument={handleDeleteDocument}
      />

      <UploadModal
        showUploadDocumentModal={showUploadDocumentModal}
        isUploading={isUploading}
        fileInputRef={fileInputRef}
        setShowUploadDocumentModal={setShowUploadDocumentModal}
        handleUploadDocument={handleUploadDocument}
      />

      {selectedDocumentForSharing && (
        <ShareDocumentModal
          document={selectedDocumentForSharing}
          teamMembers={teamMembers}
          onClose={() => setSelectedDocumentForSharing(null)}
          onShareUpdate={handleUpdateSharing}
        />
      )}
    </div>
  );
};

export default DocumentsTab;