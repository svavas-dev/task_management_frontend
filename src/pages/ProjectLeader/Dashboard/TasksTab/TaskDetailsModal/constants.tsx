import { Eye, FileUp } from "lucide-react";
import { TabConfig, TaskState } from "./types";

export const TAB_CONFIG: TabConfig[] = [
  { id: "overview", label: "Overview", icon: <Eye size={14} />, showForStates: ["ASSIGNED", "ACCEPTED", "TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED", "NEGOTIATION", "BLOCKED", "BLOCKER_PENDING_APPROVAL", "REJECTED", "MISSED", "FAILED", "SUBMITTED", "READY_FOR_REVIEW"] as TaskState[] },
  { id: "submissions", label: "Submissions", icon: <FileUp size={14} />, showForStates: ["UNDER_REVIEW", "COMPLETED", "SUBMITTED", "READY_FOR_REVIEW"] as TaskState[] },
];