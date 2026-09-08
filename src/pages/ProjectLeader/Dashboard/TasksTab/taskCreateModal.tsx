import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import ReactDOM from "react-dom";
import { X, AlertCircle, RefreshCw, UserPlus, UserMinus, Plus, Trash2, Clock, Target, FileText } from "lucide-react";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import { TaskModalData, CSF, ProjectMember, LoadingState, ErrorState } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import "@/index.css";
import { MaskedDateInput } from "@/components/MaskedDateInput";

const animatedComponents = makeAnimated();

interface TaskCreateModalProps {
  projectId: string;
  projectMembers: ProjectMember[];
  csfs: CSF[];
  taskTargets: any[];
  activeCharter?: any;
  loading: LoadingState;
  errors: ErrorState;
  setShowTaskModal: (show: boolean) => void;
  handleCreateTask: (taskData: TaskModalData, taskDuration: number) => Promise<void>;
  colors?: any;
  isHackathon?: boolean;
  eventId?: string;
  teamId?: string;
}

const TaskCreateModal: React.FC<TaskCreateModalProps> = ({
  projectId,
  projectMembers,
  csfs: _csfs,
  taskTargets = [],
  activeCharter: _activeCharter,
  loading,
  errors,
  setShowTaskModal,
  handleCreateTask,
  colors: passedColors,
  isHackathon = false,
  eventId: _eventId,
  teamId: _teamId,
}) => {
  const themeColors = {
    primary: "#2D6A4F",      // Forest Green
    primaryLight: "#3D8B63",
    primaryDark: "#1B4332",  // Deep Forest Green
    secondary: "#8B7E74",    // Signature Brown
    tertiary: "#B8A790",     // Signature Beige/Sand Border
    background: "#FAF9F6",   // Sand/Cream
    surface: "#FFFFFF",      // White
    cardBg: "#FAF9F6",       // Soft Warm Off-White
    textPrimary: "#1E2922",  // Dark Charcoal-Green
    textSecondary: "#4A5D53",// Medium Charcoal-Green
    textTertiary: "#8C8375", // Sand/Muted Grey
    textLight: "#C4BEB3",
    border: "#B8A790",       // Signature Beige Border
    divider: "#EAE3D8",      // Sand Divider
    shadow: "rgba(139, 126, 116, 0.05)",
    shadowStrong: "rgba(139, 126, 116, 0.12)",
    highlight: "#EAF2EE",    // Mint Green Tint
    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#3B82F6",
    accepted: "#FA9D5A",
    gradientPrimary: "linear-gradient(135deg, #1B4332, #2D6A4F)",
    gradientSecondary: "linear-gradient(135deg, #2D6A4F, #3D8B63)",
    warmBrown: "#8B7E74",
    deepGreen: "#2D6A4F",
  };
  const colors = { ...passedColors, ...themeColors };
  const selectStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: colors.surface,
      borderColor: state.isFocused ? colors.primary : colors.border,
      borderRadius: '12px',
      fontSize: '13.5px',
      minHeight: '40px',
      boxShadow: state.isFocused ? `0 0 0 2px ${colors.primary}25` : 'none',
      '&:hover': {
        borderColor: colors.primary,
      },
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: '12px',
      boxShadow: `0 12px 28px -4px ${colors.shadowStrong}`,
      border: `1px solid ${colors.border}`,
      backgroundColor: colors.surface,
      zIndex: 99,
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected 
        ? colors.primary 
        : state.isFocused 
          ? colors.highlight 
          : 'transparent',
      color: state.isSelected 
        ? colors.surface 
        : colors.textPrimary,
      cursor: 'pointer',
      fontSize: '13.5px',
      padding: '8px 12px',
      '&:active': {
        backgroundColor: colors.primary,
      },
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: colors.textPrimary,
    }),
    placeholder: (provided: any) => ({
      ...provided,
      color: colors.textTertiary,
    }),
    multiValue: (provided: any) => ({
      ...provided,
      backgroundColor: colors.highlight,
      borderRadius: '6px',
      border: `1px solid ${colors.border}50`,
    }),
    multiValueLabel: (provided: any) => ({
      ...provided,
      color: colors.primary,
      fontSize: '12px',
      fontWeight: 500,
    }),
    multiValueRemove: (provided: any) => ({
      ...provided,
      color: colors.primary,
      '&:hover': {
        backgroundColor: colors.primary,
        color: colors.surface,
        borderRadius: '0 6px 6px 0',
      },
    }),
  };
  const [newOutcome, setNewOutcome] = useState("");
  const [selectMenuIsOpen, setSelectMenuIsOpen] = useState(false);

  const draftKey = `task_create_draft_${projectId}`;

  const [newTask, setNewTask] = useState<TaskModalData>(() => {
    try {
      const saved = sessionStorage.getItem(`task_create_draft_${projectId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...parsed, projectId: projectId || "" };
      }
    } catch (e) {
      console.warn("Failed to load task draft:", e);
    }
    return {
      title: "",
      description: "",
      expectedOutcome: [],
      priority: "medium",
      assigneeIds: [],
      startDate: "",
      deadline: "",
      projectId: projectId || "",
      targetId: "",
      targetType: "",
    };
  });

  const [duration, setDuration] = useState<number>(0);
  const [selectedCsfId, setSelectedCsfId] = useState("");
  const [selectedKraId, setSelectedKraId] = useState("");
  const [selectedSubKraId, setSelectedSubKraId] = useState("");

  // Persist draft form state to sessionStorage
  useEffect(() => {
    try {
      if (
        newTask.title ||
        newTask.description ||
        newTask.startDate ||
        newTask.deadline ||
        newTask.assigneeIds.length > 0 ||
        (newTask.expectedOutcome && newTask.expectedOutcome.length > 0)
      ) {
        sessionStorage.setItem(draftKey, JSON.stringify(newTask));
      }
    } catch (e) {
      console.warn("Failed to save task draft:", e);
    }
  }, [newTask, draftKey]);

  // Synchronize target selections to states when targetId changes
  useEffect(() => {
    if (isHackathon || !newTask.targetId || !taskTargets.length) return;
    const target = taskTargets.find(t => t.id === newTask.targetId && t.type === newTask.targetType);
    if (target) {
      setSelectedCsfId(target.csfId || "");
      if (target.type === "SUB_KRA") {
        setSelectedKraId(target.parentId || "");
        setSelectedSubKraId(target.id);
      } else if (target.type === "KRA") {
        setSelectedKraId(target.id);
        setSelectedSubKraId("");
      }
    }
  }, [newTask.targetId, newTask.targetType, taskTargets, isHackathon]);

  useEffect(() => {
    if (newTask.startDate && newTask.deadline) {
      const start = new Date(newTask.startDate);
      const end = new Date(newTask.deadline);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setDuration(diffDays);
    } else {
      setDuration(0);
    }
  }, [newTask.startDate, newTask.deadline]);

  const handleClearAll = () => {
    try {
      sessionStorage.removeItem(draftKey);
    } catch (e) {
      console.warn("Failed to clear task draft:", e);
    }
    setNewTask({
      title: "",
      description: "",
      expectedOutcome: [],
      priority: "medium",
      assigneeIds: [],
      startDate: "",
      deadline: "",
      projectId: projectId || "",
      targetId: "",
      targetType: "",
    });
    setNewOutcome("");
    setSelectedCsfId("");
    setSelectedKraId("");
    setSelectedSubKraId("");
  };

  const handleSubmit = async () => {
    if (!isCreateDisabled()) {
      await handleCreateTask(newTask, duration);
      try {
        sessionStorage.removeItem(draftKey);
      } catch (e) {
        console.warn("Failed to remove task draft:", e);
      }
    }
  };

  
  // Ref for modal content to prevent closing when clicking inside
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Handle click outside modal
  const handleClickOutside = useCallback((event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target?.closest && target.closest('[data-datepicker-portal="true"]')) {
      return;
    }
    if (modalContentRef.current && !modalContentRef.current.contains(target as Node)) {
      if (!loading.creatingTask) {
        setShowTaskModal(false);
      }
    }
  }, [loading.creatingTask, setShowTaskModal]);

  // Handle escape key press
  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (!loading.creatingTask) {
        setShowTaskModal(false);
      }
    }
  }, [loading.creatingTask, setShowTaskModal]);

  // Add event listeners when modal is open
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);
    
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [handleClickOutside, handleEscapeKey]);

  // Filter out mentors and advisors from assignable team members
  const assignableMembers = projectMembers.filter((member) => {
    const role = (member.role || "").toLowerCase();
    const category = (member.category || "").toUpperCase();
    return !(
      category === "MENTORSHIP_AND_ADVISORY" ||
      role.includes("mentor") ||
      role.includes("advisor")
    );
  });

  // Convert project members to Select options
  const memberOptions = assignableMembers.map((member) => ({
    value: member.id,
    label: `${member.name} - ${member.role || "Team Member"}`,
    avatar: member.avatar || member.name.substring(0, 2).toUpperCase(),
  }));

  // Get selected members for display
  const selectedMembers = assignableMembers.filter(member => 
    newTask.assigneeIds.includes(member.id)
  );

  // Handle adding new expected outcome
  const handleAddOutcome = () => {
    if (newOutcome.trim()) {
      const updatedOutcomes = [...(newTask.expectedOutcome || []), newOutcome.trim()];
      setNewTask({ ...newTask, expectedOutcome: updatedOutcomes });
      setNewOutcome("");
    }
  };

  // Handle removing expected outcome
  const handleRemoveOutcome = (index: number) => {
    const updatedOutcomes = newTask.expectedOutcome?.filter((_, i) => i !== index) || [];
    setNewTask({ ...newTask, expectedOutcome: updatedOutcomes });
  };

  // Handle member selection with dropdown close after each selection
  const handleMemberChange = (selected: any) => {
    const selectedIds = selected ? selected.map((option: any) => option.value) : [];
    setNewTask({ ...newTask, assigneeIds: selectedIds });
    setSelectMenuIsOpen(false);
  };

  // Handle start date change with validation
  const handleStartDateChange = (date: string) => {
    setNewTask({ ...newTask, startDate: date });
    // If end date is before new start date, update end date
    if (newTask.deadline && date && new Date(date) > new Date(newTask.deadline)) {
      setNewTask({ ...newTask, startDate: date, deadline: "" });
    }
  };

  // Handle end date change with validation
  const handleEndDateChange = (date: string) => {
    setNewTask({ ...newTask, deadline: date });
    // If start date is after new end date, update start date
    if (newTask.startDate && date && new Date(newTask.startDate) > new Date(date)) {
      setNewTask({ ...newTask, startDate: "", deadline: date });
    }
  };

  // Check if dates are valid
  const areDatesValid = (): boolean => {
    if (newTask.startDate && newTask.deadline) {
      return new Date(newTask.startDate) <= new Date(newTask.deadline);
    }
    return true;
  };

  // Check if create button should be disabled
  const isCreateDisabled = (): boolean => {
    return (
      !newTask.title.trim() ||
      !newTask.assigneeIds ||
      newTask.assigneeIds.length === 0 ||
      !newTask.expectedOutcome ||
      newTask.expectedOutcome.length === 0 ||
      !newTask.startDate ||
      !newTask.deadline ||
      (!isHackathon && (!newTask.targetId || !newTask.targetType)) ||
      loading.creatingTask ||
      assignableMembers.length === 0 ||
      !areDatesValid()
    );
  };

  // Custom option component for better display
  const formatOptionLabel = ({ label, avatar }: any) => (
    <div className="flex items-center gap-3 py-1">
      <div 
        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
        style={{ 
          backgroundColor: `${colors.primary}15`,
          color: colors.primary
        }}
      >
        {avatar}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-medium truncate" style={{ color: colors.textPrimary }}>
          {label.split(' - ')[0]}
        </div>
        <div className="text-xs truncate" style={{ color: colors.textTertiary }}>
          {label.split(' - ')[1]}
        </div>
      </div>
    </div>
  );

  // Custom value container for selected items
  const MultiValueContainer = ({ data }: any) => {
    return (
      <div 
        className="inline-flex items-center rounded-full px-3 py-1.5 mr-2 mb-2"
        style={{ 
          backgroundColor: `${colors.primary}10`,
          border: `1px solid ${colors.primary}20`
        }}
      >
        <div className="flex items-center gap-2">
          <div 
            className="w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0"
            style={{ 
              backgroundColor: colors.primary,
              color: colors.surface
            }}
          >
            {data.avatar}
          </div>
          <span className="text-sm truncate max-w-[80px]" style={{ color: colors.primary }}>
            {data.label.split(' - ')[0]}
          </span>
          <button
            type="button"
            onClick={() => {
              const newassigneeIds = newTask.assigneeIds.filter(id => id !== data.value);
              setNewTask({ ...newTask, assigneeIds: newassigneeIds });
            }}
            className="ml-1 flex-shrink-0"
            style={{ color: colors.textTertiary }}
          >
            <X size={12} />
          </button>
        </div>
      </div>
    );
  };

  const modalContent = (
    <>
      {/* Backdrop - clicks on backdrop close modal */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998]"
        style={{ 
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(4px)'
        }}
      />
      
      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-[9999] p-4 pointer-events-none"
      >
        <div 
          ref={modalContentRef}
          className="rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col pointer-events-auto"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 24px 48px ${colors.shadowStrong}`
          }}
        >
          {/* Modal Header */}
          <div 
            className="px-6 py-5 border-b"
            style={{ 
              borderColor: colors.divider,
              backgroundColor: colors.cardBg
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="p-2 rounded-lg"
                  style={{ 
                    backgroundColor: `${colors.primary}10`,
                    color: colors.primary
                  }}
                >
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                    Create New Task
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={loading.creatingTask}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                  style={{
                    borderColor: colors.border,
                    color: colors.textSecondary,
                  }}
                  title="Clear all filled form details"
                >
                  <Trash2 size={13} />
                  <span>Clear All</span>
                </button>
                <button
                  onClick={() => !loading.creatingTask && setShowTaskModal(false)}
                  disabled={loading.creatingTask}
                  className="p-2 rounded-lg transition-colors hover:bg-black/5"
                  style={{ 
                    backgroundColor: loading.creatingTask ? colors.highlight : 'transparent',
                    color: colors.textSecondary
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Modal Body - Scrollable */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="space-y-5">
              {/* Loading/Error States */}
              {!isHackathon && (loading.csfs || loading.members) && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg" style={{ backgroundColor: `${colors.primary}08` }}>
                  <RefreshCw className="animate-spin" size={14} style={{ color: colors.primary }} />
                  <span className="text-sm" style={{ color: colors.textSecondary }}>
                    Loading project data...
                  </span>
                </div>
              )}

              {!isHackathon && (errors.csfs || errors.members) && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg" style={{ backgroundColor: `${colors.danger}10` }}>
                  <AlertCircle size={14} className="mt-0.5 flex-shrink-0" style={{ color: colors.danger }} />
                  <span className="text-sm" style={{ color: colors.danger }}>
                    {errors.csfs || errors.members}
                  </span>
                </div>
              )}

              {errors.createTask && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg" style={{ backgroundColor: `${colors.danger}10` }}>
                  <AlertCircle size={14} className="mt-0.5 flex-shrink-0" style={{ color: colors.danger }} />
                  <span className="text-sm" style={{ color: colors.danger }}>
                    {errors.createTask}
                  </span>
                </div>
              )}

              <div className="flex flex-col md:flex-row gap-6 items-start">
                {/* Left Column - Scope Details */}
                <div className="flex-1 w-full space-y-4">
                  {/* Task Title */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: colors.textSecondary }}>
                      Task Title *
                    </label>
                    <input
                      type="text"
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      placeholder="What needs to be done?"
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
                      style={{ 
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary
                      }}
                      disabled={loading.creatingTask}
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: colors.textSecondary }}>
                      Description
                    </label>
                    <textarea
                      value={newTask.description}
                      onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                      placeholder="Describe the task in detail..."
                      rows={3}
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs resize-none transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] min-h-[90px]"
                      style={{ 
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary
                      }}
                      disabled={loading.creatingTask}
                    />
                  </div>

                  {/* Expected Outcomes */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                        Expected Outcomes *
                      </label>
                      <span className="text-[10px] font-medium" style={{ color: colors.textTertiary }}>
                        {newTask.expectedOutcome?.length || 0} added
                      </span>
                    </div>

                    {/* Add new outcome input */}
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={newOutcome}
                        onChange={(e) => setNewOutcome(e.target.value)}
                        placeholder="Enter an expected outcome"
                        className="flex-1 px-3.5 py-2 text-xs rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
                        style={{ 
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                        disabled={loading.creatingTask}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddOutcome();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleAddOutcome}
                        disabled={!newOutcome.trim() || loading.creatingTask}
                        className="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 disabled:opacity-50 border border-[#2D6A4F]"
                        style={{ 
                          backgroundColor: !newOutcome.trim() ? 'transparent' : colors.primary,
                          color: !newOutcome.trim() ? colors.primary : colors.surface
                        }}
                      >
                        <Plus size={14} />
                        Add
                      </button>
                    </div>

                    {/* List of added outcomes */}
                    {newTask.expectedOutcome && newTask.expectedOutcome.length > 0 ? (
                      <div className="space-y-2">
                        {newTask.expectedOutcome.map((outcome, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-2.5 rounded-xl group transition-all duration-200"
                            style={{ 
                              backgroundColor: colors.cardBg,
                              border: `1px solid ${colors.border}`
                            }}
                          >
                            <div 
                              className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5"
                              style={{ 
                                backgroundColor: `${colors.primary}15`,
                                color: colors.primary
                              }}
                            >
                              {index + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <input
                                type="text"
                                value={outcome}
                                onChange={(e) => {
                                  const updatedOutcomes = [...(newTask.expectedOutcome || [])];
                                  updatedOutcomes[index] = e.target.value;
                                  setNewTask({ ...newTask, expectedOutcome: updatedOutcomes });
                                }}
                                className="w-full bg-transparent border-none focus:outline-none text-xs"
                                style={{ color: colors.textPrimary }}
                                disabled={loading.creatingTask}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveOutcome(index)}
                              disabled={loading.creatingTask}
                              className="p-1 rounded opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-opacity-30"
                              style={{ 
                                backgroundColor: `${colors.danger}10`,
                                color: colors.danger
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 rounded-xl" style={{ 
                        backgroundColor: colors.cardBg,
                        border: `1px dashed ${colors.border}`
                      }}>
                        <Target size={20} className="mx-auto mb-2 opacity-40" style={{ color: colors.textTertiary }} />
                        <p className="text-xs" style={{ color: colors.textSecondary }}>
                          No outcomes added yet
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column - Execution Settings Sidebar Card */}
                <div 
                  className="w-full md:w-[330px] p-5 rounded-xl border flex flex-col gap-4 shadow-sm"
                  style={{ 
                    backgroundColor: colors.background, 
                    borderColor: colors.border 
                  }}
                >
                  {/* Strategic Target - CSF Selection (Omitted in Hackathon mode) */}
                  {!isHackathon && (
                    <>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: colors.textSecondary }}>
                          Critical Success Factor *
                        </label>
                        <Select
                          styles={selectStyles}
                          options={(() => {
                            const csfsMap = new Map();
                            taskTargets.forEach((t) => {
                              if (t.csfId && !csfsMap.has(t.csfId)) {
                                csfsMap.set(t.csfId, { value: t.csfId, label: t.csfObjective || "Unnamed CSF" });
                              }
                            });
                            return Array.from(csfsMap.values());
                          })()}
                          value={(() => {
                            const csfsMap = new Map();
                            taskTargets.forEach((t) => {
                              if (t.csfId && !csfsMap.has(t.csfId)) {
                                csfsMap.set(t.csfId, { value: t.csfId, label: t.csfObjective || "Unnamed CSF" });
                              }
                            });
                            const options = Array.from(csfsMap.values());
                            return options.find(o => o.value === selectedCsfId) || null;
                          })()}
                          onChange={(option: any) => {
                            const csfId = option ? option.value : "";
                            setSelectedCsfId(csfId);
                            setSelectedKraId("");
                            setSelectedSubKraId("");
                            setNewTask(prev => ({ ...prev, targetId: "", targetType: "" }));
                          }}
                          placeholder="Select Critical Success Factor..."
                          className="react-select-container"
                          classNamePrefix="react-select"
                          isDisabled={loading.creatingTask}
                        />
                      </div>

                      {/* Strategic Target - KRA Selection */}
                      {selectedCsfId && (
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: colors.textSecondary }}>
                            Key Result Area *
                          </label>
                          <Select
                            styles={selectStyles}
                            options={taskTargets
                              .filter((t) => t.csfId === selectedCsfId && t.type === "KRA")
                              .map((t) => ({ value: t.id, label: t.title }))}
                            value={taskTargets
                              .filter((t) => t.csfId === selectedCsfId && t.type === "KRA")
                              .map((t) => ({ value: t.id, label: t.title }))
                              .find(o => o.value === selectedKraId) || null}
                            onChange={(option: any) => {
                              const kraId = option ? option.value : "";
                              setSelectedKraId(kraId);
                              setSelectedSubKraId("");
                              
                              const hasChildren = taskTargets.some(t => t.parentId === kraId && t.type === "SUB_KRA");
                              if (hasChildren) {
                                setNewTask(prev => ({ ...prev, targetId: "", targetType: "" }));
                              } else {
                                setNewTask(prev => ({ ...prev, targetId: kraId, targetType: "KRA" }));
                              }
                            }}
                            placeholder="Select Key Result Area..."
                            className="react-select-container"
                            classNamePrefix="react-select"
                            isDisabled={loading.creatingTask}
                          />
                        </div>
                      )}

                      {/* Strategic Target - Sub-KRA Selection */}
                      {selectedKraId && taskTargets.some(t => t.parentId === selectedKraId && t.type === "SUB_KRA") && (
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: colors.textSecondary }}>
                            Sub-KRA *
                          </label>
                          <Select
                            styles={selectStyles}
                            options={taskTargets
                              .filter((t) => t.parentId === selectedKraId && t.type === "SUB_KRA")
                              .map((t) => ({ value: t.id, label: t.title }))}
                            value={taskTargets
                              .filter((t) => t.parentId === selectedKraId && t.type === "SUB_KRA")
                              .map((t) => ({ value: t.id, label: t.title }))
                              .find(o => o.value === selectedSubKraId) || null}
                            onChange={(option: any) => {
                              const subKraId = option ? option.value : "";
                              setSelectedSubKraId(subKraId);
                              setNewTask(prev => ({ ...prev, targetId: subKraId, targetType: "SUB_KRA" }));
                            }}
                            placeholder="Select Sub-KRA..."
                            className="react-select-container"
                            classNamePrefix="react-select"
                            isDisabled={loading.creatingTask}
                          />
                        </div>
                      )}
                    </>
                  )}

                  {/* Assign To */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                        Assign To *
                      </label>
                      <span className="text-[10px] font-medium" style={{ color: colors.textTertiary }}>
                        {selectedMembers.length} selected
                      </span>
                    </div>
                    
                    <Select
                      isMulti
                      menuIsOpen={selectMenuIsOpen}
                      onMenuOpen={() => setSelectMenuIsOpen(true)}
                      onMenuClose={() => setSelectMenuIsOpen(false)}
                      styles={selectStyles}
                      components={{
                        ...animatedComponents,
                        MultiValueContainer,
                        DropdownIndicator: () => <UserPlus size={14} style={{ color: colors.textTertiary }} />,
                        ClearIndicator: () => <UserMinus size={14} style={{ color: colors.textTertiary }} />,
                      }}
                      options={memberOptions}
                      value={memberOptions.filter(option => newTask.assigneeIds.includes(option.value))}
                      onChange={handleMemberChange}
                      formatOptionLabel={formatOptionLabel}
                      placeholder="Select team members..."
                      className="react-select-container"
                      classNamePrefix="react-select"
                      isDisabled={loading.members || loading.creatingTask}
                      isLoading={loading.members}
                      noOptionsMessage={() => loading.members ? "Loading members..." : "No team members available"}
                      closeMenuOnSelect={true}
                      hideSelectedOptions={false}
                    />
                    
                    {/* Validation message */}
                    {!newTask.assigneeIds || newTask.assigneeIds.length === 0 ? (
                      <div className="flex items-center gap-1.5 mt-2">
                        <AlertCircle size={12} style={{ color: colors.warning }} />
                        <span className="text-xs" style={{ color: colors.warning }}>
                          Please select at least one team member
                        </span>
                      </div>
                    ) : null}
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: colors.textSecondary }}>
                      Priority
                    </label>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask({
                        ...newTask,
                        priority: e.target.value as "low" | "medium" | "high",
                      })}
                      className="w-full px-3 py-2 rounded-xl text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border"
                      style={{ 
                        borderColor: colors.border,
                        color: colors.textPrimary
                      }}
                      disabled={loading.creatingTask}
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>

                  {/* Start Date & End Date side-by-side */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* Start Date */}
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: colors.textSecondary }}>
                        Start Date *
                      </label>
                      <MaskedDateInput
                        value={newTask.startDate}
                        onChange={(val) => handleStartDateChange(val)}
                        className="w-full text-xs whitespace-nowrap transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border"
                        style={{ 
                          borderColor: colors.border,
                          color: colors.textPrimary
                        }}
                        disabled={loading.creatingTask}
                      />
                      {newTask.startDate && newTask.deadline && new Date(newTask.startDate) > new Date(newTask.deadline) && (
                        <p className="text-[10px] mt-1" style={{ color: colors.danger }}>
                          Cannot exceed End Date
                        </p>
                      )}
                    </div>

                    {/* End Date */}
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: colors.textSecondary }}>
                        End Date *
                      </label>
                      <MaskedDateInput
                        value={newTask.deadline}
                        onChange={(val) => handleEndDateChange(val)}
                        className="w-full text-xs whitespace-nowrap transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border"
                        style={{ 
                          borderColor: colors.border,
                          color: colors.textPrimary
                        }}
                        disabled={loading.creatingTask}
                      />
                    </div>
                  </div>

                  {/* Duration Display */}
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl border bg-white" style={{ 
                    borderColor: colors.border
                  }}>
                    <div className="flex items-center gap-2">
                      <Clock size={12} style={{ color: colors.textSecondary }} />
                      <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                        Duration
                      </span>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: colors.primary }}>
                      {duration > 0 ? `${duration} day${duration !== 1 ? "s" : ""}` : "Select dates"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div 
            className="px-6 py-4 border-t"
            style={{ 
              borderColor: colors.divider,
              backgroundColor: colors.cardBg
            }}
          >
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => !loading.creatingTask && setShowTaskModal(false)}
                disabled={loading.creatingTask}
                className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200"
                style={{ 
                  backgroundColor: colors.highlight,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`
                }}
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={isCreateDisabled()}
                className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                style={{ 
                  background: colors.gradientPrimary,
                  color: colors.surface,
                  opacity: isCreateDisabled() ? 0.5 : 1
                }}
              >
                {loading.creatingTask ? (
                  <>
                    <RefreshCw className="animate-spin" size={16} />
                    Creating Task...
                  </>
                ) : (
                  "Create Task"
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      <style>{`
        .react-select-container {
          width: 100%;
        }
        
        .react-select__control {
          min-height: 42px;
          background-color: ${colors.cardBg};
          border: 1px solid ${colors.border};
          border-radius: 8px;
          box-shadow: none;
          padding: 1px 4px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .react-select__control:hover {
          border-color: ${colors.primary}50;
        }
        
        .react-select__control--is-focused {
          border-color: ${colors.primary}70;
          box-shadow: 0 0 0 1px ${colors.primary}20;
        }
        
        .react-select__control--is-disabled {
          background-color: ${colors.highlight};
          opacity: 0.6;
        }
        
        .react-select__menu {
          border-radius: 8px;
          border: 1px solid ${colors.border};
          box-shadow: 0 8px 24px ${colors.shadowStrong};
          background-color: ${colors.surface};
          z-index: 10000;
          margin-top: 4px;
        }
        
        .react-select__option {
          padding: 8px 12px;
          cursor: pointer;
          font-size: 13px;
        }
        
        .react-select__option--is-focused {
          background-color: ${colors.highlight};
        }
        
        .react-select__option--is-selected {
          background-color: ${colors.primary}15;
          color: ${colors.textPrimary};
        }
        
        .react-select__multi-value {
          background-color: transparent;
          margin: 0;
          padding: 0;
        }
        
        .react-select__value-container {
          padding: 0;
          gap: 4px;
          flex-wrap: wrap;
        }
        
        .react-select__placeholder {
          color: ${colors.textTertiary};
          font-size: 13px;
        }
        
        .react-select__indicator-separator {
          display: none;
        }
        
        .react-select__indicators {
          padding-right: 4px;
        }
        
        input[type="date"]::-webkit-calendar-picker-indicator {
          opacity: 0;
          cursor: pointer;
          position: absolute;
          left: 0;
          width: 100%;
          height: 100%;
        }
        
        textarea {
          min-height: 80px;
          max-height: 120px;
          transition: max-height 0.2s ease;
        }
        
        textarea:focus {
          max-height: 200px;
        }
        
        input:focus, textarea:focus, select:focus {
          box-shadow: 0 0 0 2px ${colors.primary}20;
        }
      `}</style>
    </>
  );

  // Use portal to render modal at the root level
  return ReactDOM.createPortal(modalContent, document.body);
};

export default TaskCreateModal;