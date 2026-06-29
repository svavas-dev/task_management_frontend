import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import ReactDOM from "react-dom";
import { X, AlertCircle, RefreshCw, Users, UserPlus, UserMinus, Plus, Trash2, Calendar, Clock, Target, FileText } from "lucide-react";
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
  loading: LoadingState;
  errors: ErrorState;
  setShowTaskModal: (show: boolean) => void;
  handleCreateTask: (taskData: TaskModalData, taskDuration: number) => Promise<void>;
  colors?: any;
}

const TaskCreateModal: React.FC<TaskCreateModalProps> = ({
  projectId,
  projectMembers,
  csfs,
  loading,
  errors,
  setShowTaskModal,
  handleCreateTask,
  colors = {
    primary: "rgb(139, 105, 73)",
    primaryLight: "rgb(168, 135, 105)",
    primaryDark: "rgb(109, 84, 60)",
    secondary: "rgb(181, 153, 127)",
    background: "rgb(245, 240, 233)",
    surface: "rgb(255, 253, 250)",
    cardBg: "rgb(251, 247, 242)",
    textPrimary: "rgb(79, 60, 42)",
    textSecondary: "rgb(124, 94, 66)",
    textTertiary: "rgb(156, 133, 109)",
    border: "rgba(139, 105, 73, 0.15)",
    divider: "rgba(139, 105, 73, 0.08)",
    shadow: "rgba(0, 0, 0, 0.06)",
    shadowStrong: "rgba(0, 0, 0, 0.12)",
    highlight: "rgba(245, 240, 233, 0.6)",
    gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
    success: "rgb(135, 157, 115)",
    warning: "rgb(204, 160, 85)",
    danger: "rgb(200, 130, 120)",
  }
}) => {
  const [newOutcome, setNewOutcome] = useState("");
  const [selectMenuIsOpen, setSelectMenuIsOpen] = useState(false);

  const [newTask, setNewTask] = useState<TaskModalData>({
    title: "",
    description: "",
    expectedOutcome: [],
    priority: "medium",
    assigneeIds: [],
    startDate: "",
    deadline: "",
    csfId: "",
    projectId: projectId || "",
  });

  const [duration, setDuration] = useState<number>(0);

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

  const handleSubmit = () => {
    if (!isCreateDisabled()) {
      handleCreateTask(newTask, duration);
    }
  };

  
  // Ref for modal content to prevent closing when clicking inside
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Handle click outside modal
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (modalContentRef.current && !modalContentRef.current.contains(event.target as Node)) {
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
          className="rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col pointer-events-auto"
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
                  <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                    Add a new task to the project
                  </p>
                </div>
              </div>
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

          {/* Modal Body - Scrollable if needed */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="space-y-5">
              {/* Loading/Error States */}
              {(loading.csfs || loading.members) && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg" style={{ backgroundColor: `${colors.primary}08` }}>
                  <RefreshCw className="animate-spin" size={14} style={{ color: colors.primary }} />
                  <span className="text-sm" style={{ color: colors.textSecondary }}>
                    Loading project data...
                  </span>
                </div>
              )}

              {(errors.csfs || errors.members) && (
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

              {/* Task Title */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                  Task Title *
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="What needs to be done?"
                  className="w-full px-3.5 py-3 rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2"
                  style={{ 
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary
                  }}
                  disabled={loading.creatingTask}
                />
              </div>

              {/* Assign To */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                    Assign To *
                  </label>
                  <span className="text-xs" style={{ color: colors.textTertiary }}>
                    {selectedMembers.length} selected
                  </span>
                </div>
                
                <Select
                  isMulti
                  menuIsOpen={selectMenuIsOpen}
                  onMenuOpen={() => setSelectMenuIsOpen(true)}
                  onMenuClose={() => setSelectMenuIsOpen(false)}
                  components={{
                    ...animatedComponents,
                    MultiValueContainer,
                    DropdownIndicator: () => <UserPlus size={16} style={{ color: colors.textTertiary }} />,
                    ClearIndicator: () => <UserMinus size={16} style={{ color: colors.textTertiary }} />,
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
                
                {/* Selected members preview */}
                {selectedMembers.length > 0 && (
                  <div className="mt-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Users size={14} style={{ color: colors.textSecondary }} />
                      <span className="text-xs font-medium" style={{ color: colors.textSecondary }}>
                        Assigned to:
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedMembers.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                          style={{ 
                            backgroundColor: colors.highlight,
                            border: `1px solid ${colors.border}`
                          }}
                        >
                          <div 
                            className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium"
                            style={{ 
                              backgroundColor: colors.primary,
                              color: colors.surface
                            }}
                          >
                            {member.avatar}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>
                              {member.name}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const newassigneeIds = newTask.assigneeIds.filter(id => id !== member.id);
                              setNewTask({ ...newTask, assigneeIds: newassigneeIds });
                            }}
                            className="ml-1 p-0.5 rounded hover:bg-opacity-30 transition-colors"
                            style={{ color: colors.textTertiary }}
                            disabled={loading.creatingTask}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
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

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                  Description
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Describe the task in detail..."
                  rows={3}
                  className="w-full px-3.5 py-3 rounded-lg text-sm resize-none transition-all duration-200 focus:outline-none focus:ring-2"
                  style={{ 
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary
                  }}
                  disabled={loading.creatingTask}
                />
              </div>

              {/* Expected Outcomes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                    Expected Outcomes *
                  </label>
                  <span className="text-xs" style={{ color: colors.textTertiary }}>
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
                    className="flex-1 px-3.5 py-2 text-sm rounded-lg transition-all duration-200 focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.cardBg,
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
                    className="px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 disabled:opacity-50"
                    style={{ 
                      backgroundColor: !newOutcome.trim() ? `${colors.primary}20` : colors.primary,
                      color: !newOutcome.trim() ? colors.textTertiary : colors.surface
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
                        className="flex items-start gap-3 p-3 rounded-lg group transition-all duration-200"
                        style={{ 
                          backgroundColor: colors.cardBg,
                          border: `1px solid ${colors.border}`
                        }}
                      >
                        <div 
                          className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5"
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
                            className="w-full bg-transparent border-none focus:outline-none text-sm"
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
                  <div className="text-center py-4 rounded-lg" style={{ 
                    backgroundColor: colors.cardBg,
                    border: `1px dashed ${colors.border}`
                  }}>
                    <Target size={20} className="mx-auto mb-2 opacity-40" style={{ color: colors.textTertiary }} />
                    <p className="text-sm" style={{ color: colors.textSecondary }}>
                      No outcomes added yet
                    </p>
                    <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                      What should be achieved by completing this task?
                    </p>
                  </div>
                )}
              </div>

              {/* CSF, Dates, Priority in Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* CSF */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                    Critical Success Factor
                  </label>
                  <select
                    value={newTask.csfId}
                    onChange={(e) => setNewTask({ ...newTask, csfId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                    disabled={loading.csfs || loading.creatingTask}
                  >
                    <option value="">Select CSF (Optional)</option>
                    {csfs.length === 0 ? (
                      <option value="" disabled>
                        {loading.csfs ? "Loading CSFs..." : "No CSFs available"}
                      </option>
                    ) : (
                      csfs.map((csf) => (
                        <option key={csf.id} value={csf.id}>
                          {csf.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({
                      ...newTask,
                      priority: e.target.value as "low" | "medium" | "high",
                    })}
                    className="w-full px-3.5 py-2.5 rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                    disabled={loading.creatingTask}
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>

                {/* Start Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                    Start Date *
                  </label>
                  <div className="relative">
                    <Calendar 
                      size={16} 
                      className="absolute left-3 top-1/2 transform -translate-y-1/2" 
                      style={{ color: colors.textTertiary }}
                    />
                    <MaskedDateInput
                      value={newTask.startDate}
                      onChange={(val) => handleStartDateChange(val)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2"
                      style={{ 
                        backgroundColor: colors.cardBg,
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary
                      }}
                      disabled={loading.creatingTask}
                    />
                  </div>
                  {newTask.startDate && newTask.deadline && new Date(newTask.startDate) > new Date(newTask.deadline) && (
                    <p className="text-xs mt-1" style={{ color: colors.danger }}>
                      Start date cannot be after end date
                    </p>
                  )}
                </div>

                {/* End Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                    End Date *
                  </label>
                  <div className="relative">
                    <Calendar 
                      size={16} 
                      className="absolute left-3 top-1/2 transform -translate-y-1/2" 
                      style={{ color: colors.textTertiary }}
                    />
                    <MaskedDateInput
                      value={newTask.deadline}
                      onChange={(val) => handleEndDateChange(val)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2"
                      style={{ 
                        backgroundColor: colors.cardBg,
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary
                      }}
                      disabled={loading.creatingTask}
                    />
                  </div>
                  {newTask.startDate && newTask.deadline && new Date(newTask.startDate) > new Date(newTask.deadline) && (
                    <p className="text-xs mt-1" style={{ color: colors.danger }}>
                      End date cannot be before start date
                    </p>
                  )}
                </div>
              </div>

              {/* Duration Display */}
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg" style={{ 
                backgroundColor: colors.cardBg,
                border: `1px solid ${colors.border}`
              }}>
                <div className="flex items-center gap-2">
                  <Clock size={14} style={{ color: colors.textSecondary }} />
                  <span className="text-sm" style={{ color: colors.textSecondary }}>
                    Estimated Duration:
                  </span>
                </div>
                <span className="text-sm font-medium" style={{ color: colors.primary }}>
                  {duration > 0 ? `${duration} day${duration !== 1 ? "s" : ""}` : "Select dates"}
                </span>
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