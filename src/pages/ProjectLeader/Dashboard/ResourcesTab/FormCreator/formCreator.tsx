// @/pages/ProjectLeader/Dashboard/ResourcesTab/FormsTab/index.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';
import { 
  Layout, Plus, X, Copy, Trash2, Save, Eye, EyeOff, 
  Share2, Globe, Link, Settings, ChevronRight, BarChart,
  Type, FileText, Radio, CheckSquare, Square, ListChecks,
  TrendingUp, Calendar, Clock, Upload, Mail, Phone,
  Users, User, Search, Grid, List,
  UserCheck,
  Loader2} from 'lucide-react';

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
  projectId: string;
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

const QUESTION_TYPES: { type: QuestionType; label: string; icon: React.ReactNode; description: string }[] = [
  { type: 'text', label: 'Short Text', icon: <Type size={18} />, description: 'Single line text' },
  { type: 'paragraph', label: 'Paragraph', icon: <FileText size={18} />, description: 'Multi-line text' },
  { type: 'multipleChoice', label: 'Multiple Choice', icon: <Radio size={18} />, description: 'Single selection from options' },
  { type: 'checkboxes', label: 'Checkboxes', icon: <CheckSquare size={18} />, description: 'Multiple selection' },
  { type: 'dropdown', label: 'Dropdown', icon: <ListChecks size={18} />, description: 'Dropdown selection' },
  { type: 'linearScale', label: 'Linear Scale', icon: <TrendingUp size={18} />, description: 'Scale from 1 to N' },
  { type: 'date', label: 'Date', icon: <Calendar size={18} />, description: 'Date picker' },
  { type: 'time', label: 'Time', icon: <Clock size={18} />, description: 'Time picker' },
  { type: 'email', label: 'Email', icon: <Mail size={18} />, description: 'Email address' },
  { type: 'phone', label: 'Phone', icon: <Phone size={18} />, description: 'Phone number' },
  { type: 'number', label: 'Number', icon: <Type size={18} />, description: 'Numeric input' },
  { type: 'file', label: 'File Upload', icon: <Upload size={18} />, description: 'File attachment' },
];

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

// ----------------------------------------------------------------------------
// FormBuilderModal Component
// ----------------------------------------------------------------------------
interface FormBuilderModalProps {
  showFormBuilderModal: boolean;
  setShowFormBuilderModal: (show: boolean) => void;
  onSaveForm: (form: Omit<Form, 'id' | 'createdAt' | 'updatedAt' | 'responseCount' | 'shareableLink'>) => void;
  initialForm?: Form;
  projectId: string;
  currentUserId: string;
  currentUserName: string;
}

const FormBuilderModal: React.FC<FormBuilderModalProps> = ({
  showFormBuilderModal,
  setShowFormBuilderModal,
  onSaveForm,
  initialForm,
  projectId,
  currentUserId,
  currentUserName
}) => {
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    questions: FormQuestion[];
    settings: Form['settings'];
  }>({
    title: initialForm?.title || 'Untitled Form',
    description: initialForm?.description || '',
    questions: initialForm?.questions || [],
    settings: initialForm?.settings || {
      collectEmail: false,
      limitOneResponse: false,
      allowEdit: false,
      showProgressBar: true,
      confirmationMessage: 'Thank you for your response!',
      requiresLogin: false
    }
  });
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number | null>(null);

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

  const handleSave = () => {
    if (!formData.title.trim()) {
      toast.error('Please enter a form title');
      return;
    }
    
    onSaveForm({
      ...formData,
      projectId,
      createdBy: currentUserId,
      createdByName: currentUserName,
      status: initialForm?.status || 'draft'
    });
  };

  if (!showFormBuilderModal) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        onClick={() => setShowFormBuilderModal(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] overflow-hidden"
          style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}`, boxShadow: `0 25px 60px ${colors.shadowStrong}` }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center p-6 border-b" style={{ borderColor: colors.divider }}>
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
              >
                <Layout size={20} color={colors.primary} />
              </div>
              <div>
                <h3 className="text-lg font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                  {initialForm ? 'Edit Form' : 'Create New Form'}
                </h3>
                <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                  Build your form by adding questions
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: colors.background }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFormBuilderModal(false)}
              className="p-2 rounded-lg transition-all"
              style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
            >
              <X size={18} />
            </motion.button>
          </div>

          <div className="flex h-[calc(90vh-80px)]">
            {/* Question Types Sidebar */}
            <div className="w-64 border-r p-4 overflow-y-auto" style={{ borderColor: colors.divider }}>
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

            {/* Form Builder Area */}
            <div className="flex-1 flex flex-col">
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
              </div>

              {/* Questions List */}
              <div className="flex-1 overflow-y-auto p-6">
                {formData.questions.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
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

                        {/* Question Type Specific UI */}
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

                          {['text', 'paragraph', 'email', 'phone', 'number'].includes(question.type) && (
                            <div className="flex items-center gap-4">
                              {question.type === 'number' && (
                                <>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs" style={{ color: colors.textSecondary }}>Min:</span>
                                    <input
                                      type="number"
                                      value={question.validation?.min || ''}
                                      onChange={(e) => updateQuestion(index, { 
                                        validation: { ...question.validation, min: parseInt(e.target.value) || undefined }
                                      })}
                                      className="w-16 px-2 py-1 text-sm rounded-lg"
                                      style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                                    />
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs" style={{ color: colors.textSecondary }}>Max:</span>
                                    <input
                                      type="number"
                                      value={question.validation?.max || ''}
                                      onChange={(e) => updateQuestion(index, { 
                                        validation: { ...question.validation, max: parseInt(e.target.value) || undefined }
                                      })}
                                      className="w-16 px-2 py-1 text-sm rounded-lg"
                                      style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                                    />
                                  </div>
                                </>
                              )}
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
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings size={16} color={colors.textSecondary} />
                    <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>Form Settings</span>
                  </div>
                  <div className="flex items-center gap-4">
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
                      <span className="text-xs" style={{ color: colors.textSecondary }}>Collect email</span>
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
                      <span className="text-xs" style={{ color: colors.textSecondary }}>Limit to one response</span>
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
                      <span className="text-xs" style={{ color: colors.textSecondary }}>Require login</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-4 border-t flex justify-end gap-3" style={{ borderColor: colors.divider }}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowFormBuilderModal(false)}
                  className="px-6 py-2.5 rounded-xl text-sm font-medium"
                  style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textSecondary }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  className="px-6 py-2.5 rounded-xl text-sm font-medium"
                  style={{ background: colors.gradientPrimary, color: 'white', boxShadow: `0 4px 12px ${colors.primary}30` }}
                >
                  {initialForm ? 'Save Changes' : 'Create Form'}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ----------------------------------------------------------------------------
// FormList Component
// ----------------------------------------------------------------------------
interface FormListProps {
  forms: Form[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setShowFormBuilderModal: (show: boolean) => void;
  setSelectedFormForSharing: (form: Form | null) => void;
  setSelectedFormForViewing: (form: Form | null) => void;
  setSelectedFormForResponses: (form: Form | null) => void;
  setEditingForm: (form: Form | null) => void;
  handleDeleteForm: (id: string) => void;
  handleDuplicateForm: (form: Form) => void;
  handlePublishForm: (form: Form) => void;
  handleCloseForm: (form: Form) => void;
}

const FormList: React.FC<FormListProps> = ({
  forms,
  isLoading,
  searchQuery,
  setSearchQuery,
  setShowFormBuilderModal,
  setSelectedFormForSharing,
  setSelectedFormForViewing,
  setSelectedFormForResponses,
  setEditingForm,
  handleDeleteForm,
  handleDuplicateForm,
  handlePublishForm,
  handleCloseForm
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [showSearch, setShowSearch] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'responses'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredForms = forms.filter(form =>
    form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    form.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedForms = [...filteredForms].sort((a, b) => {
    if (sortBy === 'name') {
      return sortOrder === 'asc' 
        ? a.title.localeCompare(b.title)
        : b.title.localeCompare(a.title);
    }
    if (sortBy === 'responses') {
      return sortOrder === 'asc' 
        ? (a.responseCount || 0) - (b.responseCount || 0)
        : (b.responseCount || 0) - (a.responseCount || 0);
    }
    return sortOrder === 'asc'
      ? new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
      : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const toggleSort = (field: 'name' | 'date' | 'responses') => {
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
        <p className="text-sm" style={{ color: colors.textSecondary }}>Loading forms...</p>
      </div>
    );
  }

  if (forms.length === 0) {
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
          <Layout size={32} color={colors.textTertiary} />
        </div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>
          No Forms Created
        </h3>
        <p className="text-sm mb-8" style={{ color: colors.textSecondary }}>
          Create your first interactive form to collect responses.
        </p>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowFormBuilderModal(true)}
          className="px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto"
          style={{ background: colors.gradientSecondary, color: 'white', boxShadow: `0 4px 12px ${colors.accentWarm}30` }}
        >
          <Layout size={16} />
          Create New Form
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
              <Layout size={20} color={colors.primary} />
            </div>
            <div>
              <h3 className="text-lg font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                Forms
              </h3>
              <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                Create and manage interactive forms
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

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFormBuilderModal(true)}
              className="px-3 py-2 rounded-lg text-sm font-medium"
              style={{ background: colors.gradientPrimary, color: 'white', boxShadow: `0 4px 12px ${colors.primary}30` }}
            >
              <Plus size={16} className="inline mr-1" />
              New Form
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
                  placeholder="Search forms by title or description..."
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
                    Form Title
                    {sortBy === 'name' && (
                      <ChevronRight size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-90' : '-rotate-90'}`} />
                    )}
                  </button>
                </th>
                <th className="text-left py-4 px-4">
                  <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>Questions</span>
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
                  <button onClick={() => toggleSort('date')} className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                    Last Updated
                    {sortBy === 'date' && (
                      <ChevronRight size={14} className={`transition-transform ${sortOrder === 'asc' ? 'rotate-90' : '-rotate-90'}`} />
                    )}
                  </button>
                </th>
                <th className="text-left py-4 px-4">
                  <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>Status</span>
                </th>
                <th className="text-left py-4 px-4">
                  <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textSecondary }}>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedForms.map((form, index) => (
                <motion.tr
                  key={form.id}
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
                    <span className="text-sm" style={{ color: colors.textSecondary }}>{form.questions.length}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm font-medium" style={{ color: form.responseCount > 0 ? colors.success : colors.textSecondary }}>
                      {form.responseCount || 0}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm" style={{ color: colors.textSecondary }}>{form.updatedAt}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span 
                      className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                        form.status === 'published' ? 'bg-green-100 text-green-800' :
                        form.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setEditingForm(form)}
                        className="p-2 rounded-lg transition-all"
                        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                        title="Edit form"
                      >
                        <Save size={14} color={colors.primary} />
                      </motion.button>
                      {form.status === 'published' && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setSelectedFormForViewing(form)}
                          className="p-2 rounded-lg transition-all"
                          style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                          title="View form"
                        >
                          <Eye size={14} color={colors.info} />
                        </motion.button>
                      )}
                      {form.responseCount > 0 && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setSelectedFormForResponses(form)}
                          className="p-2 rounded-lg transition-all"
                          style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                          title="View responses"
                        >
                          <BarChart size={14} color={colors.success} />
                        </motion.button>
                      )}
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
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setSelectedFormForSharing(form)}
                        className="p-2 rounded-lg transition-all"
                        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                        title="Share form"
                      >
                        <Share2 size={14} color={colors.info} />
                      </motion.button>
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
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedForms.map((form, index) => (
              <motion.div
                key={form.id}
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
                    <Layout size={18} color={form.status === 'published' ? colors.success : colors.textSecondary} />
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setEditingForm(form)} className="p-1.5 rounded-lg" style={{ color: colors.primary }}>
                      <Save size={14} />
                    </button>
                    {form.status === 'published' && (
                      <button onClick={() => setSelectedFormForViewing(form)} className="p-1.5 rounded-lg" style={{ color: colors.info }}>
                        <Eye size={14} />
                      </button>
                    )}
                    {form.responseCount > 0 && (
                      <button onClick={() => setSelectedFormForResponses(form)} className="p-1.5 rounded-lg" style={{ color: colors.success }}>
                        <BarChart size={14} />
                      </button>
                    )}
                    <button onClick={() => handleDuplicateForm(form)} className="p-1.5 rounded-lg" style={{ color: colors.textSecondary }}>
                      <Copy size={14} />
                    </button>
                    <button onClick={() => setSelectedFormForSharing(form)} className="p-1.5 rounded-lg" style={{ color: colors.info }}>
                      <Share2 size={14} />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mb-1">
                  <span 
                    className={`px-2 py-0.5 rounded-md text-xs ${
                      form.status === 'published' ? 'bg-green-100 text-green-800' :
                      form.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {form.status}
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
                
                <div className="flex items-center justify-between text-xs mt-3 pt-2" style={{ borderTop: `1px solid ${colors.divider}`, color: colors.textTertiary }}>
                  <span>{form.responseCount || 0} responses</span>
                  <span>{form.updatedAt}</span>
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
// ShareFormModal Component
// ----------------------------------------------------------------------------
interface ShareFormModalProps {
  form: Form;
  teamMembers: TeamMember[];
  onClose: () => void;
  onShareUpdate: (formId: string, memberIds: string[]) => void;
}

const ShareFormModal: React.FC<ShareFormModalProps> = ({
  form,
  teamMembers,
  onClose,
  onShareUpdate
}) => {
  const [selectedMembers, setSelectedMembers] = useState<string[]>(form.sharedWith || []);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'members' | 'link'>('members');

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
      onShareUpdate(form.id, selectedMembers);
      toast.success('Form sharing updated successfully!');
      onClose();
    } catch (error) {
      console.error('Failed to update sharing:', error);
      toast.error('Failed to update sharing');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyLink = () => {
    if (form.shareableLink) {
      navigator.clipboard.writeText(form.shareableLink);
      toast.success('Link copied to clipboard!');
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
                  Share Form
                </h3>
                <p className="text-xs mt-1 max-w-md truncate" style={{ color: colors.textSecondary }}>
                  {form.title}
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
            <div className="flex items-center gap-2 mb-6">
              <button
                onClick={() => setActiveTab('members')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all`}
                style={{
                  backgroundColor: activeTab === 'members' ? colors.primary : colors.background,
                  color: activeTab === 'members' ? 'white' : colors.textSecondary
                }}
              >
                Share with Team
              </button>
              <button
                onClick={() => setActiveTab('link')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all`}
                style={{
                  backgroundColor: activeTab === 'link' ? colors.primary : colors.background,
                  color: activeTab === 'link' ? 'white' : colors.textSecondary
                }}
              >
                Shareable Link
              </button>
            </div>

            {activeTab === 'members' ? (
              <>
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
              </>
            ) : (
              <div className="py-8">
                <div className="text-center mb-6">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                  >
                    <Link size={24} color={colors.primary} />
                  </div>
                  <h4 className="text-base font-medium mb-2" style={{ color: colors.textPrimary }}>
                    Shareable Link
                  </h4>
                  <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
                    Anyone with this link can access the form
                  </p>
                </div>

                <div className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}>
                  <input
                    type="text"
                    value={form.shareableLink || 'https://forms.example.com/form/123'}
                    readOnly
                    className="flex-1 bg-transparent border-none outline-none text-sm p-2"
                    style={{ color: colors.textPrimary }}
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCopyLink}
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                  >
                    <Copy size={16} color={colors.primary} />
                  </motion.button>
                </div>

                <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: `${colors.info}10`, border: `1px solid ${colors.info}20` }}>
                  <p className="text-xs" style={{ color: colors.info }}>
                    <Globe size={12} className="inline mr-1" />
                    This link is publicly accessible. Anyone with the link can submit responses.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'members' && (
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
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ============================================================================
// MAIN FORMS TAB COMPONENT
// ============================================================================

const FormsTab: React.FC<FormsTabProps> = ({ projectId }) => {
  const [forms, setForms] = useState<Form[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFormBuilderModal, setShowFormBuilderModal] = useState(false);
  const [selectedFormForSharing, setSelectedFormForSharing] = useState<Form | null>(null);
  const [selectedFormForViewing, setSelectedFormForViewing] = useState<Form | null>(null);
  const [selectedFormForResponses, setSelectedFormForResponses] = useState<Form | null>(null);
  const [editingForm, setEditingForm] = useState<Form | null>(null);

  // These would typically come from auth context
  const currentUserId = 'current-user';
  const currentUserName = 'Current User';

  // Fetch forms
  const fetchForms = useCallback(async () => {
    try {
      setIsLoading(true);
      // API to be implemented: Get all forms for project
      const mockForms: Form[] = [
        {
          id: uuidv4(),
          title: 'Project Feedback Form',
          description: 'Help us improve our project delivery',
          questions: [
            {
              id: uuidv4(),
              type: 'text',
              title: 'What is your name?',
              required: true
            },
            {
              id: uuidv4(),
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
          projectId,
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
        }
      ];
      setForms(mockForms);
    } catch (error) {
      console.error('Failed to fetch forms:', error);
      toast.error('Failed to load forms');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // Fetch team members
  const fetchTeamMembers = useCallback(async () => {
    try {
      // API to be implemented: Get team members
      const mockMembers: TeamMember[] = [
        {
          id: uuidv4(),
          name: 'John Doe',
          email: 'john@example.com',
          role: 'Project Manager',
        },
        {
          id: uuidv4(),
          name: 'Jane Smith',
          email: 'jane@example.com',
          role: 'Developer',
        }
      ];
      setTeamMembers(mockMembers);
    } catch (error) {
      console.error('Failed to fetch team members:', error);
      toast.error('Failed to load team members');
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchForms();
    fetchTeamMembers();
  }, [fetchForms, fetchTeamMembers]);

  // Handle form save
  const handleSaveForm = async (formData: Omit<Form, 'id' | 'createdAt' | 'updatedAt' | 'responseCount' | 'shareableLink'>) => {
    const toastId = toast.loading(editingForm ? 'Updating form...' : 'Creating form...');
    
    try {
      // API to be implemented: Save form to backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newForm: Form = {
        ...formData,
        id: editingForm?.id || uuidv4(),
        createdAt: editingForm?.createdAt || new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        createdBy: formData.createdBy,
        createdByName: formData.createdByName,
        projectId,
        status: formData.status || 'draft',
        responseCount: 0
      };

      if (editingForm) {
        setForms(prev => prev.map(f => f.id === editingForm.id ? newForm : f));
        toast.success('Form updated successfully!', { id: toastId });
      } else {
        setForms(prev => [...prev, newForm]);
        toast.success('Form created successfully!', { id: toastId });
      }
      
      setShowFormBuilderModal(false);
      setEditingForm(null);
    } catch (error) {
      console.error('Failed to save form:', error);
      toast.error('Failed to save form', { id: toastId });
    }
  };

  // Handle form deletion
  const handleDeleteForm = async (id: string) => {
    if (!confirm('Are you sure you want to delete this form? All responses will be lost.')) return;

    const toastId = toast.loading('Deleting form...');
    
    try {
      // API to be implemented: Delete form
      setForms(prev => prev.filter(form => form.id !== id));
      toast.success('Form deleted successfully!', { id: toastId });
    } catch (error) {
      console.error('Failed to delete form:', error);
      toast.error('Failed to delete form', { id: toastId });
    }
  };

  // Handle form duplication
  const handleDuplicateForm = (form: Form) => {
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
    toast.success('Form duplicated successfully!');
  };

  // Handle form publish
  const handlePublishForm = async (form: Form) => {
    const toastId = toast.loading('Publishing form...');
    
    try {
      // API to be implemented: Publish form
      await new Promise(resolve => setTimeout(resolve, 1000));
      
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
      await new Promise(resolve => setTimeout(resolve, 1000));
      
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

  // Update form sharing
  const handleUpdateFormSharing = (formId: string, memberIds: string[]) => {
    setForms(prev =>
      prev.map(form => form.id === formId ? { ...form, sharedWith: memberIds } : form)
    );
  };

  return (
    <div className="space-y-6">
      <FormList
        forms={forms}
        isLoading={isLoading}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        setShowFormBuilderModal={setShowFormBuilderModal}
        setSelectedFormForSharing={setSelectedFormForSharing}
        setSelectedFormForViewing={setSelectedFormForViewing}
        setSelectedFormForResponses={setSelectedFormForResponses}
        setEditingForm={setEditingForm}
        handleDeleteForm={handleDeleteForm}
        handleDuplicateForm={handleDuplicateForm}
        handlePublishForm={handlePublishForm}
        handleCloseForm={handleCloseForm}
      />

      <FormBuilderModal
        showFormBuilderModal={showFormBuilderModal}
        setShowFormBuilderModal={setShowFormBuilderModal}
        onSaveForm={handleSaveForm}
        initialForm={editingForm || undefined}
        projectId={projectId}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
      />

      {selectedFormForSharing && (
        <ShareFormModal
          form={selectedFormForSharing}
          teamMembers={teamMembers}
          onClose={() => setSelectedFormForSharing(null)}
          onShareUpdate={handleUpdateFormSharing}
        />
      )}

      {/* Form Viewer Modal - To be implemented */}
      {selectedFormForViewing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full">
            <h3>Form Viewer - To be implemented</h3>
            <button onClick={() => setSelectedFormForViewing(null)}>Close</button>
          </div>
        </div>
      )}

      {/* Form Responses Modal - To be implemented */}
      {selectedFormForResponses && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-4xl w-full">
            <h3>Form Responses - To be implemented</h3>
            <button onClick={() => setSelectedFormForResponses(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormsTab;