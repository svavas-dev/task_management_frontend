// @/pages/ProjectLeader/Dashboard/ResourcesTab/FormsTab/formsTab.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';
import { 
  Layout, Plus, Copy, Trash2, Eye, EyeOff, 
  Share2, Globe, Edit, BarChart, Search, X,
  ChevronRight, Tag
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ============================================================================
// TYPES
// ============================================================================

export type QuestionType = 
  | 'text' 
  | 'paragraph' 
  | 'multipleChoice' 
  | 'checkboxes' 
  | 'dropdown' 
  | 'linearScale' 
  | 'date' 
  | 'time' 
  | 'file' 
  | 'email' 
  | 'phone' 
  | 'number';

export interface FormQuestion {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  options?: string[];
  scale?: {
    min: number;
    max: number;
    minLabel?: string;
    maxLabel?: string;
  };
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  fileTypes?: string[];
}

export interface Form {
  id: string;
  title: string;
  description: string;
  questions: FormQuestion[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  createdByName?: string;
  projectIds: string[]; // Changed from projectId to projectIds array
  settings: {
    collectEmail: boolean;
    limitOneResponse: boolean;
    allowEdit: boolean;
    showProgressBar: boolean;
    confirmationMessage: string;
    requiresLogin: boolean;
  };
  status: 'draft' | 'published' | 'closed';
  shareableLink?: string;
  responseCount: number;
  sharedWith?: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface FormsTabProps {
  projectId: string;
}

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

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
// MAIN FORMS TAB COMPONENT
// ============================================================================

const FormsTab: React.FC<FormsTabProps> = ({ projectId }) => {
  const navigate = useNavigate();
  const [forms, setForms] = useState<Form[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [sortBy, setSortBy] = useState<'title' | 'responses' | 'updatedAt'>('updatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Fetch forms - only those tagged with this projectId
  const fetchForms = useCallback(async () => {
    try {
      setIsLoading(true);
      // API to be implemented: Get forms tagged with this projectId
      // This should return only forms where projectIds array includes this projectId
      const mockForms: Form[] = [
        {
          id: '1',
          title: 'Project Feedback Form',
          description: 'Help us improve our project delivery',
          questions: [
            {
              id: 'q1',
              type: 'text',
              title: 'What is your name?',
              required: true
            },
            {
              id: 'q2',
              type: 'multipleChoice',
              title: 'How satisfied are you with the project?',
              required: true,
              options: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied', 'Very Dissatisfied']
            }
          ],
          createdAt: '2024-01-15',
          updatedAt: '2024-01-15',
          createdBy: 'user1',
          createdByName: 'John Doe',
          projectIds: [projectId, 'proj2'], // This form is tagged with this project
          settings: {
            collectEmail: true,
            limitOneResponse: false,
            allowEdit: true,
            showProgressBar: true,
            confirmationMessage: 'Thank you for your feedback!',
            requiresLogin: false
          },
          status: 'published',
          shareableLink: 'https://forms.example.com/form/123',
          responseCount: 45
        },
        {
          id: '2',
          title: 'Team Check-in Survey',
          description: 'Weekly team health check',
          questions: [],
          createdAt: '2024-02-01',
          updatedAt: '2024-02-01',
          createdBy: 'user2',
          createdByName: 'Jane Smith',
          projectIds: [projectId], // This form is tagged with this project only
          settings: {
            collectEmail: false,
            limitOneResponse: true,
            allowEdit: false,
            showProgressBar: true,
            confirmationMessage: 'Thanks for checking in!',
            requiresLogin: true
          },
          status: 'draft',
          responseCount: 0
        },
        {
          id: '3',
          title: 'Client Satisfaction Survey',
          description: 'Measure client satisfaction with our services',
          questions: [],
          createdAt: '2024-01-20',
          updatedAt: '2024-01-28',
          createdBy: 'user1',
          createdByName: 'John Doe',
          projectIds: [projectId, 'proj1', 'proj3'], // This form is tagged with multiple projects including this one
          settings: {
            collectEmail: true,
            limitOneResponse: false,
            allowEdit: true,
            showProgressBar: true,
            confirmationMessage: 'Thank you for your feedback!',
            requiresLogin: false
          },
          status: 'closed',
          shareableLink: 'https://forms.example.com/form/456',
          responseCount: 23
        }
      ];
      
      // Filter to ensure we only show forms that have this projectId
      // (though API should already do this, we double-check)
      const filteredForms = mockForms.filter(form => 
        form.projectIds && form.projectIds.includes(projectId)
      );
      
      setForms(filteredForms);
    } catch (error) {
      console.error('Failed to fetch forms:', error);
      toast.error('Failed to load forms', { id: 'failed-to-load-forms' });
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // Initial fetch
  useEffect(() => {
    fetchForms();
  }, [fetchForms]);

  // Handle form deletion
  const handleDeleteForm = async (id: string) => {
    if (!confirm('Are you sure you want to delete this form? All responses will be lost.')) return;

    const toastId = toast.loading('Deleting form...');
    
    try {
      // API to be implemented: Delete form
      await new Promise(resolve => setTimeout(resolve, 500));
      setForms(prev => prev.filter(form => form.id !== id));
      toast.success('Form deleted successfully!', { id: toastId });
    } catch (error) {
      console.error('Failed to delete form:', error);
      toast.error('Failed to delete form', { id: toastId });
    }
  };

  // Handle form duplication
  const handleDuplicateForm = async (form: Form) => {
    const toastId = toast.loading('Duplicating form...');
    
    try {
      // API to be implemented: Duplicate form
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const duplicatedForm: Form = {
        ...form,
        id: uuidv4(),
        title: `${form.title} (Copy)`,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        status: 'draft',
        responseCount: 0,
        shareableLink: undefined
      };
      
      setForms(prev => [...prev, duplicatedForm]);
      toast.success('Form duplicated successfully!', { id: toastId });
    } catch (error) {
      console.error('Failed to duplicate form:', error);
      toast.error('Failed to duplicate form', { id: toastId });
    }
  };

  // Handle form publish
  const handlePublishForm = async (form: Form) => {
    const toastId = toast.loading('Publishing form...');
    
    try {
      // API to be implemented: Publish form
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setForms(prev => prev.map(f => 
        f.id === form.id 
          ? { 
              ...f, 
              status: 'published', 
              shareableLink: `https://forms.example.com/form/${form.id}`,
              updatedAt: new Date().toISOString().split('T')[0]
            } 
          : f
      ));
      
      toast.success('Form published successfully!', { id: toastId });
    } catch (error) {
      console.error('Failed to publish form:', error);
      toast.error('Failed to publish form', { id: toastId });
    }
  };

  // Handle form close
  const handleCloseForm = async (form: Form) => {
    const toastId = toast.loading('Closing form...');
    
    try {
      // API to be implemented: Close form
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setForms(prev => prev.map(f => 
        f.id === form.id 
          ? { ...f, status: 'closed', updatedAt: new Date().toISOString().split('T')[0] } 
          : f
      ));
      
      toast.success('Form closed successfully!', { id: toastId });
    } catch (error) {
      console.error('Failed to close form:', error);
      toast.error('Failed to close form', { id: toastId });
    }
  };

  // Filter and sort forms
  const filteredForms = forms.filter(form =>
    form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    form.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedForms = [...filteredForms].sort((a, b) => {
    if (sortBy === 'title') {
      return sortOrder === 'asc' 
        ? a.title.localeCompare(b.title)
        : b.title.localeCompare(a.title);
    }
    if (sortBy === 'responses') {
      return sortOrder === 'asc' 
        ? (a.responseCount || 0) - (b.responseCount || 0)
        : (b.responseCount || 0) - (a.responseCount || 0);
    }
    // default: updatedAt
    return sortOrder === 'asc'
      ? new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
      : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const toggleSort = (field: 'title' | 'responses' | 'updatedAt') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'published':
        return { bg: 'bg-green-100', text: 'text-green-800', label: 'Published' };
      case 'draft':
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Draft' };
      case 'closed':
        return { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Closed' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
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
        <p className="text-sm" style={{ color: colors.textSecondary }}>Loading forms...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
              >
                <Layout size={20} color={colors.primary} />
              </div>
              <div>
                <h3 className="text-lg font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                  Project Forms
                </h3>
                <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                  Forms tagged with this project
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div 
                className="px-3 py-1.5 rounded-lg text-sm font-medium"
                style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}
              >
                {forms.length} forms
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

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/forms/create')}
                className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                style={{ background: colors.gradientPrimary, color: 'white', boxShadow: `0 4px 12px ${colors.primary}30` }}
                title="Create a new form in Form Builder"
              >
                <Plus size={16} />
                New Form
              </motion.button>
            </div>
          </div>

          {/* Search Bar */}
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden mt-4"
            >
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2" color={colors.textTertiary} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search forms by title or description..."
                  className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg outline-none transition-all"
                  style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')} 
                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  >
                    <X size={14} color={colors.textTertiary} />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </div>

        {/* Forms Table */}
        {forms.length === 0 ? (
          <div className="py-16 text-center">
            <div 
              className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
            >
              <Layout size={32} color={colors.textTertiary} />
            </div>
            <h3 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>
              No Forms Tagged with this Project
            </h3>
            <p className="text-sm mb-2" style={{ color: colors.textSecondary }}>
              Create a new form in the Form Builder and tag it with this project,
              or tag an existing form from the Form Builder home page.
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/forms')}
                className="px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"
                style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textSecondary }}
              >
                Go to Form Builder
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/forms/create')}
                className="px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"
                style={{ background: colors.gradientSecondary, color: 'white', boxShadow: `0 4px 12px ${colors.accentWarm}30` }}
              >
                <Plus size={16} />
                Create New Form
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                  <th className="text-left py-4 px-6">
                    <button 
                      onClick={() => toggleSort('title')} 
                      className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider"
                      style={{ color: colors.textSecondary }}
                    >
                      Form Title
                      {sortBy === 'title' && (
                        <ChevronRight size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-90' : '-rotate-90'}`} />
                      )}
                    </button>
                  </th>
                  <th className="text-left py-4 px-4">
                    <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                      Questions
                    </span>
                  </th>
                  <th className="text-left py-4 px-4">
                    <button 
                      onClick={() => toggleSort('responses')} 
                      className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider"
                      style={{ color: colors.textSecondary }}
                    >
                      Responses
                      {sortBy === 'responses' && (
                        <ChevronRight size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-90' : '-rotate-90'}`} />
                      )}
                    </button>
                  </th>
                  <th className="text-left py-4 px-4">
                    <button 
                      onClick={() => toggleSort('updatedAt')} 
                      className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider"
                      style={{ color: colors.textSecondary }}
                    >
                      Last Updated
                      {sortBy === 'updatedAt' && (
                        <ChevronRight size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-90' : '-rotate-90'}`} />
                      )}
                    </button>
                  </th>
                  <th className="text-left py-4 px-4">
                    <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                      Status
                    </span>
                  </th>
                  <th className="text-left py-4 px-4">
                    <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                      Actions
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedForms.map((form, index) => {
                  const statusBadge = getStatusBadge(form.status);
                  return (
                    <motion.tr
                      key={form.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      style={{ borderBottom: `1px solid ${colors.divider}` }}
                      whileHover={{ backgroundColor: colors.cardBg }}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                          >
                            <Layout size={16} color={form.status === 'published' ? colors.success : colors.textSecondary} />
                          </div>
                          <div>
                            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                              {form.title}
                            </p>
                            <p className="text-xs mt-1 truncate max-w-md" style={{ color: colors.textTertiary }}>
                              {form.description}
                            </p>
                            {/* Show project tag indicator */}
                            {form.projectIds && form.projectIds.length > 1 && (
                              <div className="flex items-center gap-1 mt-1">
                                <Tag size={10} color={colors.textTertiary} />
                                <span className="text-[10px]" style={{ color: colors.textTertiary }}>
                                  Tagged with {form.projectIds.length} projects
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm" style={{ color: colors.textSecondary }}>
                          {form.questions.length}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm font-medium" style={{ color: form.responseCount > 0 ? colors.success : colors.textSecondary }}>
                          {form.responseCount || 0}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm" style={{ color: colors.textSecondary }}>
                          {form.updatedAt}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span 
                          className={`px-2.5 py-1 rounded-md text-xs font-medium ${statusBadge.bg} ${statusBadge.text}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {/* Edit button - navigates to form editor */}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => navigate(`/forms/edit/${form.id}`)}
                            className="p-2 rounded-lg transition-all"
                            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                            title="Edit form in Form Builder"
                          >
                            <Edit size={14} color={colors.primary} />
                          </motion.button>

                          {/* View button - only for published forms */}
                          {form.status === 'published' && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => window.open(form.shareableLink, '_blank')}
                              className="p-2 rounded-lg transition-all"
                              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                              title="View form"
                            >
                              <Eye size={14} color={colors.info} />
                            </motion.button>
                          )}

                          {/* Responses button - only if has responses */}
                          {form.responseCount > 0 && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => navigate(`/forms/${form.id}/responses`)}
                              className="p-2 rounded-lg transition-all"
                              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                              title="View responses"
                            >
                              <BarChart size={14} color={colors.success} />
                            </motion.button>
                          )}

                          {/* Share button */}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => navigate(`/forms/share/${form.id}`)}
                            className="p-2 rounded-lg transition-all"
                            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                            title="Share form"
                          >
                            <Share2 size={14} color={colors.info} />
                          </motion.button>

                          {/* Duplicate button */}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDuplicateForm(form)}
                            className="p-2 rounded-lg transition-all"
                            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                            title="Duplicate form"
                          >
                            <Copy size={14} color={colors.textSecondary} />
                          </motion.button>

                          {/* Publish/Close buttons */}
                          {form.status === 'draft' && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handlePublishForm(form)}
                              className="p-2 rounded-lg transition-all"
                              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                              title="Publish form"
                            >
                              <Globe size={14} color={colors.success} />
                            </motion.button>
                          )}
                          
                          {form.status === 'published' && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleCloseForm(form)}
                              className="p-2 rounded-lg transition-all"
                              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                              title="Close form"
                            >
                              <EyeOff size={14} color={colors.warning} />
                            </motion.button>
                          )}

                          {/* Delete button */}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDeleteForm(form.id)}
                            className="p-2 rounded-lg transition-all"
                            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                            title="Delete form"
                          >
                            <Trash2 size={14} color={colors.danger} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FormsTab;