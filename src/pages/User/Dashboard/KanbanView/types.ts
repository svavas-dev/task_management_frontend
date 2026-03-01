import { Task } from "@/pages/User/Dashboard/types";

export interface KanbanViewProps {
  tasks: Task[];
  handleTaskClick: (taskId: string) => void;
}

export interface StatusConfig {
  title: string;
  subtitle: string;
  color: string;
  bgColor: string;
  icon: React.ReactNode;
  iconColor: string;
}