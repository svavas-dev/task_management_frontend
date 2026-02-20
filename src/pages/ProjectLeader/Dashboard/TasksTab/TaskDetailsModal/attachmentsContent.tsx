// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/attachmentsContent.tsx
import React from "react";
import {
  Paperclip,
  FileText,
  Eye,
  Download as DownloadIcon,
  Upload,
  Send,
  RefreshCw,
} from "lucide-react";
import { Attachment } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";
import { formatFileSize } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/helpers";

interface AttachmentsContentProps {
  attachments: Attachment[];
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  uploadingAttachment: boolean;
  onFileUpload: () => void;
  colors: Record<string, string>;
  isLoading: boolean;
}

const AttachmentsContent: React.FC<AttachmentsContentProps> = ({
  attachments,
  selectedFile,
  setSelectedFile,
  uploadingAttachment,
  onFileUpload,
  colors,
  isLoading,
}) => (
  <div className="p-4">
    <div className="flex items-center justify-between mb-4">
      <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
        Task Attachments
      </h4>
      <div className="flex gap-2">
        <input
          type="file"
          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          className="hidden"
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer"
          style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
        >
          <Upload size={12} />
          Select File
        </label>
        <button
          onClick={onFileUpload}
          disabled={!selectedFile || uploadingAttachment}
          className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 disabled:opacity-50"
          style={{ backgroundColor: colors.primary, color: "white" }}
        >
          {uploadingAttachment ? (
            <RefreshCw className="animate-spin" size={12} />
          ) : (
            <Send size={12} />
          )}
          Upload
        </button>
      </div>
    </div>

    {selectedFile && (
      <div className="mb-4 p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
        <p className="text-xs font-medium mb-1" style={{ color: colors.textPrimary }}>Selected file:</p>
        <p className="text-sm" style={{ color: colors.textSecondary }}>{selectedFile.name}</p>
      </div>
    )}

    {isLoading ? (
      <div className="flex justify-center py-8">
        <RefreshCw className="animate-spin" size={24} style={{ color: colors.primary }} />
      </div>
    ) : (
      <div className="space-y-2">
        {attachments.length > 0 ? (
          attachments.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between p-3 rounded-lg"
              style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded" style={{ backgroundColor: colors.highlight, color: colors.primary }}>
                  <FileText size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>{file.name}</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs" style={{ color: colors.textTertiary }}>
                      Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
                    </p>
                    {file.size && (
                      <p className="text-xs" style={{ color: colors.textTertiary }}>
                        {formatFileSize(file.size)}
                      </p>
                    )}
                    <p className="text-xs" style={{ color: colors.textTertiary }}>
                      by {file.uploadedBy}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                <a
                  href={file.url}
                  download
                  className="p-1.5 rounded transition-colors hover:bg-gray-100"
                  style={{ color: colors.primary }}
                >
                  <DownloadIcon size={16} />
                </a>
                <button
                  onClick={() => window.open(file.url, "_blank")}
                  className="p-1.5 rounded transition-colors hover:bg-gray-100"
                  style={{ color: colors.primary }}
                >
                  <Eye size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Paperclip size={32} className="mx-auto mb-2 opacity-30" style={{ color: colors.textTertiary }} />
            <p style={{ color: colors.textTertiary }} className="text-sm">No attachments yet</p>
          </div>
        )}
      </div>
    )}
  </div>
);

export default AttachmentsContent;