// @/pages/FormBuilder/formBuilder.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom';
import { 
  Layout, Plus, Copy, Trash2, Eye, EyeOff, Edit,
  Share2, Globe, BarChart, Search, X, Tag,
  ChevronRight, Grid, List} from 'lucide-react';
import { Form, colors, Project } from '@/pages/FormBuilder/types';

const FormBuilder: React.FC = () => {
  const navigate = useNavigate();
  const [forms, setForms] = useState<Form[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'title' | 'responses' | 'updatedAt' | 'projects'>('updatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Fetch all forms created by user
  const fetchForms = useCallback(async () => {
    try {
      setIsLoading(true);
      // API to be implemented: Get all forms for current user
      const mockForms: Form[] = [
        {
          id: '1',
          title: 'Customer Feedback Form',
          description: 'Gather feedback from customers about our service',
          questions: [
            {
              id: 'q1',
              type: 'text',
              title: 'What is your name?',
              required: true
            }
          ],
          createdAt: '2024-01-15',
          updatedAt: '2024-01-15',
          createdBy: 'user1',
          createdByName: 'John Doe',
          projectIds: ['proj1', 'proj2'],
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
          title: 'Employee Satisfaction Survey',
          description: 'Annual employee satisfaction survey',
          questions: [],
          createdAt: '2024-02-01',
          updatedAt: '2024-02-01',
          createdBy: 'user1',
          createdByName: 'John Doe',
          projectIds: ['proj1'],
          settings: {
            collectEmail: false,
            limitOneResponse: true,
            allowEdit: false,
            showProgressBar: true,
            confirmationMessage: 'Thanks for your response!',
            requiresLogin: true
          },
          status: 'draft',
          responseCount: 0
        },
        {
          id: '3',
          title: 'Event Registration Form',
          description: 'Register for the annual conference',
          questions: [],
          createdAt: '2024-01-20',
          updatedAt: '2024-01-28',
          createdBy: 'user1',
          createdByName: 'John Doe',
          projectIds: ['proj3'],
          settings: {
            collectEmail: true,
            limitOneResponse: false,
            allowEdit: true,
            showProgressBar: true,
            confirmationMessage: 'Thank you for registering!',
            requiresLogin: false
          },
          status: 'closed',
          shareableLink: 'https://forms.example.com/form/456',
          responseCount: 23
        },
        {
          id: '4',
          title: 'Project Kickoff Checklist',
          description: 'Form to collect project kickoff information',
          questions: [],
          createdAt: '2024-02-10',
          updatedAt: '2024-02-12',
          createdBy: 'user1',
          createdByName: 'John Doe',
          projectIds: [],
          settings: {
            collectEmail: false,
            limitOneResponse: false,
            allowEdit: true,
            showProgressBar: true,
            confirmationMessage: 'Form submitted!',
            requiresLogin: false
          },
          status: 'draft',
          responseCount: 0
        }
      ];
      setForms(mockForms);
    } catch (error) {
      console.error('Failed to fetch forms:', error);
      toast.error('Failed to load forms');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch user's projects
  const fetchProjects = useCallback(async () => {
    try {
      // API to be implemented: Get user's projects
      const mockProjects: Project[] = [
        { id: 'proj1', name: 'Project Alpha', color: '#8B6949' },
        { id: 'proj2', name: 'Project Beta', color: '#A88769' },
        { id: 'proj3', name: 'Project Gamma', color: '#B5997F' },
      ];
      setProjects(mockProjects);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchForms();
    fetchProjects();
  }, [fetchForms, fetchProjects]);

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
  const filteredForms = forms.filter(form => {
    // Search filter
    const matchesSearch = form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      form.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Project filter
    const matchesProject = selectedProjectFilter 
      ? form.projectIds.includes(selectedProjectFilter)
      : true;
    
    return matchesSearch && matchesProject;
  });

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
    if (sortBy === 'projects') {
      return sortOrder === 'asc'
        ? (a.projectIds.length || 0) - (b.projectIds.length || 0)
        : (b.projectIds.length || 0) - (a.projectIds.length || 0);
    }
    // default: updatedAt
    return sortOrder === 'asc'
      ? new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
      : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const toggleSort = (field: 'title' | 'responses' | 'updatedAt' | 'projects') => {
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
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-10 h-10 mx-auto mb-4 rounded-full border-2 border-t-transparent"
            style={{ borderColor: `${colors.primary}40`, borderTopColor: colors.primary }}
          />
          <p className="text-sm" style={{ color: colors.textSecondary }}>Loading forms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="sticky top-0 z-10" style={{ backgroundColor: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
              >
                <Layout size={20} color={colors.primary} />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                  Form Builder
                </h1>
                <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                  Create and manage all your forms
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div 
                className="px-3 py-1.5 rounded-lg text-sm font-medium"
                style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}
              >
                {forms.length} total forms
              </div>

              {/* View mode toggle */}
              <div className="flex items-center gap-1 p-1 rounded-lg" style={{ backgroundColor: colors.background }}>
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
              >
                <Plus size={16} />
                Create Form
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

          {/* Project Filter */}
          <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedProjectFilter(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all`}
              style={{
                backgroundColor: !selectedProjectFilter ? colors.primary : colors.background,
                color: !selectedProjectFilter ? 'white' : colors.textSecondary,
                border: `1px solid ${!selectedProjectFilter ? 'transparent' : colors.border}`,
              }}
            >
              All Forms
            </button>
            {projects.map(project => (
              <button
                key={project.id}
                onClick={() => setSelectedProjectFilter(project.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-2 transition-all`}
                style={{
                  backgroundColor: selectedProjectFilter === project.id ? colors.primary : colors.background,
                  color: selectedProjectFilter === project.id ? 'white' : colors.textSecondary,
                  border: `1px solid ${selectedProjectFilter === project.id ? 'transparent' : colors.border}`,
                }}
              >
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: project.color || colors.primary }} />
                {project.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {forms.length === 0 ? (
          <div className="text-center py-16">
            <div 
              className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
            >
              <Layout size={32} color={colors.textTertiary} />
            </div>
            <h3 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>
              No Forms Created
            </h3>
            <p className="text-sm mb-8" style={{ color: colors.textSecondary }}>
              Create your first interactive form to get started.
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/forms/create')}
              className="px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto"
              style={{ background: colors.gradientSecondary, color: 'white', boxShadow: `0 4px 12px ${colors.accentWarm}30` }}
            >
              <Plus size={16} />
              Create New Form
            </motion.button>
          </div>
        ) : viewMode === 'list' ? (
          // List View
          <div 
            className="rounded-xl overflow-hidden"
            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                    <th className="text-left py-4 px-6">
                      <button onClick={() => toggleSort('title')} className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                        Form Title
                        {sortBy === 'title' && (
                          <ChevronRight size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-90' : '-rotate-90'}`} />
                        )}
                      </button>
                    </th>
                    <th className="text-left py-4 px-4">
                      <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                        Projects
                      </span>
                    </th>
                    <th className="text-left py-4 px-4">
                      <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                        Questions
                      </span>
                    </th>
                    <th className="text-left py-4 px-4">
                      <button onClick={() => toggleSort('responses')} className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                        Responses
                        {sortBy === 'responses' && (
                          <ChevronRight size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-90' : '-rotate-90'}`} />
                        )}
                      </button>
                    </th>
                    <th className="text-left py-4 px-4">
                      <button onClick={() => toggleSort('updatedAt')} className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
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
                    const formProjects = projects.filter(p => form.projectIds.includes(p.id));
                    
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
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1">
                            {formProjects.length > 0 ? (
                              formProjects.map(p => (
                                <span
                                  key={p.id}
                                  className="px-2 py-0.5 rounded-md text-xs"
                                  style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}
                                >
                                  {p.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs" style={{ color: colors.textTertiary }}>—</span>
                            )}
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
                            {/* Edit button */}
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => navigate(`/forms/edit/${form.id}`)}
                              className="p-2 rounded-lg transition-all"
                              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                              title="Edit form"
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
          </div>
        ) : (
          // Grid View
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedForms.map((form, index) => {
              const statusBadge = getStatusBadge(form.status);
              const formProjects = projects.filter(p => form.projectIds.includes(p.id));
              
              return (
                <motion.div
                  key={form.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-xl p-4 group"
                  style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                  whileHover={{ y: -4, boxShadow: `0 12px 30px ${colors.shadowStrong}` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                    >
                      <Layout size={18} color={form.status === 'published' ? colors.success : colors.textSecondary} />
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => navigate(`/forms/edit/${form.id}`)} className="p-1.5 rounded-lg" style={{ color: colors.primary }}>
                        <Edit size={14} />
                      </button>
                      {form.status === 'published' && (
                        <button onClick={() => window.open(form.shareableLink, '_blank')} className="p-1.5 rounded-lg" style={{ color: colors.info }}>
                          <Eye size={14} />
                        </button>
                      )}
                      {form.responseCount > 0 && (
                        <button onClick={() => navigate(`/forms/${form.id}/responses`)} className="p-1.5 rounded-lg" style={{ color: colors.success }}>
                          <BarChart size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <span 
                      className={`px-2 py-0.5 rounded-md text-xs ${statusBadge.bg} ${statusBadge.text}`}
                    >
                      {statusBadge.label}
                    </span>
                    <span className="text-xs" style={{ color: colors.textTertiary }}>
                      {form.questions.length} questions
                    </span>
                  </div>
                  
                  <h4 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                    {form.title}
                  </h4>
                  
                  <p className="text-xs mb-2 line-clamp-2" style={{ color: colors.textTertiary }}>
                    {form.description}
                  </p>
                  
                  {/* Projects tags */}
                  {formProjects.length > 0 && (
                    <div className="flex items-center gap-1 mb-3 flex-wrap">
                      <Tag size={12} color={colors.textTertiary} />
                      {formProjects.map(p => (
                        <span
                          key={p.id}
                          className="px-2 py-0.5 rounded-md text-xs"
                          style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between text-xs mt-3 pt-2" style={{ borderTop: `1px solid ${colors.divider}`, color: colors.textTertiary }}>
                    <span>{form.responseCount || 0} responses</span>
                    <span>{form.updatedAt}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default FormBuilder;