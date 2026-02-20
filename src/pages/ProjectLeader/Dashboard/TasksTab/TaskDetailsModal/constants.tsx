// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/constants.tsx
import { Eye, ListChecks, Paperclip, History, FileUp } from "lucide-react";
import { TabConfig, TaskState } from "./types";

export const TAB_CONFIG: TabConfig[] = [
  { id: "overview", label: "Overview", icon: <Eye size={14} />, showForStates: ["TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] as TaskState[] },
  { id: "subtasks", label: "Subtasks", icon: <ListChecks size={14} />, showForStates: ["TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] as TaskState[] },
  { id: "attachments", label: "Attachments", icon: <Paperclip size={14} />, showForStates: ["TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] as TaskState[] },
  { id: "history", label: "History", icon: <History size={14} />, showForStates: ["IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] as TaskState[] },
  { id: "submissions", label: "Submissions", icon: <FileUp size={14} />, showForStates: ["UNDER_REVIEW"] as TaskState[] },
];