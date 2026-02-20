// @/pages/ProjectMember/Dashboard/DocumentsTab/documentsVault.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText,
  Upload,
  Download,
  Eye,
  Trash2,
  FilePlus,
  Folder,
  Filter,
  ChevronRight,
  Search,
  X,
  Save,
  AlertCircle,
  Loader2,
  Users,
  UserCheck,
  Share2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { 
  uploadProjectDocument, 
  attachDocumentToProject, 
  getProjectDocuments,
  getProjectTeamMembers 
} from '@/services/pis.service';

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

interface TemplateField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'textarea' | 'select';
  required: boolean;
  options?: string[];
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface ApiDocument {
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

interface ApiTeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface ShareDocumentModalProps {
  document: ProjectDocument;
  teamMembers: TeamMember[];
  onClose: () => void;
  onShareUpdate: (documentId: string, memberIds: string[]) => void;
}

interface DocumentsVaultTabProps {
  projectId: string;
}

// Document templates data
const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'contract-template',
    name: 'Service Contract',
    type: 'contract',
    description: 'Standard service agreement template',
    icon: <FileText className="text-amber-700" size={24} />,
    fields: [
      { id: 'clientName', label: 'Client Name', type: 'text', required: true },
      { id: 'serviceDescription', label: 'Service Description', type: 'textarea', required: true },
      { id: 'startDate', label: 'Start Date', type: 'date', required: true },
      { id: 'deadline', label: 'End Date', type: 'date', required: true },
      { id: 'amount', label: 'Contract Amount', type: 'number', required: true },
    ]
  },
  {
    id: 'invoice-template',
    name: 'Invoice',
    type: 'invoice',
    description: 'Professional invoice template',
    icon: <FileText className="text-emerald-600" size={24} />,
    fields: [
      { id: 'invoiceNumber', label: 'Invoice Number', type: 'text', required: true },
      { id: 'clientName', label: 'Client Name', type: 'text', required: true },
      { id: 'items', label: 'Items Description', type: 'textarea', required: true },
      { id: 'dueDate', label: 'Due Date', type: 'date', required: true },
      { id: 'totalAmount', label: 'Total Amount', type: 'number', required: true },
    ]
  },
  {
    id: 'report-template',
    name: 'Project Report',
    type: 'report',
    description: 'Monthly project progress report',
    icon: <FileText className="text-blue-600" size={24} />,
    fields: [
      { id: 'reportTitle', label: 'Report Title', type: 'text', required: true },
      { id: 'period', label: 'Reporting Period', type: 'text', required: true },
      { id: 'summary', label: 'Executive Summary', type: 'textarea', required: true },
      { id: 'achievements', label: 'Key Achievements', type: 'textarea', required: true },
      { id: 'challenges', label: 'Challenges Faced', type: 'textarea', required: true },
      { id: 'nextSteps', label: 'Next Steps', type: 'textarea', required: true },
    ]
  },
  {
    id: 'proposal-template',
    name: 'Project Proposal',
    type: 'proposal',
    description: 'Detailed project proposal template',
    icon: <FileText className="text-violet-600" size={24} />,
    fields: [
      { id: 'projectTitle', label: 'Project Title', type: 'text', required: true },
      { id: 'clientName', label: 'Client Name', type: 'text', required: true },
      { id: 'overview', label: 'Project Overview', type: 'textarea', required: true },
      { id: 'objectives', label: 'Objectives', type: 'textarea', required: true },
      { id: 'timeline', label: 'Project Timeline', type: 'text', required: true },
      { id: 'budget', label: 'Proposed Budget', type: 'number', required: true },
    ]
  }
];

// Share Document Modal Component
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

  const handleToggleMember = useCallback((memberId: string) => {
    setSelectedMembers(prev => {
      if (prev.includes(memberId)) {
        return prev.filter(id => id !== memberId);
      } else {
        return [...prev, memberId];
      }
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedMembers.length === teamMembers.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(teamMembers.map(member => member.id));
    }
  }, [selectedMembers.length, teamMembers]);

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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-2xl"
      >
        <div className="flex justify-between items-center p-6 border-b border-amber-200">
          <div className="flex items-center gap-3">
            <Share2 className="text-amber-700" size={24} />
            <div>
              <h3 className="text-xl font-bold text-gray-800">Share Document</h3>
              <p className="text-amber-700 text-sm">{document.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="text-gray-600" size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">
                Select Team Members
              </h4>
              <button
                onClick={handleSelectAll}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  selectedMembers.length === teamMembers.length
                    ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                    : 'bg-amber-600 text-white hover:bg-amber-700'
                }`}
              >
                {selectedMembers.length === teamMembers.length
                  ? 'Deselect All'
                  : 'Select All'}
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              {selectedMembers.length} of {teamMembers.length} members selected
            </p>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {teamMembers.map((member) => {
              const isSelected = selectedMembers.includes(member.id);
              return (
                <div
                  key={member.id}
                  className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-amber-50 border-2 border-amber-200'
                      : 'bg-gray-50 border-2 border-transparent hover:border-amber-100'
                  }`}
                >
                  <div 
                    className="flex items-center gap-3 flex-1"
                    onClick={() => handleToggleMember(member.id)}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-100 to-amber-200 flex items-center justify-center">
                      {member.avatar ? (
                        <img 
                          src={member.avatar} 
                          alt={member.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <Users className="text-amber-700" size={20} />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{member.name}</p>
                      <p className="text-sm text-gray-600">{member.role}</p>
                      <p className="text-xs text-gray-500">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      isSelected
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {isSelected ? 'Has Access' : 'No Access'}
                    </span>
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleMember(member.id);
                      }}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500 border-amber-500'
                          : 'bg-white border-gray-300'
                      }`}
                    >
                      {isSelected && <UserCheck size={14} className="text-white" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 pt-6 mt-6 border-t border-amber-100">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <>
                  <Loader2 className="inline mr-2 animate-spin" size={20} />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium disabled:opacity-50"
            >
              Cancel
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Helper function to get file type from MIME type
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

const DocumentsVaultTab: React.FC<DocumentsVaultTabProps> = ({ projectId }) => {
  // State
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadDocumentModal, setShowUploadDocumentModal] = useState(false);
  const [showDocumentTemplateModal, setShowDocumentTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [documentFormData, setDocumentFormData] = useState<Record<string, string>>({});
  const [selectedDocumentForSharing, setSelectedDocumentForSharing] = useState<ProjectDocument | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Filtered templates based on search
  const filteredTemplates = DOCUMENT_TEMPLATES.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate storage used
  const storageUsed = useMemo(() => {
    return documents.reduce((total, doc) => {
      const sizeInBytes = parseFloat(doc.size);
      return total + (isNaN(sizeInBytes) ? 0 : sizeInBytes);
    }, 0);
  }, [documents]);

  const storageUsedMB = storageUsed / (1024 * 1024);
  const totalStorageMB = 3.2 * 1024; // 3.2 GB in MB
  const storagePercentage = (storageUsedMB / totalStorageMB) * 100;

  // Fetch project documents
  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getProjectDocuments(projectId);
      const documentsData = response.data.data as ApiDocument[] || [];

      // Map API response to our format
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
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Upload failed';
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
    template.fields.forEach(field => {
      initialFormData[field.id] = '';
    });
    setDocumentFormData(initialFormData);
  };

  // Handle input change
  const handleInputChange = (fieldId: string, value: string) => {
    setDocumentFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  // Handle document save (for templates)
  const handleSaveDocument = async () => {
    if (!selectedTemplate) return;

    // Validate required fields
    const missingFields = selectedTemplate.fields
      .filter(field => field.required && !documentFormData[field.id])
      .map(field => field.label);

    if (missingFields.length > 0) {
      toast.error(`Please fill in required fields: ${missingFields.join(', ')}`);
      return;
    }

    const toastId = toast.loading('Creating document...');
    
    try {
      const newDocument: Omit<ProjectDocument, 'id'> = {
        name: `${selectedTemplate.name} - ${documentFormData[selectedTemplate.fields[0].id] || 'Untitled'}`,
        type: selectedTemplate.type,
        size: '2560', // 2.5 KB in bytes
        uploadedAt: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        uploadedBy: 'You',
        uploadedByName: 'You',
        tags: [selectedTemplate.type],
        url: '#',
        projectId,
        mimeType: 'application/pdf',
        status: 'uploaded',
        sharedWith: []
      };

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Add to local state
      setDocuments(prev => [...prev, { ...newDocument, id: `temp-${Date.now()}` }]);
      
      setSelectedTemplate(null);
      setDocumentFormData({});
      toast.success('Document created successfully!', { id: toastId });
    } catch (error) {
      console.error('Failed to create document:', error);
      toast.error('Failed to create document', { id: toastId });
    }
  };

  // Handle document deletion
  const handleDeleteDocument = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    const toastId = toast.loading('Deleting document...');
    
    try {
      // In real implementation, you would call an API here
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
        
        // Check if URL is relative or absolute
        let downloadUrl = doc.url;
        
        // If it's a relative URL (starts with /)
        if (downloadUrl.startsWith('/')) {
          // Construct full URL using your backend base URL
          const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;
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
      prev.map(doc =>
        doc.id === documentId
          ? { ...doc, sharedWith: memberIds }
          : doc
      )
    );
  };

  // Format file size
  const formatFileSize = (size: string): string => {
    const bytes = parseFloat(size);
    if (isNaN(bytes)) return 'Unknown';
    
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  // Render document template modal
  const renderDocumentTemplateModal = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
      >
        <div className="flex justify-between items-center p-6 border-b border-amber-200">
          <div>
            <h3 className="text-2xl font-bold text-gray-800">Document Templates</h3>
            <p className="text-amber-700">Choose a template to get started</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-600" size={20} />
              <input
                type="text"
                placeholder="Search templates..."
                className="pl-10 pr-4 py-2 bg-white/80 border border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setShowDocumentTemplateModal(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="text-amber-600" size={24} />
            </button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <motion.div
                key={template.id}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCreateDocument(template)}
                className="bg-white/80 border border-amber-200 rounded-2xl p-6 cursor-pointer hover:border-amber-300 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-amber-100 to-amber-50">
                    {template.icon}
                  </div>
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium capitalize">
                    {template.type}
                  </span>
                </div>
                <h4 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-amber-700 transition-colors">
                  {template.name}
                </h4>
                <p className="text-amber-700 text-sm mb-4">
                  {template.description}
                </p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-gray-500">
                    {template.fields.length} fields
                  </span>
                  <ChevronRight className="text-amber-600 group-hover:translate-x-1 transition-transform" size={20} />
                </div>
              </motion.div>
            ))}
          </div>
          
          {filteredTemplates.length === 0 && (
            <div className="text-center py-12">
              <FileText className="mx-auto mb-4 text-amber-300" size={64} />
              <p className="text-gray-800 font-medium">No templates found</p>
              <p className="text-amber-700">Try a different search term</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );

  // Render document form modal
  const renderDocumentForm = () => {
    if (!selectedTemplate) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
        >
          <div className="flex justify-between items-center p-6 border-b border-amber-200">
            <div>
              <h3 className="text-2xl font-bold text-gray-800">Create {selectedTemplate.name}</h3>
              <p className="text-amber-700">Fill in the details below</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedTemplate(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="text-amber-600" size={24} />
              </button>
            </div>
          </div>
          
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedTemplate.fields.map((field) => (
                <div key={field.id} className="space-y-2">
                  <label className="block text-sm font-medium text-amber-700">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      className="w-full px-4 py-2 bg-white/80 border border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 min-h-[100px]"
                      value={documentFormData[field.id] || ''}
                      onChange={(e) => handleInputChange(field.id, e.target.value)}
                      required={field.required}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      className="w-full px-4 py-2 bg-white/80 border border-amber-200 rounded-xl focus:outline-none focus:border-amber-500"
                      value={documentFormData[field.id] || ''}
                      onChange={(e) => handleInputChange(field.id, e.target.value)}
                      required={field.required}
                    >
                      <option value="">Select {field.label}</option>
                      {field.options?.map((option, idx) => (
                        <option key={idx} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      className="w-full px-4 py-2 bg-white/80 border border-amber-200 rounded-xl focus:outline-none focus:border-amber-500"
                      value={documentFormData[field.id] || ''}
                      onChange={(e) => handleInputChange(field.id, e.target.value)}
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </div>
            
            <div className="flex gap-4 mt-8 pt-6 border-t border-amber-200">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveDocument}
                disabled={isUploading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="inline mr-2 animate-spin" size={20} />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="inline mr-2" size={20} />
                    Save Document
                  </>
                )}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedTemplate(null)}
                disabled={isUploading}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium disabled:opacity-50"
              >
                Cancel
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Document Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create Document */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <FilePlus className="text-amber-600" size={24} />
            <h3 className="text-xl font-bold text-gray-800">Create Document</h3>
          </div>
          <div className="space-y-6">
            <p className="text-amber-700">Choose from our professional templates or upload your own documents.</p>
            <div className="flex flex-col gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowDocumentTemplateModal(true)}
                className="px-6 py-4 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl font-medium text-center"
              >
                <FilePlus className="inline mr-3" size={24} />
                Browse Templates
              </motion.button>
              <div className="text-center text-sm text-amber-600">
                or
              </div>
              <div 
                className="border-2 border-dashed border-amber-300 rounded-2xl p-6 text-center hover:border-amber-400 cursor-pointer transition-colors"
                onClick={() => setShowUploadDocumentModal(true)}
              >
                <Upload className="mx-auto mb-3 text-amber-600" size={32} />
                <p className="text-gray-800 font-medium mb-1">Upload Documents</p>
                <p className="text-sm text-amber-700">Drag & drop or browse files</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Folder className="text-amber-600" size={24} />
            <h3 className="text-xl font-bold text-gray-800">Document Stats</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Total Documents', value: documents.length, color: 'from-amber-500 to-amber-600' },
              { label: 'PDF Files', value: documents.filter(d => d.mimeType === 'application/pdf').length, color: 'from-red-400 to-red-500' },
              { label: 'Word Docs', value: documents.filter(d => d.mimeType.includes('word')).length, color: 'from-blue-400 to-blue-500' },
              { label: 'Excel Files', value: documents.filter(d => d.mimeType.includes('excel')).length, color: 'from-green-400 to-green-500' },
            ].map((stat, idx) => (
              <div key={idx} className="bg-white/80 p-4 rounded-xl border border-amber-100">
                <p className="text-sm text-amber-700">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t border-amber-200">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-amber-700">Storage Usage</p>
              <p className="text-sm font-medium text-gray-800">{storageUsedMB.toFixed(1)} MB / 3.2 GB</p>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(storagePercentage, 100)}%` }}
                className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full"
              />
            </div>
            <div className="flex justify-between text-xs text-gray-600 mt-2">
              <span>{Math.round(storagePercentage)}% used</span>
              <span>{((totalStorageMB - storageUsedMB) / 1024).toFixed(1)} GB available</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Document List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Folder className="text-amber-600" size={24} />
            <h3 className="text-xl font-bold text-gray-800">Document Vault</h3>
            <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm">
              {documents.length} documents
            </span>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Filter size={20} className="text-amber-600" />
            </button>
            <button 
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => {
                const searchTerm = prompt('Search documents:');
                if (searchTerm) {
                  setSearchQuery(searchTerm);
                }
              }}
            >
              <Search size={20} className="text-amber-600" />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 text-center">
            <Loader2 className="mx-auto mb-4 text-amber-600 animate-spin" size={32} />
            <p className="text-gray-800">Loading documents...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="py-12 text-center">
            <FileText className="mx-auto mb-4 text-amber-300" size={64} />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Documents Found</h3>
            <p className="text-amber-700 mb-6">Upload your first document or create one from templates.</p>
            <div className="flex gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowUploadDocumentModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl font-medium"
              >
                <Upload className="inline mr-2" size={20} />
                Upload Document
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowDocumentTemplateModal(true)}
                className="px-6 py-3 bg-white border border-amber-300 text-amber-700 rounded-xl font-medium"
              >
                <FilePlus className="inline mr-2" size={20} />
                Create Template
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-amber-200">
                  <th className="text-left py-3 px-4 text-amber-700 font-medium">Document Name</th>
                  <th className="text-left py-3 px-4 text-amber-700 font-medium">Type</th>
                  <th className="text-left py-3 px-4 text-amber-700 font-medium">Size</th>
                  <th className="text-left py-3 px-4 text-amber-700 font-medium">Uploaded</th>
                  <th className="text-left py-3 px-4 text-amber-700 font-medium">Uploaded By</th>
                  <th className="text-left py-3 px-4 text-amber-700 font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-amber-700 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents
                  .filter(doc => 
                    doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    doc.type.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((doc) => (
                  <motion.tr
                    key={doc.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-b border-amber-100 hover:bg-amber-50/50"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-amber-100 rounded-lg">
                          <FileText size={20} className="text-amber-700" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{doc.name}</p>
                          <div className="flex gap-2 mt-1">
                            {doc.sharedWith && doc.sharedWith.length > 0 && (
                              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                                Shared with {doc.sharedWith.length} member{doc.sharedWith.length !== 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                        {doc.type}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-gray-800">{formatFileSize(doc.size)}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-amber-700">{doc.uploadedAt}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-gray-800">{doc.uploadedByName || doc.uploadedBy}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        doc.status === 'uploaded' ? 'bg-green-100 text-green-800' :
                        doc.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                        doc.status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <button 
                          className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                          onClick={() => setSelectedDocumentForSharing(doc)}
                          title="Share document"
                        >
                          <Eye size={18} className="text-blue-600" />
                        </button>
                        <button 
                          className="p-2 hover:bg-amber-100 rounded-lg transition-colors"
                          onClick={() => handleDownloadDocument(doc)}
                          title="Download document"
                        >
                          <Download size={18} className="text-amber-600" />
                        </button>
                        <button 
                          className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                          onClick={() => handleDeleteDocument(doc.id)}
                          title="Delete document"
                        >
                          <Trash2 size={18} className="text-red-600" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Upload Modal */}
      {showUploadDocumentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 w-full max-w-md"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Upload Documents</h3>
              <button 
                onClick={() => setShowUploadDocumentModal(false)}
                disabled={isUploading}
                className="hover:bg-gray-100 rounded-lg p-1 transition-colors"
              >
                <X className="text-amber-600" size={24} />
              </button>
            </div>
            <div 
              className={`border-2 border-dashed ${isUploading ? 'border-amber-400' : 'border-amber-300 hover:border-amber-400'} rounded-2xl p-8 text-center cursor-pointer transition-colors mb-4`}
              onClick={() => !isUploading && fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                multiple={false}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                onChange={(e) => handleUploadDocument(e.target.files)}
                disabled={isUploading}
              />
              {isUploading ? (
                <>
                  <Loader2 className="mx-auto mb-4 text-amber-600 animate-spin" size={48} />
                  <p className="text-gray-800 font-medium mb-2">Uploading document...</p>
                  <p className="text-sm text-amber-700">Please wait</p>
                </>
              ) : (
                <>
                  <Upload className="mx-auto mb-4 text-amber-600" size={48} />
                  <p className="text-gray-800 font-medium mb-2">Click to select file</p>
                  <p className="text-sm text-amber-700 mb-4">or drag and drop here</p>
                  <p className="text-xs text-gray-600">Supports PDF, DOCX, PPTX, XLSX, images up to 50MB</p>
                </>
              )}
            </div>
            {isUploading && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertCircle className="text-yellow-600" size={18} />
                  <p className="text-sm text-yellow-800">Upload in progress. Please don't close this window.</p>
                </div>
              </div>
            )}
            <div className="flex gap-3 pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (!isUploading) {
                    setShowUploadDocumentModal(false);
                  }
                }}
                disabled={isUploading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? 'Uploading...' : 'Done'}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowUploadDocumentModal(false)}
                disabled={isUploading}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium disabled:opacity-50"
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Document Template Modal */}
      {showDocumentTemplateModal && renderDocumentTemplateModal()}

      {/* Document Form Modal */}
      {selectedTemplate && renderDocumentForm()}

      {/* Share Document Modal */}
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

export default DocumentsVaultTab;