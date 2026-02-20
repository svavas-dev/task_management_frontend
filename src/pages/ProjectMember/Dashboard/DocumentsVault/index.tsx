// @/pages/ProjectMember/Dashboard/DocumentsTab/index.tsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-hot-toast";
// Import FileText for the template icons
import { FileText } from "lucide-react";
import {
  uploadProjectDocument,
  attachDocumentToProject,
  getProjectDocuments,
  getProjectTeamMembers,
} from "@/services/pis.service";

// Import components
import ShareDocumentModal from "@/pages/ProjectMember/Dashboard/DocumentsVault/shareDocumentModal";
import DocumentTemplateModal from "@/pages/ProjectMember/Dashboard/DocumentsVault/documentTemplateModal";
import DocumentFormModal from "@/pages/ProjectMember/Dashboard/DocumentsVault/documentFormModal";
import UploadModal from "@/pages/ProjectMember/Dashboard/DocumentsVault/uploadModal";
import DocumentActions from "@/pages/ProjectMember/Dashboard/DocumentsVault/documentActions";
import DocumentStats from "@/pages/ProjectMember/Dashboard/DocumentsVault/documentStats";
import DocumentList from "@/pages/ProjectMember/Dashboard/DocumentsVault/documentList";

// Import types
import {
  ProjectDocument,
  DocumentTemplate,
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

// Document templates data
const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: "contract-template",
    name: "Service Contract",
    type: "contract",
    description: "Standard service agreement template",
    icon: <FileText className="text-amber-700" size={24} />,
    fields: [
      { id: "clientName", label: "Client Name", type: "text", required: true },
      {
        id: "serviceDescription",
        label: "Service Description",
        type: "textarea",
        required: true,
      },
      { id: "startDate", label: "Start Date", type: "date", required: true },
      { id: "deadline", label: "End Date", type: "date", required: true },
      {
        id: "amount",
        label: "Contract Amount",
        type: "number",
        required: true,
      },
    ],
  },
  {
    id: "invoice-template",
    name: "Invoice",
    type: "invoice",
    description: "Professional invoice template",
    icon: <FileText className="text-emerald-600" size={24} />,
    fields: [
      {
        id: "invoiceNumber",
        label: "Invoice Number",
        type: "text",
        required: true,
      },
      { id: "clientName", label: "Client Name", type: "text", required: true },
      {
        id: "items",
        label: "Items Description",
        type: "textarea",
        required: true,
      },
      { id: "dueDate", label: "Due Date", type: "date", required: true },
      {
        id: "totalAmount",
        label: "Total Amount",
        type: "number",
        required: true,
      },
    ],
  },
  {
    id: "report-template",
    name: "Project Report",
    type: "report",
    description: "Monthly project progress report",
    icon: <FileText className="text-blue-600" size={24} />,
    fields: [
      {
        id: "reportTitle",
        label: "Report Title",
        type: "text",
        required: true,
      },
      { id: "period", label: "Reporting Period", type: "text", required: true },
      {
        id: "summary",
        label: "Executive Summary",
        type: "textarea",
        required: true,
      },
      {
        id: "achievements",
        label: "Key Achievements",
        type: "textarea",
        required: true,
      },
      {
        id: "challenges",
        label: "Challenges Faced",
        type: "textarea",
        required: true,
      },
      {
        id: "nextSteps",
        label: "Next Steps",
        type: "textarea",
        required: true,
      },
    ],
  },
  {
    id: "proposal-template",
    name: "Project Proposal",
    type: "proposal",
    description: "Detailed project proposal template",
    icon: <FileText className="text-violet-600" size={24} />,
    fields: [
      {
        id: "projectTitle",
        label: "Project Title",
        type: "text",
        required: true,
      },
      { id: "clientName", label: "Client Name", type: "text", required: true },
      {
        id: "overview",
        label: "Project Overview",
        type: "textarea",
        required: true,
      },
      {
        id: "objectives",
        label: "Objectives",
        type: "textarea",
        required: true,
      },
      {
        id: "timeline",
        label: "Project Timeline",
        type: "text",
        required: true,
      },
      {
        id: "budget",
        label: "Proposed Budget",
        type: "number",
        required: true,
      },
    ],
  },
];

const DocumentsTab: React.FC<DocumentsVaultTabProps> = ({ projectId }) => {
  // State
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploadDocumentModal, setShowUploadDocumentModal] = useState(false);
  const [showDocumentTemplateModal, setShowDocumentTemplateModal] =
    useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<DocumentTemplate | null>(null);
  const [documentFormData, setDocumentFormData] = useState<
    Record<string, string>
  >({});
  const [selectedDocumentForSharing, setSelectedDocumentForSharing] =
    useState<ProjectDocument | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null) as React.RefObject<HTMLInputElement>;

  // Filtered templates based on search
  const filteredTemplates = DOCUMENT_TEMPLATES.filter(
    (template) =>
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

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

  // Handle template selection
  const handleCreateDocument = (template: DocumentTemplate) => {
    setSelectedTemplate(template);
    setShowDocumentTemplateModal(false);

    // Initialize form data with empty values
    const initialFormData: Record<string, string> = {};
    template.fields.forEach((field) => {
      initialFormData[field.id] = "";
    });
    setDocumentFormData(initialFormData);
  };

  // Handle input change
  const handleInputChange = (fieldId: string, value: string) => {
    setDocumentFormData((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  // Handle document save (for templates)
  const handleSaveDocument = async () => {
    if (!selectedTemplate) return;

    // Validate required fields
    const missingFields = selectedTemplate.fields
      .filter((field) => field.required && !documentFormData[field.id])
      .map((field) => field.label);

    if (missingFields.length > 0) {
      toast.error(
        `Please fill in required fields: ${missingFields.join(", ")}`,
      );
      return;
    }

    const toastId = toast.loading("Creating document...");

    try {
      const newDocument: Omit<ProjectDocument, "id"> = {
        name: `${selectedTemplate.name} - ${documentFormData[selectedTemplate.fields[0].id] || "Untitled"}`,
        type: selectedTemplate.type,
        size: "2560", // 2.5 KB in bytes
        uploadedAt: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
        uploadedBy: "You",
        uploadedByName: "You",
        tags: [selectedTemplate.type],
        url: "#",
        projectId,
        mimeType: "application/pdf",
        status: "uploaded",
        sharedWith: [],
      };

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Add to local state
      setDocuments((prev) => [
        ...prev,
        { ...newDocument, id: `temp-${Date.now()}` },
      ]);

      setSelectedTemplate(null);
      setDocumentFormData({});
      toast.success("Document created successfully!", { id: toastId });
    } catch (error) {
      console.error("Failed to create document:", error);
      toast.error("Failed to create document", { id: toastId });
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
          setShowDocumentTemplateModal={setShowDocumentTemplateModal}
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
        setShowDocumentTemplateModal={setShowDocumentTemplateModal}
        setSelectedDocumentForSharing={setSelectedDocumentForSharing}
        handleDownloadDocument={handleDownloadDocument}
        handleDeleteDocument={handleDeleteDocument}
      />

      {/* Modals */}
      <UploadModal
        showUploadDocumentModal={showUploadDocumentModal}
        isUploading={isUploading}
        fileInputRef={fileInputRef}
        setShowUploadDocumentModal={setShowUploadDocumentModal}
        handleUploadDocument={handleUploadDocument}
      />

      {showDocumentTemplateModal && (
        <DocumentTemplateModal
          searchQuery={searchQuery}
          filteredTemplates={filteredTemplates}
          setSearchQuery={setSearchQuery}
          setShowDocumentTemplateModal={setShowDocumentTemplateModal}
          handleCreateDocument={handleCreateDocument}
        />
      )}

      <DocumentFormModal
        selectedTemplate={selectedTemplate}
        documentFormData={documentFormData}
        isUploading={isUploading}
        setSelectedTemplate={setSelectedTemplate}
        handleInputChange={handleInputChange}
        handleSaveDocument={handleSaveDocument}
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
