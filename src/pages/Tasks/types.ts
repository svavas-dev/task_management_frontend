export interface TaskFilter {
  status?: string;
  priority?: string;
  projectId?: string;
  assignee?: string;
  dueDate?: string;
}

export interface TaskColumn {
  id: string;
  title: string;
  status: string;
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee: string;
  dueDate: string;
  project: string;
  tags: string[];
}