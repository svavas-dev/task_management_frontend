import React, { JSX, useState, useEffect } from "react";
import { motion } from "framer-motion";
import ReactDOM from "react-dom";
import {
  X,
  AlertCircle,
  RefreshCw,
  UserPlus,
  UserMinus,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Target,
  Edit2,
  CheckCircle,
  Users,
  Lock,
} from "lucide-react";
import Select from "react-select";
import makeAnimated from "react-select/animated";
import { MaskedDateInput } from "@/components/MaskedDateInput";
import {
  Task,
  CSF,
  ProjectMember,
} from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { editTask } from "@/services/tms.service";

const animatedComponents = makeAnimated();

// Constants matching backend EXACTLY
const TERMINAL_STATUSES = ["COMPLETED", "FAILED", "MISSED"];

// IMPORTANT: This matches your backend FIELD_RULES EXACTLY
const FIELD_RULES = {
  title: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "NEGOTIATION"],
  description: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "NEGOTIATION"],
  deadline: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "NEGOTIATION", "REJECTED"],
  startDate: ["ASSIGNED", "NEGOTIATION", "REJECTED"],
  assigneeIds: ["ASSIGNED", "ACCEPTED", "REJECTED"],
  csfId: ["ASSIGNED", "ACCEPTED"],
  targetId: ["ASSIGNED", "ACCEPTED"],
  priority: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "NEGOTIATION"],
  expectedOutcome: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "NEGOTIATION"],
};

// Map frontend status to backend status format
const mapStatusToBackend = (status: string): string => {
  const statusMap: Record<string, string> = {
    assigned: "ASSIGNED",
    accepted: "ACCEPTED",
    "in-progress": "IN_PROGRESS",
    in_progress: "IN_PROGRESS",
    "under-review": "UNDER_REVIEW",
    under_review: "UNDER_REVIEW",
    completed: "COMPLETED",
    blocked: "BLOCKED",
    negotiation: "NEGOTIATION",
    rejected: "REJECTED",
    missed: "MISSED",
    failed: "FAILED",
  };
  return (
    statusMap[status?.toLowerCase()] || status?.toUpperCase() || "ASSIGNED"
  );
};

// Define proper types for Select components
interface OptionType {
  value: string;
  label: string;
  avatar: string;
}

interface MultiValueContainerProps {
  data: OptionType;
}

interface FormatOptionLabelProps {
  label: string;
  avatar: string;
}

interface TaskEditModalProps {
  projectId: string;
  task: Task;
  projectMembers?: ProjectMember[];
  csfs?: CSF[];
  taskTargets?: any[];
  activeCharter?: any;
  onClose: () => void;
  onUpdate: (task: Task) => Promise<void>;
  isUpdating: boolean;
  colors: {
    primary: string;
    primaryLight?: string;
    primaryDark?: string;
    secondary?: string;
    background?: string;
    surface: string;
    cardBg: string;
    textPrimary: string;
    textSecondary: string;
    textTertiary: string;
    border: string;
    divider: string;
    shadow?: string;
    shadowStrong?: string;
    highlight: string;
    gradientPrimary?: string;
    success?: string;
    warning: string;
    danger: string;
    [key: string]: string | undefined;
  };
}

const TaskEditModal: React.FC<TaskEditModalProps> = ({
  projectId: _projectId,
  task,
  projectMembers: initialProjectMembers = [],
  csfs: _initialCsfs = [],
  taskTargets = [],
  activeCharter: _activeCharter,
  onClose,
  onUpdate,
  isUpdating,
  colors: passedColors,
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
  const [editedTask, setEditedTask] = useState<Task>(() => {
    let outcomeArray: string[] = [];
    if (task) {
      const rawOutcome = task.expectedOutcome as any;
      if (Array.isArray(rawOutcome)) {
        outcomeArray = rawOutcome.map((o: any) => typeof o === 'string' ? o : String(o));
      } else if (typeof rawOutcome === "string") {
        outcomeArray = rawOutcome
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean);
      } else if (rawOutcome) {
        try {
          const str = String(rawOutcome);
          if (str.startsWith('[') && str.endsWith(']')) {
            const parsed = JSON.parse(str);
            if (Array.isArray(parsed)) {
              outcomeArray = parsed.map((o: any) => String(o));
            }
          } else {
            outcomeArray = str.split(',').map((s: string) => s.trim()).filter(Boolean);
          }
        } catch {
          outcomeArray = [String(rawOutcome)];
        }
      }
    }
    return {
      ...task,
      expectedOutcome: outcomeArray,
      targetId: task.targetId || task.target?.id || "",
      targetType: task.targetType || task.target?.type || "",
    };
  });
  const [newOutcome, setNewOutcome] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [, setFieldErrors] = useState<Record<string, string>>({});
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
  const [selectMenuIsOpen, setSelectMenuIsOpen] = useState(false);
  const [selectedCsfId, setSelectedCsfId] = useState("");
  const [selectedKraId, setSelectedKraId] = useState("");
  const [selectedSubKraId, setSelectedSubKraId] = useState("");

  // Synchronize target selections to states when targetId changes
  useEffect(() => {
    if (!editedTask.targetId || !taskTargets.length) return;
    const target = taskTargets.find(t => t.id === editedTask.targetId && t.type === editedTask.targetType);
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
  }, [editedTask.targetId, editedTask.targetType, taskTargets]);

  // State for fetched data - Filter out mentors and advisors from assignable team members
  const projectMembers = (initialProjectMembers || []).filter((member) => {
    const role = (member.role || "").toLowerCase();
    const category = (member.category || "").toUpperCase();
    return !(
      category === "MENTORSHIP_AND_ADVISORY" ||
      role.includes("mentor") ||
      role.includes("advisor")
    );
  });

  // Get backend-compatible status
  const backendStatus = mapStatusToBackend(task.status || "");

  // Check if task is in terminal state
  const isTerminal = TERMINAL_STATUSES.includes(backendStatus);

  // FIELD LOCKING LOGIC - Controls whether individual inputs are editable
  const isFieldEditable = (fieldName: string): boolean => {
    if (isTerminal) return false;

    const rules = FIELD_RULES[fieldName as keyof typeof FIELD_RULES];
    if (!rules) return false;

    return rules.includes(backendStatus);
  };

  // Calculate duration
  const getDuration = (): number => {
    if (editedTask.startDate && editedTask.deadline) {
      const start = new Date(editedTask.startDate);
      const end = new Date(editedTask.deadline);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };

  // Convert project members to Select options
  const memberOptions: OptionType[] = (projectMembers || []).map((member) => ({
    value: member.id,
    label: `${member.name} - ${member.role || "Team Member"}`,
    avatar: member.avatar || member.name.substring(0, 2).toUpperCase(),
  }));

  // Get selected members for display
  const selectedMembers = projectMembers.filter(
    (member) =>
      editedTask.assigneeIds?.includes(member.id) ||
      (member.name === editedTask.assignee && !editedTask.assigneeIds)
  );

  // Handle adding new expected outcome
  const handleAddOutcome = (): void => {
    if (!isFieldEditable("expectedOutcome")) return;

    if (newOutcome.trim()) {
      const updatedOutcomes = [
        ...(editedTask.expectedOutcome || []),
        newOutcome.trim(),
      ];
      setEditedTask({ ...editedTask, expectedOutcome: updatedOutcomes });
      setNewOutcome("");
    }
  };

  // Handle removing expected outcome
  const handleRemoveOutcome = (index: number): void => {
    if (!isFieldEditable("expectedOutcome")) return;

    const updatedOutcomes =
      editedTask.expectedOutcome?.filter((_, i) => i !== index) || [];
    setEditedTask({ ...editedTask, expectedOutcome: updatedOutcomes });
  };

  // Handle member selection
  const handleMemberChange = (selected: any) => {
    const selectedIds = selected
      ? selected.map((option: any) => option.value)
      : [];
    setEditedTask({ ...editedTask, assigneeIds: selectedIds });
    setSelectMenuIsOpen(false);
  };

  // Handle form submission with API
  const handleSubmit = async (): Promise<void> => {
    try {
      setUpdateError(null);
      setFieldErrors({});

      // Prepare the updates object
      const updates: Record<string, any> = {};

      // Check each field for changes and editability based on backend FIELD_RULES
      if (editedTask.title !== task.title) {
        if (!isFieldEditable("title")) {
          setUpdateError(`Title cannot be edited in ${task.status} state`);
          return;
        }
        updates.title = editedTask.title;
      }

      if (
        JSON.stringify(editedTask.assigneeIds) !==
        JSON.stringify(task.assigneeIds)
      ) {
        if (!isFieldEditable("assigneeIds")) {
          setUpdateError(`Assignees cannot be edited in ${task.status} state`);
          return;
        }
        updates.assigneeIds = editedTask.assigneeIds;
      }

      if (editedTask.description !== task.description) {
        if (!isFieldEditable("description")) {
          setUpdateError(
            `Description cannot be edited in ${task.status} state`
          );
          return;
        }
        updates.description = editedTask.description;
      }

      if (
        JSON.stringify(editedTask.expectedOutcome) !==
        JSON.stringify(task.expectedOutcome)
      ) {
        if (!isFieldEditable("expectedOutcome")) {
          setUpdateError(
            `Expected outcomes cannot be edited in ${task.status} state`
          );
          return;
        }
        updates.expectedOutcome = editedTask.expectedOutcome;
      }

      if (editedTask.csfId !== task.csfId) {
        if (!isFieldEditable("csfId")) {
          setUpdateError(`CSF cannot be edited in ${task.status} state`);
          return;
        }
        updates.csfId = editedTask.csfId;
      }

      if (editedTask.startDate !== task.startDate) {
        if (!isFieldEditable("startDate")) {
          setUpdateError(
            `Start date cannot be edited in ${task.status} state`
          );
          return;
        }
        updates.startDate = editedTask.startDate;
      }

      if (editedTask.deadline !== task.deadline) {
        if (!isFieldEditable("deadline")) {
          setUpdateError(`End date cannot be edited in ${task.status} state`);
          return;
        }
        updates.deadline = editedTask.deadline;
      }

      if (editedTask.targetId !== (task.targetId || task.target?.id)) {
        updates.targetId = editedTask.targetId;
        updates.targetType = editedTask.targetType;
        
        let resolvedCsfId = "";
        if (editedTask.targetId && taskTargets.length) {
          const target = taskTargets.find(t => t.id === editedTask.targetId && t.type === editedTask.targetType);
          if (target) {
            resolvedCsfId = target.csfId || "";
          }
        }
        updates.csfId = resolvedCsfId;
      }

      if (Object.keys(updates).length === 0) {
        setUpdateError("No valid changes detected");
        return;
      }

      // Call the editTask API
      if (Object.keys(updates).length > 0) {
        await editTask(task.id, updates);
      }

      // Show success message
      setUpdateSuccess(true);

      // Call the parent onUpdate callback
      await onUpdate(editedTask);

      // Close modal after successful update
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      console.error("Failed to update task:", error);
      setUpdateError(
        error.message || "Failed to update task. Please try again."
      );
    }
  };

  // Custom option component for better display
  const formatOptionLabel = ({
    label,
    avatar,
  }: FormatOptionLabelProps): JSX.Element => (
    <div className="flex items-center gap-3 py-1">
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
        style={{
          backgroundColor: `${colors.primary}15`,
          color: colors.primary,
        }}
      >
        {avatar}
      </div>
      <div className="min-w-0">
        <div
          className="text-sm font-medium truncate"
          style={{ color: colors.textPrimary }}
        >
          {label.split(" - ")[0]}
        </div>
        <div
          className="text-xs truncate"
          style={{ color: colors.textTertiary }}
        >
          {label.split(" - ")[1]}
        </div>
      </div>
    </div>
  );

  // Custom value container for selected items
  const MultiValueContainer = ({
    data,
  }: MultiValueContainerProps): JSX.Element => {
    const canEdit = isFieldEditable("assigneeIds");

    return (
      <div
        className="inline-flex items-center rounded-full px-3 py-1.5 mr-2 mb-2"
        style={{
          backgroundColor: `${colors.primary}10`,
          border: `1px solid ${colors.primary}20`,
          opacity: canEdit ? 1 : 0.7,
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0"
            style={{
              backgroundColor: colors.primary,
              color: colors.surface,
            }}
          >
            {data.avatar}
          </div>
          <span
            className="text-sm truncate max-w-[80px]"
            style={{ color: colors.primary }}
          >
            {data.label.split(" - ")[0]}
          </span>
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                const newAssigneeIds =
                  editedTask.assigneeIds?.filter(
                    (id: string) => id !== data.value
                  ) || [];
                setEditedTask({ ...editedTask, assigneeIds: newAssigneeIds });
              }}
              className="ml-1 flex-shrink-0"
              style={{ color: colors.textTertiary }}
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>
    );
  };

  // Determine which fields are editable in the current state
  const editableFields = {
    title: isFieldEditable("title"),
    description: isFieldEditable("description"),
    assigneeIds: isFieldEditable("assigneeIds"),
    expectedOutcome: isFieldEditable("expectedOutcome"),
    csfId: isFieldEditable("csfId"),
    targetId: isFieldEditable("targetId"),
    priority: isFieldEditable("priority"),
    startDate: isFieldEditable("startDate"),
    deadline: isFieldEditable("deadline"),
  };

  // ===== SUBMIT VALIDATION LOGIC =====
  // Check if any editable fields have actually changed
  const hasChanges =
    (editableFields.title && editedTask.title !== task.title) ||
    (editableFields.description &&
      editedTask.description !== task.description) ||
    (editableFields.expectedOutcome &&
      JSON.stringify(editedTask.expectedOutcome) !==
        JSON.stringify(task.expectedOutcome)) ||
    (editableFields.assigneeIds &&
      JSON.stringify(editedTask.assigneeIds) !==
        JSON.stringify(task.assigneeIds)) ||
    (editableFields.csfId && editedTask.csfId !== task.csfId) ||
    (editableFields.startDate && editedTask.startDate !== task.startDate) ||
    (editableFields.deadline && editedTask.deadline !== task.deadline);

  // Check if required editable fields are valid
  // Only check fields that are actually editable in current state
  const isValid =
    (!editableFields.title || editedTask.title.trim()) &&
    (!editableFields.expectedOutcome ||
      (editedTask.expectedOutcome && editedTask.expectedOutcome.length > 0)) &&
    (!editableFields.assigneeIds ||
      (editedTask.assigneeIds && editedTask.assigneeIds.length > 0)) &&
    (!editableFields.startDate || editedTask.startDate) &&
    (!editableFields.deadline || editedTask.deadline);

  const modalContent = (
    <>
      {/* Backdrop overlay with blur effect */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 backdrop-blur-sm"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.25)",
          zIndex: 9998,
        }}
        onClick={() => !isUpdating && !updateSuccess && onClose()}
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center p-4"
        style={{ zIndex: 9999 }}
      >
        <div
          className="rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col pointer-events-auto"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 24px 48px ${colors.shadowStrong}`,
          }}
        >
          {/* Terminal State Modal */}
          {isTerminal ? (
            <>
              <div
                className="rounded-xl shadow-2xl w-full max-w-md p-6 text-center"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: `${colors.warning}20` }}
                >
                  <Lock size={32} style={{ color: colors.warning }} />
                </div>
                <h3
                  className="text-lg font-semibold mb-2"
                  style={{ color: colors.textPrimary }}
                >
                  Task Cannot Be Edited
                </h3>
                <p
                  className="text-sm mb-6"
                  style={{ color: colors.textSecondary }}
                >
                  This task is in{" "}
                  <span className="font-semibold">{task.status}</span> state and
                  cannot be modified.
                </p>
                <button
                  onClick={onClose}
                  className="px-6 py-2 rounded-lg text-sm font-medium"
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.surface,
                  }}
                >
                  Close
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Modal Header */}
              <div
                className="px-6 py-5 border-b"
                style={{
                  borderColor: colors.divider,
                  backgroundColor: colors.cardBg,
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="p-2 rounded-lg"
                      style={{
                        backgroundColor: `${colors.primary}10`,
                        color: colors.primary,
                      }}
                    >
                      <Edit2 size={20} />
                    </div>
                    <div>
                      <h3
                        className="text-lg font-semibold"
                        style={{ color: colors.textPrimary }}
                      >
                        Edit Task
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: `${colors.primary}15`,
                            color: colors.primary,
                          }}
                        >
                          Status: {task.status || "UNKNOWN"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => !isUpdating && !updateSuccess && onClose()}
                    disabled={isUpdating || updateSuccess}
                    className="p-2 rounded-lg transition-colors hover:bg-opacity-30"
                    style={{
                      backgroundColor:
                        isUpdating || updateSuccess
                          ? colors.highlight
                          : "transparent",
                      color: colors.textSecondary,
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Modal Body - Scrollable */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                {/* Success Message */}
                {updateSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-3 rounded-lg flex items-center gap-2"
                    style={{
                      backgroundColor: `${colors.success || colors.primary}15`,
                      border: `1px solid ${colors.success || colors.primary}`,
                      color: colors.success || colors.primary,
                    }}
                  >
                    <CheckCircle size={18} />
                    <span className="text-sm font-medium">
                      Task updated successfully!
                    </span>
                  </motion.div>
                )}

                {/* Error Message */}
                {updateError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-3 rounded-lg flex items-center gap-2"
                    style={{
                      backgroundColor: `${colors.danger}15`,
                      border: `1px solid ${colors.danger}`,
                      color: colors.danger,
                    }}
                  >
                    <AlertCircle size={18} />
                    <span className="text-sm font-medium">{updateError}</span>
                  </motion.div>
                )}

                {/* Team Members Info */}
                {projectMembers.length === 0 && (
                  <div
                    className="mb-4 p-3 rounded-lg flex items-center gap-2"
                    style={{
                      backgroundColor: `${colors.warning}15`,
                      border: `1px solid ${colors.warning}`,
                      color: colors.warning,
                    }}
                  >
                    <Users size={18} />
                    <span className="text-sm font-medium">
                      No team members available for this project
                    </span>
                  </div>
                )}

                <div className="flex flex-col md:flex-row gap-6 items-start">
                  {/* Left Column - Scope Details */}
                  <div className="flex-1 w-full space-y-4">
                    {/* Task Title */}
                    <div>
                      <label
                        className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
                        style={{ color: colors.textSecondary }}
                      >
                        Task Title *
                        {!editableFields.title && (
                          <Lock
                            size={10}
                            className="inline ml-1.5"
                            style={{ color: colors.warning }}
                          />
                        )}
                      </label>
                      <input
                        type="text"
                        value={editedTask.title}
                        onChange={(e) =>
                          setEditedTask({ ...editedTask, title: e.target.value })
                        }
                        placeholder="What needs to be done?"
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary,
                          opacity: editableFields.title ? 1 : 0.7,
                        }}
                        disabled={
                          !editableFields.title || isUpdating || updateSuccess
                        }
                      />
                      {!editableFields.title && (
                        <p
                          className="text-[10px] mt-1"
                          style={{ color: colors.warning }}
                        >
                          Title cannot be edited in {task.status} state
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <div>
                      <label
                        className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
                        style={{ color: colors.textSecondary }}
                      >
                        Description
                        {!editableFields.description && (
                          <Lock
                            size={10}
                            className="inline ml-1.5"
                            style={{ color: colors.warning }}
                          />
                        )}
                      </label>
                      <textarea
                        value={editedTask.description || ""}
                        onChange={(e) =>
                          setEditedTask({
                            ...editedTask,
                            description: e.target.value,
                          })
                        }
                        placeholder="Describe the task in detail..."
                        rows={3}
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs resize-none transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] min-h-[90px]"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary,
                          opacity: editableFields.description ? 1 : 0.7,
                        }}
                        disabled={
                          !editableFields.description ||
                          isUpdating ||
                          updateSuccess
                        }
                      />
                      {!editableFields.description && (
                        <p
                          className="text-[10px] mt-1"
                          style={{ color: colors.warning }}
                        >
                          Description cannot be edited in {task.status} state
                        </p>
                      )}
                    </div>

                    {/* Expected Outcomes */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          className="block text-[10px] font-bold uppercase tracking-wider"
                          style={{ color: colors.textSecondary }}
                        >
                          Expected Outcomes *
                          {!editableFields.expectedOutcome && (
                            <Lock
                              size={10}
                              className="inline ml-1.5"
                              style={{ color: colors.warning }}
                            />
                          )}
                        </label>
                        <span
                          className="text-[10px] font-medium"
                          style={{ color: colors.textTertiary }}
                        >
                          {editedTask.expectedOutcome?.length || 0} added
                        </span>
                      </div>

                      {/* Add new outcome input */}
                      {editableFields.expectedOutcome && (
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
                              color: colors.textPrimary,
                            }}
                            disabled={isUpdating || updateSuccess}
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddOutcome();
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleAddOutcome}
                            disabled={!newOutcome.trim() || isUpdating || updateSuccess}
                            className="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 disabled:opacity-50 border border-[#2D6A4F]"
                            style={{
                              backgroundColor: !newOutcome.trim()
                                ? "transparent"
                                : colors.primary,
                              color: !newOutcome.trim()
                                ? colors.primary
                                : colors.surface,
                            }}
                          >
                            <Plus size={14} />
                            Add
                          </button>
                        </div>
                      )}

                      {/* List of added outcomes */}
                      {editedTask.expectedOutcome &&
                      editedTask.expectedOutcome.length > 0 ? (
                        <div className="space-y-2">
                          {editedTask.expectedOutcome.map((outcome, index) => (
                            <div
                              key={index}
                              className="flex items-start gap-3 p-2.5 rounded-xl group transition-all duration-200"
                              style={{
                                backgroundColor: colors.cardBg,
                                border: `1px solid ${colors.border}`,
                              }}
                            >
                              <div
                                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5"
                                style={{
                                  backgroundColor: `${colors.primary}15`,
                                  color: colors.primary,
                                }}
                              >
                                {index + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <input
                                  type="text"
                                  value={outcome}
                                  onChange={(e) => {
                                    const updatedOutcomes = [
                                      ...(editedTask.expectedOutcome || []),
                                    ];
                                    updatedOutcomes[index] = e.target.value;
                                    setEditedTask({
                                      ...editedTask,
                                      expectedOutcome: updatedOutcomes,
                                    });
                                  }}
                                  className="w-full bg-transparent border-none focus:outline-none text-xs"
                                  style={{ color: colors.textPrimary }}
                                  disabled={
                                    !editableFields.expectedOutcome ||
                                    isUpdating ||
                                    updateSuccess
                                  }
                                />
                              </div>
                              {editableFields.expectedOutcome && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveOutcome(index)}
                                  disabled={isUpdating || updateSuccess}
                                  className="p-1 rounded opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-opacity-30"
                                  style={{
                                    backgroundColor: `${colors.danger}10`,
                                    color: colors.danger,
                                  }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div
                          className="text-center py-4 rounded-xl"
                          style={{
                            backgroundColor: colors.cardBg,
                            border: `1px dashed ${colors.border}`,
                          }}
                        >
                          <Target
                            size={20}
                            className="mx-auto mb-2 opacity-40"
                            style={{ color: colors.textTertiary }}
                          />
                          <p
                            className="text-xs"
                            style={{ color: colors.textSecondary }}
                          >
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
                      borderColor: colors.border,
                    }}
                  >
                    {/* Strategic Target (only if project has strategic targets configured) */}
                    {taskTargets && taskTargets.length > 0 && (
                      <>
                        {/* Strategic Target - CSF Selection */}
                        <div>
                          <label
                            className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
                            style={{ color: colors.textSecondary }}
                          >
                            Critical Success Factor *
                            {!editableFields.targetId && (
                              <Lock
                                size={10}
                                className="inline ml-1.5"
                                style={{ color: colors.warning }}
                              />
                            )}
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
                              setEditedTask(prev => ({ ...prev, targetId: "", targetType: "" }));
                            }}
                            placeholder="Select Critical Success Factor..."
                            className="react-select-container"
                            classNamePrefix="react-select"
                            isDisabled={!editableFields.targetId || isUpdating || updateSuccess}
                          />
                        </div>

                        {/* Strategic Target - KRA Selection */}
                        {selectedCsfId && (
                          <div>
                            <label
                              className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
                              style={{ color: colors.textSecondary }}
                            >
                              Key Result Area *
                              {!editableFields.targetId && (
                                <Lock
                                  size={10}
                                  className="inline ml-1.5"
                                  style={{ color: colors.warning }}
                                />
                              )}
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
                                  setEditedTask(prev => ({ ...prev, targetId: "", targetType: "" }));
                                } else {
                                  setEditedTask(prev => ({ ...prev, targetId: kraId, targetType: "KRA" }));
                                }
                              }}
                              placeholder="Select Key Result Area..."
                              className="react-select-container"
                              classNamePrefix="react-select"
                              isDisabled={!editableFields.targetId || isUpdating || updateSuccess}
                            />
                          </div>
                        )}

                        {/* Strategic Target - Sub-KRA Selection */}
                        {selectedKraId && taskTargets.some(t => t.parentId === selectedKraId && t.type === "SUB_KRA") && (
                          <div>
                            <label
                              className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
                              style={{ color: colors.textSecondary }}
                            >
                              Sub-KRA *
                              {!editableFields.targetId && (
                                <Lock
                                  size={10}
                                  className="inline ml-1.5"
                                  style={{ color: colors.warning }}
                                />
                              )}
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
                                setEditedTask(prev => ({ ...prev, targetId: subKraId, targetType: "SUB_KRA" }));
                              }}
                              placeholder="Select Sub-KRA..."
                              className="react-select-container"
                              classNamePrefix="react-select"
                              isDisabled={!editableFields.targetId || isUpdating || updateSuccess}
                            />
                          </div>
                        )}
                      </>
                    )}

                    {/* Assign To */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          className="block text-[10px] font-bold uppercase tracking-wider"
                          style={{ color: colors.textSecondary }}
                        >
                          Assign To *
                          {!editableFields.assigneeIds && (
                            <Lock
                              size={10}
                              className="inline ml-1.5"
                              style={{ color: colors.warning }}
                            />
                          )}
                        </label>
                        <span
                          className="text-[10px] font-medium"
                          style={{ color: colors.textTertiary }}
                        >
                          {selectedMembers.length} selected
                        </span>
                      </div>

                      <Select<OptionType, true>
                        isMulti
                        menuIsOpen={selectMenuIsOpen}
                        onMenuOpen={() => setSelectMenuIsOpen(true)}
                        onMenuClose={() => setSelectMenuIsOpen(false)}
                        components={{
                          ...animatedComponents,
                          MultiValueContainer,
                          DropdownIndicator: () => (
                            <UserPlus
                              size={14}
                              style={{ color: colors.textTertiary }}
                            />
                          ),
                          ClearIndicator: () => (
                            <UserMinus
                              size={14}
                              style={{ color: colors.textTertiary }}
                            />
                          ),
                        }}
                        options={memberOptions}
                        value={memberOptions.filter((option) =>
                          editedTask.assigneeIds.includes(option.value)
                        )}
                        onChange={handleMemberChange}
                        formatOptionLabel={formatOptionLabel}
                        placeholder="Select team members..."
                        className="react-select-container"
                        classNamePrefix="react-select"
                        isDisabled={
                          !editableFields.assigneeIds ||
                          isUpdating ||
                          updateSuccess
                        }
                        closeMenuOnSelect={true}
                        hideSelectedOptions={false}
                      />

                      {/* Validation message */}
                      {(!editedTask.assigneeIds ||
                        editedTask.assigneeIds.length === 0) && (
                        <div className="flex items-center gap-1.5 mt-2">
                          <AlertCircle size={12} style={{ color: colors.warning }} />
                          <span className="text-xs" style={{ color: colors.warning }}>
                            Please select at least one team member
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Priority */}
                    <div>
                      <label
                        className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
                        style={{ color: colors.textSecondary }}
                      >
                        Priority
                        {!editableFields.priority && (
                          <Lock
                            size={10}
                            className="inline ml-1.5"
                            style={{ color: colors.warning }}
                          />
                        )}
                      </label>
                      <select
                        value={editedTask.priority || 'medium'}
                        onChange={(e) =>
                          setEditedTask({
                            ...editedTask,
                            priority: e.target.value as "low" | "medium" | "high",
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border"
                        style={{
                          borderColor: colors.border,
                          color: colors.textPrimary,
                          opacity: editableFields.priority ? 1 : 0.7,
                        }}
                        disabled={
                          !editableFields.priority || isUpdating || updateSuccess
                        }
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
                        <label
                          className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
                          style={{ color: colors.textSecondary }}
                        >
                          Start Date *
                          {!editableFields.startDate && (
                            <Lock
                              size={10}
                              className="inline ml-1.5"
                              style={{ color: colors.warning }}
                            />
                          )}
                        </label>
                        <div className="relative">
                          <Calendar
                            size={14}
                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                            style={{ color: colors.textSecondary }}
                          />
                          <MaskedDateInput
                            value={editedTask.startDate || ""}
                            onChange={(val) =>
                              setEditedTask({ ...editedTask, startDate: val })
                            }
                            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border"
                            style={{
                              borderColor: colors.border,
                              color: colors.textPrimary,
                              opacity: editableFields.startDate ? 1 : 0.7,
                            }}
                            disabled={
                              !editableFields.startDate ||
                              isUpdating ||
                              updateSuccess
                            }
                          />
                        </div>
                      </div>

                      {/* End Date */}
                      <div>
                        <label
                          className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
                          style={{ color: colors.textSecondary }}
                        >
                          End Date *
                          {!editableFields.deadline && (
                            <Lock
                              size={10}
                              className="inline ml-1.5"
                              style={{ color: colors.warning }}
                            />
                          )}
                        </label>
                        <div className="relative">
                          <Calendar
                            size={14}
                            className="absolute left-3 top-1/2 transform -translate-y-1/2"
                            style={{ color: colors.textSecondary }}
                          />
                          <MaskedDateInput
                            value={editedTask.deadline || ""}
                            onChange={(val) =>
                              setEditedTask({ ...editedTask, deadline: val })
                            }
                            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border"
                            style={{
                              borderColor: colors.border,
                              color: colors.textPrimary,
                              opacity: editableFields.deadline ? 1 : 0.7,
                            }}
                            disabled={
                              !editableFields.deadline ||
                              isUpdating ||
                              updateSuccess
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* Duration Display */}
                    <div
                      className="flex items-center justify-between px-3 py-2 rounded-xl border bg-white"
                      style={{
                        borderColor: colors.border,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Clock size={12} style={{ color: colors.textSecondary }} />
                        <span
                          className="text-[10px] font-bold uppercase tracking-wider"
                          style={{ color: colors.textSecondary }}
                        >
                          Duration
                        </span>
                      </div>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: colors.primary }}
                      >
                        {getDuration() > 0
                          ? `${getDuration()} day${
                              getDuration() !== 1 ? "s" : ""
                            }`
                          : "Select dates"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div
                className="px-6 py-4 border-t"
                style={{
                  borderColor: colors.divider,
                  backgroundColor: colors.cardBg,
                }}
              >
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => !isUpdating && !updateSuccess && onClose()}
                    disabled={isUpdating || updateSuccess}
                    className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200"
                    style={{
                      backgroundColor: colors.highlight,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                      opacity: isUpdating || updateSuccess ? 0.5 : 1,
                    }}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    disabled={
                      !hasChanges || !isValid || isUpdating || updateSuccess
                    }
                    className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                    style={{
                      background: colors.gradientPrimary || colors.primary,
                      color: colors.surface,
                      opacity:
                        !hasChanges || !isValid || isUpdating || updateSuccess
                          ? 0.5
                          : 1,
                    }}
                  >
                    {isUpdating ? (
                      <>
                        <RefreshCw className="animate-spin" size={16} />
                        Updating Task...
                      </>
                    ) : updateSuccess ? (
                      <>
                        <CheckCircle size={16} />
                        Updated!
                      </>
                    ) : (
                      "Update Task"
                    )}
                  </motion.button>
                </div>
              </div>
            </>
          )}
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

export default TaskEditModal;