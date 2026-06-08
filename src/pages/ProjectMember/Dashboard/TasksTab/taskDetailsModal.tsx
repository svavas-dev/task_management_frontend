// @/pages/ProjectMember/Dashboard/TaskDetailModal.tsx

import React from 'react';
import { motion } from 'framer-motion';
import ReactDOM from 'react-dom';
import {
  X,
  Check,
  Clock,
  Calendar,
  User,
  Flag,
  AlertCircle,
  Shield,
  ShieldAlert,
  Handshake,
  Play,
  Eye,
  Ban,
  FileText,
  ListTodo,
  ArrowUpCircle,
  Loader2,
} from 'lucide-react';
import { Task, TaskAction, SubTask } from '@/pages/ProjectMember/Dashboard/types';

interface TaskDetailModalProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
  onTaskAction: (taskId: string, action: TaskAction, data?: Record<string, unknown>) => Promise<void>;
  onOpenBlockNegotiateModal: (task: Task, action: "RAISE_BLOCKER" | "NEGOTIATE" | "REJECT_TASK") => void;
  onOpenBlockModal: (task: Task) => void;
  onMarkTaskAsDone: (taskId: string) => Promise<void>;
  onCancelNegotiation: (taskId: string) => Promise<void>;
  isTaskBlocked: (task: Task) => boolean;
  getBlockReason: (task: Task) => string | null;
  getStatusIcon: (status: Task["status"]) => React.ReactNode;
  getStatusColor: (status: Task["status"]) => string;
  getPriorityColor: (priority: Task["priority"]) => string;
  getAvailableActions: (status: Task["status"]) => TaskAction[];
  areAllSubtasksCompleted: (task: Task) => boolean;
  colors: any;
  projectMembers?: any[];
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  isOpen,
  task,
  onClose,
  onTaskAction,
  onOpenBlockNegotiateModal,
  onOpenBlockModal,
  onMarkTaskAsDone,
  onCancelNegotiation,
  isTaskBlocked,
  getBlockReason,
  getStatusIcon,
  getStatusColor,
  areAllSubtasksCompleted,
  colors,
  projectMembers = [],
}) => {
  if (!isOpen || !task) return null;

  const isBlocked = isTaskBlocked(task);
  const blockReason = getBlockReason(task);
  const allSubtasksCompleted = areAllSubtasksCompleted(task);
  const getAssigneeDisplay = () => {
    // Try to find the team leader or owner first
    const leaderMember = projectMembers?.find((m: any) => {
      const roleStr = String(m.role || m.designation || "").toLowerCase();
      return roleStr.includes("leader") || roleStr.includes("owner");
    });

    if (leaderMember) {
      const name = leaderMember.name || leaderMember.fullName || `${leaderMember.firstName || ''} ${leaderMember.lastName || ''}`.trim();
      const role = leaderMember.role || leaderMember.designation || "Project Leader";
      return `${name} (${role})`;
    }

    if (!task.assigneeIds || task.assigneeIds.length === 0) {
      return "Not assigned";
    }

    const assignees = task.assigneeIds.map(id => {
      const member = projectMembers?.find(
        (m: any) => (m.id || m.userId || "").toLowerCase() === id.toLowerCase()
      );
      if (member) {
        const name = member.name || member.fullName || `${member.firstName || ''} ${member.lastName || ''}`.trim();
        const role = member.role || member.designation || "Team Member";
        return `${name} (${role})`;
      }

      // Fallback: is it the logged-in user?
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const u = JSON.parse(storedUser);
          if ((u.id || u.userId || "").toLowerCase() === id.toLowerCase()) {
            return `${u.name || "Me"} (${u.role || "Team Member"})`;
          }
        }
      } catch (e) {
        console.error(e);
      }

      return id; // fallback to ID
    }).filter(Boolean);

    if (assignees.length > 0) {
      return assignees.join(", ");
    }

    return "Not assigned";
  };

  const subtasksToRender = (task as any).subtasks && (task as any).subtasks.length > 0
    ? (task as any).subtasks
    : (task.status === "ASSIGNED" && task.expectedOutcome
        ? task.expectedOutcome.map((outcome: string, index: number) => ({
            id: `virtual-${index}`,
            title: outcome,
            status: "PENDING",
            isExpectedOutcome: true,
            description: `Derived from outcome of parent task: ${task.title}`
          }))
        : []);

  const totalSubtasks = subtasksToRender.length;
  const progress = task.progress || 0;

  const getPriorityBadge = () => {
    switch (task.priority) {
      case "HIGH": return { bg: "#FEE2E2", text: "#DC2626", label: "High Priority" };
      case "MEDIUM": return { bg: "#FEF3C7", text: "#D97706", label: "Medium Priority" };
      case "LOW": return { bg: "#D1FAE5", text: "#059669", label: "Low Priority" };
      default: return { bg: "#F3F4F6", text: "#6B7280", label: task.priority };
    }
  };

  const priorityBadge = getPriorityBadge();

  const renderActionButtons = () => {
    const buttons: React.ReactNode[] = [];

    if (task.status === "ASSIGNED") {
      buttons.push(
        <button
          key="accept"
          onClick={() => onTaskAction(task.id, "ACCEPT_TASK")}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.success, color: "white" }}
        >
          <Check size={16} /> Accept Task
        </button>,
        <button
          key="reject"
          onClick={() => onOpenBlockNegotiateModal(task, "REJECT_TASK")}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.danger, color: "white" }}
        >
          <X size={16} /> Reject Task
        </button>,
        <button
          key="negotiate"
          onClick={() => onOpenBlockNegotiateModal(task, "NEGOTIATE")}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.warning, color: "white" }}
        >
          <Handshake size={16} /> Negotiate
        </button>
      );
    }

    if (task.status === "ACCEPTED") {
      buttons.push(
        <button
          key="start"
          onClick={() => onTaskAction(task.id, "START_WORK")}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.primary, color: "white" }}
        >
          <Play size={16} /> Start Working
        </button>,
        <button
          key="negotiate"
          onClick={() => onOpenBlockNegotiateModal(task, "NEGOTIATE")}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.warning, color: "white" }}
        >
          <Handshake size={16} /> Negotiate
        </button>,
        <button
          key="blocker"
          onClick={() => onOpenBlockNegotiateModal(task, "RAISE_BLOCKER")}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.danger, color: "white" }}
        >
          <Shield size={16} /> Raise Blocker
        </button>
      );
    }

    if (task.status === "IN_PROGRESS") {
      if (allSubtasksCompleted && totalSubtasks > 0 && !isBlocked) {
        buttons.push(
          <button
            key="done"
            onClick={() => onMarkTaskAsDone(task.id)}
            className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.primary, color: "white" }}
          >
            <Flag size={16} /> Mark as Done
          </button>
        );
      }
      buttons.push(
        <button
          key="blocker"
          onClick={() => onOpenBlockNegotiateModal(task, "RAISE_BLOCKER")}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.danger, color: "white" }}
        >
          <Shield size={16} /> Raise Blocker
        </button>
      );
    }

    if (task.status === "NEGOTIATION") {
      buttons.push(
        <button
          key="update"
          onClick={() => onOpenBlockNegotiateModal(task, "NEGOTIATE")}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.warning, color: "white" }}
        >
          <Handshake size={16} /> Update Negotiation
        </button>,
        <button
          key="cancel"
          onClick={() => onCancelNegotiation(task.id)}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.danger, color: "white" }}
        >
          <Ban size={16} /> Cancel Negotiation
        </button>
      );
    }

    if (isBlocked && task.status === "BLOCKED") {
      buttons.push(
        <button
          key="view"
          onClick={() => onOpenBlockModal(task)}
          className="flex-1 px-4 py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center gap-2"
          style={{ backgroundColor: colors.info, color: "white" }}
        >
          <Eye size={16} /> View Block Details
        </button>
      );
    }

    if (task.status === "BLOCKER_PENDING_APPROVAL") {
      buttons.push(
        <div
          key="pending"
          className="flex-1 px-4 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2"
          style={{ backgroundColor: `${colors.warning}20`, color: colors.warning }}
        >
          <Clock size={16} className="animate-pulse" /> Waiting for Approval
        </div>
      );
    }

    return buttons;
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 flex items-center justify-center z-[20000]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
              {getStatusIcon(task.status)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{task.title}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ backgroundColor: priorityBadge.bg, color: priorityBadge.text }}
                >
                  {priorityBadge.label}
                </span>
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ backgroundColor: getStatusColor(task.status).replace(")", ", 0.1)").replace("rgb", "rgba"), color: getStatusColor(task.status) }}
                >
                  {task.status.replace(/_/g, " ")}
                </span>
                {task.isAtRisk && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 flex items-center gap-1">
                    <AlertCircle size={10} /> At Risk
                  </span>
                )}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 space-y-6" style={{ maxHeight: "calc(90vh - 140px)" }}>
          {/* Description */}
          {task.description && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <FileText size={14} /> Description
              </h3>
              <p className="text-gray-600 leading-relaxed">{task.description}</p>
            </div>
          )}

          {/* Block Info */}
          {isBlocked && blockReason && (
            <div className="p-4 rounded-xl bg-red-50 border-l-4 border-red-500">
              <div className="flex items-start gap-3">
                <ShieldAlert size={18} className="text-red-600 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">Task is Blocked</p>
                  <p className="text-sm text-red-700 mt-1">{blockReason}</p>
                </div>
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-gray-50">
              <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                <Calendar size={12} /> Deadline
              </div>
              <p className="font-medium text-gray-900">
                {task.deadline ? new Date(task.deadline).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "Not set"}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-gray-50">
              <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                <User size={12} /> Assignee
              </div>
              <p className="font-medium text-gray-900">{getAssigneeDisplay()}</p>
            </div>
          </div>

          {/* Progress */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-gray-700">Progress</span>
              <span className="font-semibold text-gray-900">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: progress >= 80 ? colors.success : progress >= 50 ? colors.warning : colors.primary }} />
            </div>
          </div>

          {/* Subtasks */}
          {subtasksToRender.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <ListTodo size={14} /> Subtasks ({totalSubtasks})
              </h3>
              <div className="space-y-2">
                {subtasksToRender.map((subtask: SubTask, index: number) => (
                  <div key={subtask.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${subtask.status === "SUBMITTED" ? "bg-green-100 text-green-700" : subtask.status === "COMPLETED" ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-500"}`}>
                        {subtask.status === "SUBMITTED" ? (
                          <ArrowUpCircle size={12} className="text-green-600" />
                        ) : subtask.status === "COMPLETED" ? (
                          <Check size={12} className="text-orange-600" />
                        ) : subtask.status === "IN_PROGRESS" ? (
                          <Loader2 size={12} className="animate-spin text-orange-600" />
                        ) : (
                          index + 1
                        )}
                      </div>
                      <span className="text-sm text-gray-700">{subtask.title}</span>
                    </div>
                    {subtask.status === "IN_PROGRESS" && task.status === "IN_PROGRESS" && !isBlocked && (
                      <button
                        className="text-xs px-2 py-1 rounded bg-green-600 text-white"
                        onClick={() => {/* Handle subtask submission */}}
                      >
                        Submit
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-gray-200">
            <div className="flex gap-3">{renderActionButtons()}</div>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

export default TaskDetailModal;