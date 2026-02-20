// @/pages/ProjectMember/Dashboard/DocumentsTab/types.ts
import React from 'react';

// Types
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

export interface DocumentTemplate {
  id: string;
  name: string;
  type: 'contract' | 'invoice' | 'report' | 'proposal';
  description: string;
  icon: React.ReactNode;
  fields: TemplateField[];
}

export interface TemplateField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'textarea' | 'select';
  required: boolean;
  options?: string[];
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

export interface ShareDocumentModalProps {
  document: ProjectDocument;
  teamMembers: TeamMember[];
  onClose: () => void;
  onShareUpdate: (documentId: string, memberIds: string[]) => void;
}

export interface DocumentTemplateModalProps {
  searchQuery: string;
  filteredTemplates: DocumentTemplate[];
  setSearchQuery: (query: string) => void;
  setShowDocumentTemplateModal: (show: boolean) => void;
  handleCreateDocument: (template: DocumentTemplate) => void;
}

export interface DocumentFormModalProps {
  selectedTemplate: DocumentTemplate | null;
  documentFormData: Record<string, string>;
  isUploading: boolean;
  setSelectedTemplate: (template: DocumentTemplate | null) => void;
  handleInputChange: (fieldId: string, value: string) => void;
  handleSaveDocument: () => void;
}

export interface UploadModalProps {
  showUploadDocumentModal: boolean;
  isUploading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  setShowUploadDocumentModal: (show: boolean) => void;
  handleUploadDocument: (files: FileList | null) => void;
}

export interface DocumentActionsProps {
  setShowDocumentTemplateModal: (show: boolean) => void;
  setShowUploadDocumentModal: (show: boolean) => void;
}

export interface DocumentStatsProps {
  documents: ProjectDocument[];
}

export interface DocumentListProps {
  documents: ProjectDocument[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setShowUploadDocumentModal: (show: boolean) => void;
  setShowDocumentTemplateModal: (show: boolean) => void;
  setSelectedDocumentForSharing: (doc: ProjectDocument | null) => void;
  handleDownloadDocument: (doc: ProjectDocument) => void;
  handleDeleteDocument: (id: string) => void;
}

export interface DocumentsVaultTabProps {
  projectId: string;
}