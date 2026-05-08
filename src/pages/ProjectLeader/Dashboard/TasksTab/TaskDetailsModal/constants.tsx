import { Eye, FileUp } from "lucide-react";
import { TabConfig, TaskState } from "./types";

export const TAB_CONFIG: TabConfig[] = [
  { id: "overview", label: "Overview", icon: <Eye size={14} />, showForStates: ["TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] as TaskState[] },
  { id: "submissions", label: "Submissions", icon: <FileUp size={14} />, showForStates: ["UNDER_REVIEW", "COMPLETED"] as TaskState[] },
];