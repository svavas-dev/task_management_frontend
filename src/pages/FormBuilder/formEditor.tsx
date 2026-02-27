// @/pages/FormBuilder/formEditor.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Layout, Plus, X, Copy, Trash2, Save, ArrowLeft, Tag,
  Radio, Square, ListChecks, Settings, ChevronRight, Folder
} from 'lucide-react';
import { Form, FormQuestion, QuestionType, colors, Project } from '@/pages/FormBuilder/types';
import { QUESTION_TYPES } from '@/pages/FormBuilder/constants';

const FormEditor: React.FC = () => {
  const navigate = useNavigate();
  const { formId } = useParams();
  const isEditing = !!formId;

  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    questions: FormQuestion[];
    settings: Form['settings'];
    projectIds: string[];
  }>({
    title: isEditing ? 'Edit Form Title' : 'Untitled Form',
    description: isEditing ? 'Edit form description' : '',
    questions: [],
    projectIds: [],
    settings: {
      collectEmail: false,
      limitOneResponse: false,
      allowEdit: false,
      showProgressBar: true,
      confirmationMessage: 'Thank you for your response!',
      requiresLogin: false
    }
  });
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number | null>(null);
  const [showProjectSelector, setShowProjectSelector] = useState(false);

  // Fetch user's projects
  useEffect(() => {
    const fetchProjects = async () => {
      // Mock API call - replace with actual API
      const mockProjects: Project[] = [
        { id: 'proj1', name: 'Project Alpha', color: '#8B6949' },
        { id: 'proj2', name: 'Project Beta', color: '#A88769' },
        { id: 'proj3', name: 'Project Gamma', color: '#B5997F' },
      ];
      setProjects(mockProjects);
    };
    fetchProjects();
  }, []);

  // If editing, fetch form data
  useEffect(() => {
    if (isEditing) {
      const fetchForm = async () => {
        // Mock API call - replace with actual API
        const mockForm: Form = {
          id: formId,
          title: 'Customer Feedback Form',
          description: 'Gather feedback from customers',
          questions: [
            {
              id: uuidv4(),
              type: 'text',
              title: 'What is your name?',
              required: true
            }
          ],
          projectIds: ['proj1', 'proj2'],
          settings: {
            collectEmail: true,
            limitOneResponse: false,
            allowEdit: true,
            showProgressBar: true,
            confirmationMessage: 'Thank you for your feedback!',
            requiresLogin: false
          },
          createdAt: '2024-01-15',
          updatedAt: '2024-01-15',
          createdBy: 'user1',
          createdByName: 'John Doe',
          status: 'draft',
          responseCount: 0
        };
        setFormData({
          title: mockForm.title,
          description: mockForm.description,
          questions: mockForm.questions,
          settings: mockForm.settings,
          projectIds: mockForm.projectIds
        });
      };
      fetchForm();
    }
  }, [isEditing, formId]);

  const addQuestion = (type: QuestionType) => {
    const newQuestion: FormQuestion = {
      id: uuidv4(),
      type,
      title: 'Untitled Question',
      required: false,
      options: type === 'multipleChoice' || type === 'checkboxes' || type === 'dropdown' ? ['Option 1'] : undefined,
      scale: type === 'linearScale' ? { min: 1, max: 5 } : undefined
    };
    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
    setSelectedQuestionIndex(formData.questions.length);
  };

  const updateQuestion = (index: number, updates: Partial<FormQuestion>) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => i === index ? { ...q, ...updates } : q)
    }));
  };

  const deleteQuestion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
    setSelectedQuestionIndex(null);
  };

  const duplicateQuestion = (index: number) => {
    const question = formData.questions[index];
    const duplicatedQuestion: FormQuestion = {
      ...question,
      id: uuidv4(),
      title: `${question.title} (Copy)`
    };
    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions.slice(0, index + 1), duplicatedQuestion, ...prev.questions.slice(index + 1)]
    }));
  };

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === formData.questions.length - 1)) {
      return;
    }
    const newQuestions = [...formData.questions];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    [newQuestions[index], newQuestions[newIndex]] = [newQuestions[newIndex], newQuestions[index]];
    setFormData(prev => ({ ...prev, questions: newQuestions }));
    setSelectedQuestionIndex(newIndex);
  };

  const toggleProject = (projectId: string) => {
    setFormData(prev => ({
      ...prev,
      projectIds: prev.projectIds.includes(projectId)
        ? prev.projectIds.filter(id => id !== projectId)
        : [...prev.projectIds, projectId]
    }));
  };

  const handleSave = () => {
    if (!formData.title.trim()) {
      toast.error('Please enter a form title');
      return;
    }
    
    // Here you would save to API
    console.log('Saving form:', formData);
    toast.success(isEditing ? 'Form updated successfully!' : 'Form created successfully!');
    navigate('/forms'); // Navigate to Form Builder home page
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="sticky top-0 z-10" style={{ backgroundColor: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: colors.background }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/forms')}
                className="p-2 rounded-lg transition-all"
                style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
              >
                <ArrowLeft size={18} />
              </motion.button>
              
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                >
                  <Layout size={20} color={colors.primary} />
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                    {isEditing ? 'Edit Form' : 'Create New Form'}
                  </h1>
                  <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                    Build your form by adding questions
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Project Tagging Button */}
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowProjectSelector(!showProjectSelector)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"
                  style={{ 
                    backgroundColor: showProjectSelector ? `${colors.primary}10` : colors.background,
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary
                  }}
                >
                  <Tag size={16} />
                  <span>Tag Projects</span>
                  {formData.projectIds.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs" style={{ backgroundColor: colors.primary, color: 'white' }}>
                      {formData.projectIds.length}
                    </span>
                  )}
                </motion.button>

                {/* Project Selector Dropdown */}
                {showProjectSelector && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-64 rounded-xl shadow-lg z-20"
                    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                  >
                    <div className="p-3 border-b" style={{ borderColor: colors.divider }}>
                      <p className="text-xs font-medium" style={{ color: colors.textPrimary }}>Select Projects</p>
                    </div>
                    <div className="p-2 max-h-60 overflow-y-auto">
                      {projects.map(project => (
                        <button
                          key={project.id}
                          onClick={() => toggleProject(project.id)}
                          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-opacity-50"
                          style={{ backgroundColor: formData.projectIds.includes(project.id) ? `${colors.primary}10` : 'transparent' }}
                        >
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: project.color || colors.primary }} />
                          <span className="text-sm flex-1 text-left" style={{ color: colors.textPrimary }}>{project.name}</span>
                          {formData.projectIds.includes(project.id) && (
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: colors.primary }} />
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/forms')}
                className="px-6 py-2.5 rounded-xl text-sm font-medium"
                style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textSecondary }}
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                className="px-6 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"
                style={{ background: colors.gradientPrimary, color: 'white', boxShadow: `0 4px 12px ${colors.primary}30` }}
              >
                <Save size={16} />
                {isEditing ? 'Save Changes' : 'Create Form'}
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Rest of the form builder UI (same as before) */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-6">
          {/* Question Types Sidebar */}
          <div className="w-64 shrink-0">
            <div 
              className="rounded-xl p-4 sticky top-24"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <h4 className="text-sm font-medium mb-3" style={{ color: colors.textPrimary }}>Add Questions</h4>
              <div className="space-y-1">
                {QUESTION_TYPES.map((type) => (
                  <motion.button
                    key={type.type}
                    whileHover={{ scale: 1.02, backgroundColor: colors.background }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => addQuestion(type.type)}
                    className="w-full p-3 rounded-xl flex items-center gap-3 text-left transition-all"
                    style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
                  >
                    <div className="p-1.5 rounded-lg" style={{ backgroundColor: colors.gradientSubtle }}>
                      {type.icon}
                    </div>
                    <div>
                      <p className="text-xs font-medium" style={{ color: colors.textPrimary }}>{type.label}</p>
                      <p className="text-[10px]" style={{ color: colors.textTertiary }}>{type.description}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          {/* Form Builder Area */}
          <div className="flex-1">
            <div 
              className="rounded-xl overflow-hidden"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              {/* Form Header */}
              <div className="p-6 border-b" style={{ borderColor: colors.divider }}>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full text-2xl font-bold bg-transparent border-none outline-none mb-2"
                  style={{ color: colors.textPrimary }}
                  placeholder="Form Title"
                />
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full text-sm bg-transparent border-none outline-none resize-none"
                  style={{ color: colors.textSecondary }}
                  placeholder="Form Description"
                  rows={2}
                />
                
                {/* Show tagged projects */}
                {formData.projectIds.length > 0 && (
                  <div className="flex items-center gap-2 mt-3">
                    <Folder size={14} color={colors.textTertiary} />
                    <div className="flex items-center gap-2">
                      {formData.projectIds.map(id => {
                        const project = projects.find(p => p.id === id);
                        return project ? (
                          <span
                            key={id}
                            className="px-2 py-1 rounded-md text-xs"
                            style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}
                          >
                            {project.name}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Questions List - same as before */}
              <div className="p-6">
                {formData.questions.length === 0 ? (
                  <div className="py-16 text-center">
                    <div 
                      className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4"
                      style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                    >
                      <Plus size={32} color={colors.textTertiary} />
                    </div>
                    <h4 className="text-base font-medium mb-2" style={{ color: colors.textPrimary }}>
                      No Questions Yet
                    </h4>
                    <p className="text-sm" style={{ color: colors.textSecondary }}>
                      Click on a question type from the left to get started
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.questions.map((question, index) => (
                      <motion.div
                        key={question.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-xl p-4"
                        style={{ 
                          backgroundColor: selectedQuestionIndex === index ? `${colors.primary}08` : colors.cardBg,
                          border: `2px solid ${selectedQuestionIndex === index ? colors.primary : colors.border}`,
                        }}
                      >
                        {/* Question editing UI - same as before */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <input
                              type="text"
                              value={question.title}
                              onChange={(e) => updateQuestion(index, { title: e.target.value })}
                              className="w-full text-sm font-medium bg-transparent border-none outline-none"
                              style={{ color: colors.textPrimary }}
                              placeholder="Question title"
                              onClick={() => setSelectedQuestionIndex(index)}
                            />
                            {question.description && (
                              <input
                                type="text"
                                value={question.description}
                                onChange={(e) => updateQuestion(index, { description: e.target.value })}
                                className="w-full text-xs bg-transparent border-none outline-none mt-1"
                                style={{ color: colors.textTertiary }}
                                placeholder="Description (optional)"
                              />
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => moveQuestion(index, 'up')}
                              disabled={index === 0}
                              className="p-1.5 rounded-lg disabled:opacity-30"
                              style={{ color: colors.textSecondary }}
                            >
                              <ChevronRight size={14} className="rotate-[-90deg]" />
                            </button>
                            <button
                              onClick={() => moveQuestion(index, 'down')}
                              disabled={index === formData.questions.length - 1}
                              className="p-1.5 rounded-lg disabled:opacity-30"
                              style={{ color: colors.textSecondary }}
                            >
                              <ChevronRight size={14} className="rotate-90" />
                            </button>
                            <button
                              onClick={() => duplicateQuestion(index)}
                              className="p-1.5 rounded-lg"
                              style={{ color: colors.textSecondary }}
                            >
                              <Copy size={14} />
                            </button>
                            <button
                              onClick={() => deleteQuestion(index)}
                              className="p-1.5 rounded-lg"
                              style={{ color: colors.danger }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Question Type Specific UI - same as before */}
                        <div className="mt-3 pl-4" style={{ borderLeft: `2px solid ${colors.divider}` }}>
                          {question.type === 'multipleChoice' && (
                            <div className="space-y-2">
                              {question.options?.map((option, optIndex) => (
                                <div key={optIndex} className="flex items-center gap-2">
                                  <Radio size={14} color={colors.textTertiary} />
                                  <input
                                    type="text"
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [...(question.options || [])];
                                      newOptions[optIndex] = e.target.value;
                                      updateQuestion(index, { options: newOptions });
                                    }}
                                    className="flex-1 text-sm bg-transparent border-b outline-none py-1"
                                    style={{ borderColor: colors.border, color: colors.textPrimary }}
                                  />
                                  <button
                                    onClick={() => {
                                      const newOptions = question.options?.filter((_, i) => i !== optIndex);
                                      updateQuestion(index, { options: newOptions });
                                    }}
                                    className="p-1"
                                  >
                                    <X size={12} color={colors.textTertiary} />
                                  </button>
                                </div>
                              ))}
                              <button
                                onClick={() => {
                                  const newOptions = [...(question.options || []), `Option ${(question.options?.length || 0) + 1}`];
                                  updateQuestion(index, { options: newOptions });
                                }}
                                className="text-xs flex items-center gap-1 mt-2"
                                style={{ color: colors.primary }}
                              >
                                <Plus size={12} />
                                Add Option
                              </button>
                            </div>
                          )}

                          {question.type === 'checkboxes' && (
                            <div className="space-y-2">
                              {question.options?.map((option, optIndex) => (
                                <div key={optIndex} className="flex items-center gap-2">
                                  <Square size={14} color={colors.textTertiary} />
                                  <input
                                    type="text"
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [...(question.options || [])];
                                      newOptions[optIndex] = e.target.value;
                                      updateQuestion(index, { options: newOptions });
                                    }}
                                    className="flex-1 text-sm bg-transparent border-b outline-none py-1"
                                    style={{ borderColor: colors.border, color: colors.textPrimary }}
                                  />
                                  <button
                                    onClick={() => {
                                      const newOptions = question.options?.filter((_, i) => i !== optIndex);
                                      updateQuestion(index, { options: newOptions });
                                    }}
                                    className="p-1"
                                  >
                                    <X size={12} color={colors.textTertiary} />
                                  </button>
                                </div>
                              ))}
                              <button
                                onClick={() => {
                                  const newOptions = [...(question.options || []), `Option ${(question.options?.length || 0) + 1}`];
                                  updateQuestion(index, { options: newOptions });
                                }}
                                className="text-xs flex items-center gap-1 mt-2"
                                style={{ color: colors.primary }}
                              >
                                <Plus size={12} />
                                Add Option
                              </button>
                            </div>
                          )}

                          {question.type === 'dropdown' && (
                            <div className="space-y-2">
                              {question.options?.map((option, optIndex) => (
                                <div key={optIndex} className="flex items-center gap-2">
                                  <ListChecks size={14} color={colors.textTertiary} />
                                  <input
                                    type="text"
                                    value={option}
                                    onChange={(e) => {
                                      const newOptions = [...(question.options || [])];
                                      newOptions[optIndex] = e.target.value;
                                      updateQuestion(index, { options: newOptions });
                                    }}
                                    className="flex-1 text-sm bg-transparent border-b outline-none py-1"
                                    style={{ borderColor: colors.border, color: colors.textPrimary }}
                                  />
                                  <button
                                    onClick={() => {
                                      const newOptions = question.options?.filter((_, i) => i !== optIndex);
                                      updateQuestion(index, { options: newOptions });
                                    }}
                                    className="p-1"
                                  >
                                    <X size={12} color={colors.textTertiary} />
                                  </button>
                                </div>
                              ))}
                              <button
                                onClick={() => {
                                  const newOptions = [...(question.options || []), `Option ${(question.options?.length || 0) + 1}`];
                                  updateQuestion(index, { options: newOptions });
                                }}
                                className="text-xs flex items-center gap-1 mt-2"
                                style={{ color: colors.primary }}
                              >
                                <Plus size={12} />
                                Add Option
                              </button>
                            </div>
                          )}

                          {question.type === 'linearScale' && (
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <span className="text-xs" style={{ color: colors.textSecondary }}>From:</span>
                                <input
                                  type="number"
                                  value={question.scale?.min || 1}
                                  onChange={(e) => updateQuestion(index, { 
                                    scale: { ...question.scale!, min: parseInt(e.target.value) || 1 }
                                  })}
                                  className="w-16 px-2 py-1 text-sm rounded-lg"
                                  style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                                  min={0}
                                  max={question.scale?.max ? question.scale.max - 1 : 4}
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs" style={{ color: colors.textSecondary }}>To:</span>
                                <input
                                  type="number"
                                  value={question.scale?.max || 5}
                                  onChange={(e) => updateQuestion(index, { 
                                    scale: { ...question.scale!, max: parseInt(e.target.value) || 5 }
                                  })}
                                  className="w-16 px-2 py-1 text-sm rounded-lg"
                                  style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                                  min={question.scale?.min ? question.scale.min + 1 : 2}
                                />
                              </div>
                            </div>
                          )}

                          {question.type === 'file' && (
                            <div>
                              <select
                                multiple
                                className="w-full text-sm rounded-lg p-2"
                                style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                                value={question.fileTypes || []}
                                onChange={(e) => {
                                  const selected = Array.from(e.target.selectedOptions, option => option.value);
                                  updateQuestion(index, { fileTypes: selected });
                                }}
                              >
                                <option value="pdf">PDF</option>
                                <option value="doc">DOC/DOCX</option>
                                <option value="xls">XLS/XLSX</option>
                                <option value="jpg">JPG/PNG</option>
                              </select>
                              <p className="text-[10px] mt-1" style={{ color: colors.textTertiary }}>
                                Hold Ctrl/Cmd to select multiple
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-end gap-4 mt-3 pt-2" style={{ borderTop: `1px solid ${colors.divider}` }}>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={question.required}
                              onChange={(e) => updateQuestion(index, { required: e.target.checked })}
                              className="rounded"
                              style={{ accentColor: colors.primary }}
                            />
                            <span className="text-xs" style={{ color: colors.textSecondary }}>Required</span>
                          </label>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form Settings */}
              <div className="p-4 border-t" style={{ borderColor: colors.divider }}>
                <div className="flex items-center gap-2 mb-4">
                  <Settings size={16} color={colors.textSecondary} />
                  <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>Form Settings</span>
                </div>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.settings.collectEmail}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, collectEmail: e.target.checked }
                      }))}
                      className="rounded"
                      style={{ accentColor: colors.primary }}
                    />
                    <span className="text-sm" style={{ color: colors.textSecondary }}>Collect email</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.settings.limitOneResponse}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, limitOneResponse: e.target.checked }
                      }))}
                      className="rounded"
                      style={{ accentColor: colors.primary }}
                    />
                    <span className="text-sm" style={{ color: colors.textSecondary }}>Limit to one response</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.settings.requiresLogin}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        settings: { ...prev.settings, requiresLogin: e.target.checked }
                      }))}
                      className="rounded"
                      style={{ accentColor: colors.primary }}
                    />
                    <span className="text-sm" style={{ color: colors.textSecondary }}>Require login</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormEditor;