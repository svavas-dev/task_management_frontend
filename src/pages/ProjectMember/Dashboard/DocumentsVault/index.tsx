// @/pages/ProjectMember/Dashboard/DocumentsTab/index.tsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-hot-toast";
import {
  uploadProjectDocument,
  attachDocumentToProject,
  getProjectDocuments,
  getProjectTeamMembers,
} from "@/services/pis.service";

// Import components
import ShareDocumentModal from "@/pages/ProjectMember/Dashboard/DocumentsVault/shareDocumentModal";
import UploadModal from "@/pages/ProjectMember/Dashboard/DocumentsVault/uploadModal";
import DocumentActions from "@/pages/ProjectMember/Dashboard/DocumentsVault/documentActions";
import DocumentStats from "@/pages/ProjectMember/Dashboard/DocumentsVault/documentStats";
import DocumentList from "@/pages/ProjectMember/Dashboard/DocumentsVault/documentList";

// Import types
import {
  ProjectDocument,
  TeamMember,
  ApiDocument,
  ApiTeamMember,
  DocumentsVaultTabProps,
} from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

// Helper function to get file type from MIME type
const getFileType = (mimeType: string): string => {
  const mimeMap: Record<string, string> = {
    "application/pdf": "PDF",
    "application/msword": "Word",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "Word",
    "application/vnd.ms-excel": "Excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      "Excel",
    "application/vnd.ms-powerpoint": "PowerPoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation":
      "PowerPoint",
    "text/plain": "Text",
    "image/jpeg": "JPEG",
    "image/png": "PNG",
    "image/gif": "GIF",
  };

  return mimeMap[mimeType] || mimeType.split("/")[1] || "File";
};

const DocumentsTab: React.FC<DocumentsVaultTabProps> = ({ projectId }) => {
  // State
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploadDocumentModal, setShowUploadDocumentModal] = useState(false);
  const [selectedDocumentForSharing, setSelectedDocumentForSharing] =
    useState<ProjectDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null) as React.RefObject<HTMLInputElement>;

  // Fetch project documents
  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getProjectDocuments(projectId);
      const documentsData = (response.data.data as ApiDocument[]) || [];

      // Map API response to our format
      const mappedDocs: ProjectDocument[] = documentsData.map(
        (doc: ApiDocument) => ({
          id: doc.id,
          name: doc.name || "Untitled Document",
          type: getFileType(doc.mimeType),
          size: String(doc.fileSize || 0),
          uploadedAt: new Date(doc.createdAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }),
          uploadedBy: doc.uploadedBy || "Unknown",
          uploadedByName:
            doc.uploadedByName || doc.uploadedBy || "Unknown User",
          tags: [],
          url: doc.fileUrl,
          projectId: doc.projectId,
          mimeType: doc.mimeType,
          status: "uploaded" as const,
          sharedWith: doc.sharedWith || [],
        }),
      );

      setDocuments(mappedDocs);
    } catch (error) {
      console.error("Failed to fetch documents:", error);
      toast.error("Failed to load documents");
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // Fetch team members
  const fetchTeamMembers = useCallback(async () => {
    try {
      const response = await getProjectTeamMembers(projectId);
      const membersData = (response.data.data as ApiTeamMember[]) || [];

      const mappedMembers: TeamMember[] = membersData.map(
        (member: ApiTeamMember) => ({
          id: member.id,
          name: member.name || `User ${member.id}`,
          email: member.email || "",
          role: member.role || "Team Member",
          avatar: member.avatar,
        }),
      );

      setTeamMembers(mappedMembers);
    } catch (error) {
      console.error("Failed to fetch team members:", error);
      toast.error("Failed to load team members");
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
      toast.error("Please select a file to upload");
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading("Uploading document...");

    try {
      const file = files[0];

      if (file.size > 50 * 1024 * 1024) {
        throw new Error("File size must be less than 50MB");
      }

      const uploadResponse = await uploadProjectDocument(file);
      const documentId = uploadResponse.data.data.id;

      await attachDocumentToProject({
        documentId,
        projectId,
      });

      await fetchDocuments();

      toast.success("Document uploaded successfully!", { id: toastId });
      setShowUploadDocumentModal(false);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Upload failed";
      toast.error(errorMessage, { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  // Handle document deletion
  const handleDeleteDocument = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    const toastId = toast.loading("Deleting document...");

    try {
      // In real implementation, you would call an API here
      setDocuments((prev) => prev.filter((doc) => doc.id !== id));

      toast.success("Document deleted successfully!", { id: toastId });
    } catch (error) {
      console.error("Failed to delete document:", error);
      toast.error("Failed to delete document", { id: toastId });
    }
  };

  // Download document
  const handleDownloadDocument = (doc: ProjectDocument) => {
    try {
      if (doc.url && doc.url !== "#") {
        const link = document.createElement("a");

        // Check if URL is relative or absolute
        let downloadUrl = doc.url;

        // If it's a relative URL (starts with /)
        if (downloadUrl.startsWith("/")) {
          // Construct full URL using your backend base URL
          const baseUrl =
            import.meta.env.VITE_API_BASE_URL || window.location.origin;
          downloadUrl = `${baseUrl}${downloadUrl}`;
        }

        link.href = downloadUrl;
        link.download = doc.name;

        // Append to body, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success(`Downloading ${doc.name}...`);
      } else {
        toast.error("No file URL available");
      }
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Failed to download document");
    }
  };

  // Update document sharing
  const handleUpdateSharing = (documentId: string, memberIds: string[]) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === documentId ? { ...doc, sharedWith: memberIds } : doc,
      ),
    );
  };

  return (
    <div className="space-y-6">
      {/* Document Actions and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DocumentActions
          setShowUploadDocumentModal={setShowUploadDocumentModal}
        />
        <DocumentStats documents={documents} />
      </div>

      {/* Document List */}
      <DocumentList
        documents={documents}
        isLoading={isLoading}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        setShowUploadDocumentModal={setShowUploadDocumentModal}
        setSelectedDocumentForSharing={setSelectedDocumentForSharing}
        handleDownloadDocument={handleDownloadDocument}
        handleDeleteDocument={handleDeleteDocument}
        teamMembers={teamMembers}
      />

      {/* Modals */}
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
