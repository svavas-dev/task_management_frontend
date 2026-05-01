import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  CheckSquare,
  TrendingUp,
  User,
  Clock,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-hot-toast";

// API service imports
import { getProjectCSFs, getallprojectmembers } from "@/services/pis.service";
import {
  createTask,
  getAllProjectTasks,
  getTaskDetail,
  performTaskAction,
  getSubtasks,
  editTask,
} from "@/services/tms.service";

// Import subcomponents
import TaskViews from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/taskViews";
import TaskCreateModal from "@/pages/ProjectLeader/Dashboard/TasksTab/taskCreateModal";
import TaskDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/index";
import TaskCompletionTrend from "@/pages/ProjectLeader/Dashboard/TasksTab/taskCompletionTrend";
import DeniedDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/deniedDetailsModal";
import NegotiationDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/negotiationDetailsModal";
import TaskEditModal from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/taskEditModal";

// Interfaces
import {
  Task,
  CSF,
  ProjectMember,
  TaskModalData,
  GanttTask,
  ApiTask,
  ApiCSF,
  ApiResponse,
  TaskDetails,
  SubtaskApiResponse,
  TaskActionPayload,
  ApiMember,
  ApiAttachment,
  Attachment,
  SubtaskItem,
  Submission,
} from "@/pages/ProjectLeader/Dashboard/TasksTab/types";

interface TasksTabProps {
  onOpenCreateModal?: () => void;
  showTaskModal?: boolean;
  onCloseCreateModal?: () => void;
}

const TasksTab: React.FC<TasksTabProps> = ({ 
  showTaskModal: externalShowTaskModal,
  onCloseCreateModal 
}) => {
  // Get project ID from route params
  const { projectId } = useParams<{ projectId: string }>();

  // Harmonious color palette matching the rest of the app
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
  statusAssigned: "rgb(125, 110, 89)",
  statusInProgress: "rgb(156, 116, 66)",
  statusUnderReview: "rgb(102, 85, 68)",
  statusCompleted: "rgb(76, 125, 80)",
  priorityHigh: "rgb(183, 84, 87)",
  priorityMedium: "rgb(204, 160, 85)",
  priorityLow: "rgb(135, 157, 115)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.12)",
  divider: "rgba(139, 105, 73, 0.06)",
  shadow: "rgba(0, 0, 0, 0.05)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  // Add missing properties required by DeniedDetailsModal and NegotiationDetailsModal
  warmBrown: "rgb(181, 153, 127)",
  deepGreen: "rgb(76, 125, 80)",
};
  const [tasks, setTasks] = useState<Task[]>([]);
  const today = new Date().toISOString().split("T")[0];
  const [projectMembers, setProjectMembers] = useState<ProjectMember[]>([]);
  const [csfs, setCsfs] = useState<CSF[]>([]);
  const [activeView] = useState<"kanban">("kanban");
  const [internalShowTaskModal, setInternalShowTaskModal] = useState<boolean>(false);
  const [showTaskDetailsModal, setShowTaskDetailsModal] = useState<boolean>(false);
  const [selectedTaskDetails, setSelectedTaskDetails] = useState<TaskDetails | null>(null);
  
  // State for Denied and Negotiation Modals
  const [showDeniedModal, setShowDeniedModal] = useState<boolean>(false);
  const [showNegotiationModal, setShowNegotiationModal] = useState<boolean>(false);
  const [selectedModalTask, setSelectedModalTask] = useState<Task | null>(null);
  
  // State for Edit Modal
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isUpdatingTask, setIsUpdatingTask] = useState<boolean>(false);
  
  const resolvedTasks = React.useMemo(() => {
    if (!tasks.length) return [];
    if (!projectMembers.length) return tasks;

    return tasks.map((task) => {
      const assigneeNames = task.assigneeIds
        ?.map((id) => {
          const member = projectMembers.find(
            (m) => m.id.toLowerCase() === id.toLowerCase(),
          );
          return member?.name;
        })
        .filter(Boolean) as string[];

      return {
        ...task,
        assignee: assigneeNames.length
          ? assigneeNames.length > 1
            ? `${assigneeNames[0]} +${assigneeNames.length - 1} others`
            : assigneeNames[0]
          : "Unassigned",
      };
    });
  }, [tasks, projectMembers]);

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

  const [loading, setLoading] = useState({
    tasks: false,
    csfs: false,
    members: false,
    taskDetails: false,
    creatingTask: false,
  });

  const [errors, setErrors] = useState({
    tasks: "",
    csfs: "",
    members: "",
    taskDetails: "",
    createTask: "",
  });

  const ganttTasks: GanttTask[] = [
    {
      id: "1",
      title: "Planning",
      start: new Date("2024-01-01"),
      end: new Date("2024-01-15"),
      progress: 100,
      color: colors.statusCompleted,
    },
    {
      id: "2",
      title: "Design",
      start: new Date("2024-01-10"),
      end: new Date("2024-02-10"),
      progress: 85,
      color: colors.statusInProgress,
    },
    {
      id: "3",
      title: "Development",
      start: new Date("2024-01-20"),
      end: new Date("2024-03-20"),
      progress: 68,
      color: colors.statusAssigned,
    },
    {
      id: "4",
      title: "Testing",
      start: new Date("2024-02-15"),
      end: new Date("2024-04-01"),
      progress: 42,
      color: colors.priorityHigh,
    },
  ];

  const showTaskModal = externalShowTaskModal !== undefined ? externalShowTaskModal : internalShowTaskModal;

  const handleTaskAction = async (
    taskId: string,
    action: string,
    payload?: TaskActionPayload,
  ) => {
    try {
      await performTaskAction(taskId, action, payload);
      toast.success("Task updated successfully");
      await fetchTasks();

      if (
        selectedTaskDetails?.id === taskId ||
        selectedTaskDetails?._id === taskId
      ) {
        await handleTaskClick(taskId);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : (error as { response?: { data?: { message?: string } } })?.response
              ?.data?.message || "Task action failed";
      toast.error(errorMessage);
    }
  };

  const fetchTasks = useCallback(async () => {
    if (!projectId) {
      console.error("Cannot fetch tasks: No project ID");
      setErrors((prev) => ({ ...prev, tasks: "Project ID is missing" }));
      return;
    }

    setLoading((prev) => ({ ...prev, tasks: true }));
    setErrors((prev) => ({ ...prev, tasks: "" }));

    try {
      const response = await getAllProjectTasks(projectId);
      const apiResponse = response as ApiResponse;

      let apiTasks: ApiTask[] = [];

      if (apiResponse?.data && typeof apiResponse.data === "object") {
        const responseData = apiResponse.data as Record<string, unknown>;

        if (Array.isArray(responseData.data)) {
          apiTasks = responseData.data as ApiTask[];
        } else if (Array.isArray(responseData.tasks)) {
          apiTasks = responseData.tasks as ApiTask[];
        } else if (Array.isArray(responseData.items)) {
          apiTasks = responseData.items as ApiTask[];
        } else if (Array.isArray(apiResponse.data)) {
          apiTasks = apiResponse.data as ApiTask[];
        }
      }

      if (!Array.isArray(apiTasks) || apiTasks.length === 0) {
        setTasks([]);
        return;
      }

      const parentTasksOnly = apiTasks.filter(
        (task: ApiTask) => task.level === 0,
      );

      const formattedTasks: Task[] = parentTasksOnly.map((task: ApiTask) => {
        const taskId = task.id || task._id || `task-${Date.now()}`;
        const taskTitle = task.title || task.name || "Unnamed Task";
      const taskStatus = (() => {
  const rawStatus = task.status?.toLowerCase().replace(/_/g, "-") || "assigned";
  
  // Handle rejected status
  if (rawStatus === "rejected") return "rejected";
  if (rawStatus === "negotiation") return "negotiation";
  if (rawStatus === "blocked") return "blocked";
  if (rawStatus === "in-progress") return "in-progress";
  if (rawStatus === "completed") return "completed";
  if (rawStatus === "under-review") return "under-review";
  if (rawStatus === "assigned") return "assigned";
  if (rawStatus === "accepted") return "accepted";
  if (rawStatus === "missed") return "missed";
  if (rawStatus === "failed") return "failed";
  
  return "assigned";
})();
        const taskPriority = task.priority?.toLowerCase() || "medium";

        const assigneeIds: string[] = Array.isArray(task.assigneeIds)
          ? task.assigneeIds.filter(Boolean)
          : [];

        const assigneeNames = assigneeIds
          .map((id) => {
            const member = projectMembers.find((m) => m.id === id);
            return member?.name;
          })
          .filter(Boolean) as string[];

        const displayAssignee =
          assigneeNames.length > 0
            ? assigneeNames.length > 1
              ? `${assigneeNames[0]} +${assigneeNames.length - 1} others`
              : assigneeNames[0]
            : "Unassigned";

        const startDate = task.startDate ?? task.start ?? null;
        const deadline = task.deadline ?? task.end ?? null;

        let diffDays = 0;

        if (startDate && deadline) {
          const start = new Date(startDate);
          const end = new Date(deadline);

          if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
            const diffTime = Math.abs(end.getTime() - start.getTime());
            diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          }
        }

        return {
          id: taskId,
          title: taskTitle,
          description: task.description || "",
          expectedOutcome: Array.isArray(task.expectedOutcome)
            ? task.expectedOutcome
            : task.expectedOutcome
              ? [task.expectedOutcome]
              : [],
          status: taskStatus as Task["status"],
          priority: taskPriority as Task["priority"],
          assignee: displayAssignee,
          assigneeIds: assigneeIds,
          startDate: startDate || today,
          deadline: deadline || today,
          duration: diffDays,
          csfId: task.csfId || "",
          createdAt: task.createdAt || today,
          tags: [],
        };
      });

      setTasks(formattedTasks);
    } catch (error: unknown) {
      console.error("Failed to fetch tasks:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch tasks";
      setErrors((prev) => ({ ...prev, tasks: errorMessage }));
      setTasks([]);
    } finally {
      setLoading((prev) => ({ ...prev, tasks: false }));
    }
  }, [projectId,  today]);

  useEffect(() => {
    if (!projectMembers.length) return;

    setTasks((prev) =>
      prev.map((task) => {
        if (!task.assigneeIds?.length) return task;

        const assigneeNames = task.assigneeIds
          .map((id) => {
            const member = projectMembers.find((m) => m.id === id);
            return member?.name;
          })
          .filter(Boolean) as string[];

        const displayAssignee =
          assigneeNames.length > 0
            ? assigneeNames.length > 1
              ? `${assigneeNames[0]} +${assigneeNames.length - 1} others`
              : assigneeNames[0]
            : "Unassigned";

        if (task.assignee === displayAssignee) return task;

        return { ...task, assignee: displayAssignee };
      }),
    );
  }, [projectMembers]);

  const fetchCSFs = useCallback(async () => {
    if (!projectId) return;

    setLoading((prev) => ({ ...prev, csfs: true }));
    setErrors((prev) => ({ ...prev, csfs: "" }));

    try {
      const csfArray = await getProjectCSFs(projectId);

      const formattedCSFs: CSF[] = csfArray.map((csf: ApiCSF) => ({
        id: csf.id || "",
        name: csf.objective || csf.name || "Unnamed CSF",
        description: csf.description || "",
        category: csf.category || "Project CSF",
      }));

      setCsfs(formattedCSFs);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch CSFs";
      setErrors((prev) => ({ ...prev, csfs: errorMessage }));
      setCsfs([]);
    } finally {
      setLoading((prev) => ({ ...prev, csfs: false }));
    }
  }, [projectId]);

  const fetchProjectMembers = useCallback(async () => {
    if (!projectId) return;

    setLoading((prev) => ({ ...prev, members: true }));
    setErrors((prev) => ({ ...prev, members: "" }));

    try {
      const membersArray = await getallprojectmembers(projectId);

      if (!Array.isArray(membersArray)) {
        console.warn("Unexpected members format:", membersArray);
        setProjectMembers([]);
        return;
      }

      const formattedMembers: ProjectMember[] = membersArray
        .map((member: ApiMember) => {
          const userId = member.userId || member.id || member.user_id;
          if (!userId) {
            console.warn("Member missing ID:", member);
            return null;
          }

          const displayName =
            member.fullName ||
            member.name ||
            member.username ||
            (member.email ? member.email.split("@")[0] : null) ||
            `User-${userId.substring(0, 4)}`;

          return {
            id: userId,
            name: displayName,
            role: member.projectRole === "LEADER" ? "Team Lead" : "Team Member",
            avatar: displayName.substring(0, 2).toUpperCase(),
          };
        })
        .filter(Boolean) as ProjectMember[];

      setProjectMembers(formattedMembers);
    } catch (error: unknown) {
      console.error("Failed to fetch project members:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch members";
      setErrors((prev) => ({ ...prev, members: errorMessage }));
      setProjectMembers([]);
    } finally {
      setLoading((prev) => ({ ...prev, members: false }));
    }
  }, [projectId]);

const fetchAllData = async () => {
  if (!projectId) return;

  await Promise.all([
    fetchTasks(),
    fetchCSFs(),
    fetchProjectMembers(),
  ]);
};

  useEffect(() => {
    if (projectId) {
      fetchAllData();
    } else {
      toast.error("Unable to load project data. Please check the URL.");
    }
  }, [projectId]);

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

  const handleCreateTask = async (): Promise<void> => {
    if (!projectId) {
      toast.error("Project ID is missing. Cannot create task.");
      return;
    }

    if (!newTask.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    if (!newTask.assigneeIds || newTask.assigneeIds.length === 0) {
      toast.error("Please select at least one assignee");
      return;
    }

    if (!newTask.startDate || !newTask.deadline) {
      toast.error("Start and end dates are required");
      return;
    }

    setLoading((prev) => ({ ...prev, creatingTask: true }));
    setErrors((prev) => ({ ...prev, createTask: "" }));

    try {
      const expectedOutcomeArray = newTask.expectedOutcome
        ? [newTask.expectedOutcome]
        : [];

      const payload = {
        title: newTask.title,
        description: newTask.description,
        expectedOutcome: expectedOutcomeArray,
        priority: newTask.priority.toUpperCase(),
        assigneeIds: newTask.assigneeIds,
        startDate: newTask.startDate,
        deadline: newTask.deadline,
        csfId: newTask.csfId,
        projectId: projectId,
        status: "ASSIGNED",
        duration: duration,
      };

      const response = (await createTask(payload)) as ApiResponse;

      if (response.data) {
        const createdTask = response.data as Record<string, unknown>;

        const displayAssignee = "Unassigned";

        const taskExpectedOutcome: string[] = (() => {
          if (Array.isArray(createdTask.expectedOutcome)) {
            return createdTask.expectedOutcome as string[];
          } else if (typeof createdTask.expectedOutcome === "string") {
            return [createdTask.expectedOutcome];
          }
          return [];
        })();

        const newTaskItem: Task = {
          id: createdTask.id as string,
          title: createdTask.title as string,
          description: (createdTask.description ||
            newTask.description) as string,
          expectedOutcome: taskExpectedOutcome,
          status: "assigned",
          priority: newTask.priority,
          assignee: displayAssignee,
          assigneeIds: newTask.assigneeIds,
          startDate: newTask.startDate,
          deadline: newTask.deadline,
          duration: duration,
          csfId: newTask.csfId,
          createdAt: new Date().toISOString().split("T")[0],
          tags: [],
        };

        setTasks((prev) => [...prev, newTaskItem]);
        toast.success("Task created successfully!");
        if (onCloseCreateModal) {
          onCloseCreateModal();
        } else {
          setInternalShowTaskModal(false);
        }
        resetNewTaskForm();
      }
    } catch (error: unknown) {
      console.error("Failed to create task:", error);

      const errorMessage =
        error instanceof Error ? error.message : "Failed to create task";

      setErrors((prev) => ({ ...prev, createTask: errorMessage }));
      toast.error(`Failed to create task: ${errorMessage}`);
    } finally {
      setLoading((prev) => ({ ...prev, creatingTask: false }));
    }
  };

  const resetNewTaskForm = () => {
    setNewTask({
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
    setDuration(0);
  };

 // In tasksTab.tsx - update this function

  const formatAttachments = (attachments?: ApiAttachment[]): Attachment[] => {
    if (!attachments || !Array.isArray(attachments)) return [];

    return attachments.map((att: ApiAttachment) => ({
      name: att.fileName || att.name || "Attachment",
      url: att.fileUrl || att.url || "#",
      uploadedAt: att.uploadedAt || att.createdAt || new Date().toISOString(),
    }));
  };

  const formatSubtasks = (
    subtaskArray?: SubtaskApiResponse[],
  ): SubtaskItem[] => {
    if (
      !subtaskArray ||
      !Array.isArray(subtaskArray) ||
      subtaskArray.length === 0
    ) {
      return [];
    }

    return subtaskArray.map((s: SubtaskApiResponse) => ({
      id: s.id || `temp-${Date.now()}`,
      title: s.title || "Untitled Subtask",
      description: s.description || "",
      status:
        s.status === "ASSIGNED"
          ? "assigned"
          : s.status === "IN_PROGRESS"
            ? "in-progress"
            : s.status === "COMPLETED"
              ? "completed"
              : s.status === "BLOCKED"
                ? "blocked"
                : s.status === "UNDER_REVIEW"
                  ? "under-review"
                  : "assigned",
      assignee: s.assigneeIds?.length
        ? `User-${s.assigneeIds[0].slice(0, 4)}`
        : s.assignee || "Unassigned",
      startDate: s.startDate || new Date().toISOString().split("T")[0],
      deadline:
        s.deadline || s.deadline || new Date().toISOString().split("T")[0],
      estimatedHours: 8,
      actualHours: s.progress ? Math.round((s.progress / 100) * 8) : 0,
      notes: s.blockReason || s.notes || "",
      approved: s.status === "COMPLETED",
    }));
  };

  // Updated handleTaskClick to check for denied/negotiation status
const handleTaskClick = async (taskId: string): Promise<void> => {
  // Find the task in the list first
  const taskFromList = tasks.find(t => t.id === taskId);
  
  // Check if task is denied (status "rejected") or in negotiation (status "negotiation")
  const isDeniedTask = taskFromList?.status === "rejected";
  const isNegotiationTask = taskFromList?.status === "negotiation";
  
  // For Denied or Negotiation tasks, open the respective modal
  if (isDeniedTask || isNegotiationTask) {
    // Fetch full task details to get rejection/negotiation data
    try {
      setLoading((prev) => ({ ...prev, taskDetails: true }));
      const response = await getTaskDetail(taskId);
      const taskData = (response.data?.data || response.data) as Record<string, unknown>;
      
      const fullTask: Task = {
        ...taskFromList!,
        description: (taskData.description as string) || taskFromList?.description || "",
        expectedOutcome: Array.isArray(taskData.expectedOutcome) 
          ? taskData.expectedOutcome as string[]
          : taskData.expectedOutcome 
            ? [taskData.expectedOutcome as string]
            : taskFromList?.expectedOutcome || [],
        assigneeIds: (taskData.assigneeIds as string[]) || taskFromList?.assigneeIds || [],
      };
      
      setSelectedModalTask(fullTask);
      
      if (isDeniedTask) {
        setShowDeniedModal(true);  // Opens DeniedDetailsModal for REJECTED
      } else if (isNegotiationTask) {
        setShowNegotiationModal(true);  // Opens NegotiationDetailsModal for NEGOTIATION
      }
    } catch (error) {
      console.error("Failed to fetch task details for modal:", error);
      setSelectedModalTask(taskFromList || null);
      if (isDeniedTask) {
        setShowDeniedModal(true);
      } else if (isNegotiationTask) {
        setShowNegotiationModal(true);
      }
    } finally {
      setLoading((prev) => ({ ...prev, taskDetails: false }));
    }
    return;
  }
  
  // For all other tasks (assigned, in-progress, under-review, completed, BLOCKED, etc.)
  // Open the regular task details modal (BLOCKED goes here, NOT to DeniedModal)
  setLoading((prev) => ({ ...prev, taskDetails: true }));
  setErrors((prev) => ({ ...prev, taskDetails: "" }));

  try {
    const response = (await getTaskDetail(taskId)) as ApiResponse<
      Record<string, unknown>
    >;

    if (response.data) {
      const taskData = (response.data.data || response.data) as Record<
        string,
        unknown
      >;

      const currentTask = tasks.find((t) => t.id === taskId);

      const backendStatus = (
        (taskData.status as string) ||
        currentTask?.status ||
        "ASSIGNED"
      ).toUpperCase();
      
      // Convert backend status to frontend status for TaskDetails
      // REJECTED should NOT be mapped here because we already handled it above
      const frontendStatus = (() => {
        const statusMap: Record<string, TaskDetails["status"]> = {
          "ASSIGNED": "not-started",
          "ACCEPTED": "not-started",
          "IN_PROGRESS": "in-progress",
          "UNDER_REVIEW": "blocked",
          "COMPLETED": "completed",
          "BLOCKED": "blocked",
          // REJECTED is NOT here - it's handled above
        };
        return statusMap[backendStatus] || "not-started";
      })();

      const assigneeIds: string[] = (() => {
        if (Array.isArray(taskData.assigneeIds)) {
          return taskData.assigneeIds.filter(Boolean) as string[];
        } else if (
          typeof taskData.assigneeIds === "string" &&
          taskData.assigneeIds
        ) {
          return [taskData.assigneeIds];
        }
        return currentTask?.assigneeIds || [];
      })();

      const assigneeNames = assigneeIds
        .map((id) => {
          const member = projectMembers.find((m) => m.id === id);
          return member?.name || `User-${id.substring(0, 4)}`;
        })
        .filter(Boolean) as string[];

      const displayAssignee =
        assigneeNames.length > 0
          ? assigneeNames.length > 1
            ? `${assigneeNames[0]} +${assigneeNames.length - 1} others`
            : assigneeNames[0]
          : "Unassigned";

      const taskCSFId = (taskData.csfId || "") as string;
      const taskCSF = csfs.find((csf) => csf.id === taskCSFId);

      const expectedOutcomeArray: string[] = (() => {
        if (Array.isArray(taskData.expectedOutcome)) {
          return taskData.expectedOutcome as string[];
        } else if (typeof taskData.expectedOutcome === "string") {
          return [taskData.expectedOutcome];
        }
        return currentTask?.expectedOutcome || [];
      })();

      const attachments = formatAttachments(
        taskData.attachments as ApiAttachment[],
      );

      const taskLevel = (taskData.level as number) || 0;
      const isParentTask = taskLevel === 0;

      let subtasksData: SubtaskItem[] = [];

      if (isParentTask) {
        try {
          const subRes = await getSubtasks(taskId);
          const subtaskArray =
            subRes?.data?.data?.subtasks || subRes?.data?.data || [];
          subtasksData = formatSubtasks(subtaskArray);
        } catch (error) {
          console.log("Error fetching subtasks:", error);
        }
      }

      const taskDetails: TaskDetails = {
        _id: (taskData._id || taskData.id || taskId) as string,
        id: (taskData.id || taskData._id || taskId) as string,
        title: (taskData.title || currentTask?.title || "") as string,
        description: (taskData.description ||
          currentTask?.description ||
          "") as string,
        expectedOutcome: Array.isArray(expectedOutcomeArray)
          ? expectedOutcomeArray.join(", ")
          : expectedOutcomeArray[0] || "",
        priority: ((taskData.priority as string)?.toLowerCase() ||
          currentTask?.priority ||
          "medium") as TaskDetails["priority"],
        status: frontendStatus,
        assignee: displayAssignee || currentTask?.assignee || "Unassigned",
        assigneeRole:
          assigneeNames.length > 1
            ? "Multiple Assignees"
            : projectMembers.find((m) => m.id === assigneeIds[0])?.role ||
              "Team Member",
        assigneeIds: assigneeIds,
        startDate: (taskData.startDate ||
          currentTask?.startDate ||
          new Date().toISOString()) as string,
        deadline: (taskData.deadline ||
          currentTask?.deadline ||
          new Date().toISOString()) as string,
        duration: (taskData.duration || currentTask?.duration || 0) as number,
        csfId: taskCSFId,
        csf: taskCSF
          ? {
              id: taskCSF.id,
              name: taskCSF.name,
              description: taskCSF.description || "",
            }
          : undefined,
        createdAt: (taskData.createdAt ||
          currentTask?.createdAt ||
          new Date().toISOString()) as string,
        updatedAt: (taskData.updatedAt ||
          taskData.modifiedAt ||
          new Date().toISOString()) as string,
        tags: (taskData.tags ||
          taskData.labels ||
          currentTask?.tags ||
          []) as string[],
        attachments: attachments,
        comments: (taskData.comments || taskData.commentCount || 0) as number,
        projectId: (taskData.projectId || projectId || "") as string,
        projectName: (taskData.projectName as string) || "Current Project",
        taskType: "Development",
        dependencies: [],
        subtasks: subtasksData,
        estimatedHours: 24,
        actualHours: (taskData.actualHours as number) || 0,
        progress: (taskData.progress as number) || 0,
        blockers: (taskData.blockReason as string) || "",
        resolutionNotes: "",
        createdBy: (taskData.creatorId as string) || "Project Lead",
        lastUpdatedBy: (taskData.lastUpdatedBy as string) || displayAssignee,
        parentTaskId: taskData.parentTaskId as string,
        level: taskLevel,
        isAtRisk: (taskData.isAtRisk as boolean) || false,
        keyOutcomes: expectedOutcomeArray,
        expectedOutcomes: expectedOutcomeArray,
        canConvertOutcomes: isParentTask && frontendStatus === "in-progress",
        startedAt: taskData.startedAt as string,
        submittedAt: taskData.submittedAt as string,
        acceptedAt: taskData.acceptedAt as string,
        completedAt: taskData.completedAt as string,
        blockReason: taskData.blockReason as string,
      };

      setSelectedTaskDetails(taskDetails);
      setShowTaskDetailsModal(true);
    }
  } catch (error: unknown) {
    console.error("Failed to fetch task details:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Failed to fetch task details";
    setErrors((prev) => ({ ...prev, taskDetails: errorMessage }));
    toast.error(`Failed to load task details: ${errorMessage}`);

    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      const fallbackDetails = createFallbackDetails(task);
      setSelectedTaskDetails(fallbackDetails);
      setShowTaskDetailsModal(true);
    }
  } finally {
    setLoading((prev) => ({ ...prev, taskDetails: false }));
  }
};

  // Handle edit from denial/negotiation modals
  const handleEditFromModal = (taskToEdit: Task) => {
    setEditingTask(taskToEdit);
    setShowEditModal(true);
  };

  // Handle task update after edit
  const handleTaskUpdate = async (updatedTask: Task) => {
    setIsUpdatingTask(true);
    try {
      const updates = {
        title: updatedTask.title,
        description: updatedTask.description,
        expectedOutcome: updatedTask.expectedOutcome,
        priority: updatedTask.priority.toUpperCase(),
        assigneeIds: updatedTask.assigneeIds,
        startDate: updatedTask.startDate,
        deadline: updatedTask.deadline,
        csfId: updatedTask.csfId,
      };
      
      await editTask(updatedTask.id, updates);
      toast.success("Task updated successfully!");
      await fetchTasks();
      setShowEditModal(false);
      setEditingTask(null);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update task";
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsUpdatingTask(false);
    }
  };

  const createFallbackDetails = (task: Task): TaskDetails => {
    const baseStatus = task.status;

    let status: TaskDetails["status"] = "not-started";
    if (baseStatus === "in-progress") status = "in-progress";
    else if (baseStatus === "completed") status = "completed";
    else if (baseStatus === "under-review") status = "blocked";

    const baseDetails = {
      _id: task.id,
      id: task.id,
      title: task.title,
      description: task.description,
      expectedOutcome: Array.isArray(task.expectedOutcome)
        ? task.expectedOutcome.join(", ")
        : task.expectedOutcome,
      priority: task.priority as TaskDetails["priority"],
      status: status,
      assignee: task.assignee,
      assigneeRole: "Team Member",
      assigneeIds: task.assigneeIds,
      startDate: task.startDate,
      deadline: task.deadline,
      duration: task.duration,
      csfId: task.csfId,
      csf: csfs.find((csf) => csf.id === task.csfId)
        ? {
            id: csfs.find((csf) => csf.id === task.csfId)!.id,
            name: csfs.find((csf) => csf.id === task.csfId)!.name,
            description:
              csfs.find((csf) => csf.id === task.csfId)!.description || "",
          }
        : undefined,
      createdAt: task.createdAt,
      updatedAt: new Date().toISOString().split("T")[0],
      tags: task.tags,
      attachments: [
        {
          name: "design.pdf",
          url: "#",
          uploadedAt: new Date().toISOString(),
        },
      ],
      comments: 3,
      projectId: projectId || "",
      projectName: "Current Project",
      taskType: "Development",
      dependencies: [],
      createdBy: "Project Lead",
      lastUpdatedBy: task.assignee,
    };

    switch (task.status) {
      case "in-progress":
        return {
          ...baseDetails,
          subtasks: [
            {
              id: "sub1",
              title: "Research and planning",
              description: "Initial research and project planning",
              status: "completed",
              assignee: task.assignee,
              estimatedHours: 8,
              actualHours: 10,
              startDate: task.startDate,
              deadline: new Date(
                new Date(task.startDate).getTime() + 2 * 24 * 60 * 60 * 1000,
              )
                .toISOString()
                .split("T")[0],
              notes: "Completed research phase",
              approved: true,
            },
            {
              id: "sub2",
              title: "Development",
              description: "Core development work",
              status: "in-progress",
              assignee: task.assignee,
              estimatedHours: 24,
              actualHours: 16,
              startDate: new Date(
                new Date(task.startDate).getTime() + 3 * 24 * 60 * 60 * 1000,
              )
                .toISOString()
                .split("T")[0],
              deadline: new Date(
                new Date(task.deadline).getTime() - 3 * 24 * 60 * 60 * 1000,
              )
                .toISOString()
                .split("T")[0],
            },
          ] as SubtaskItem[],
          estimatedHours: 32,
          actualHours: 26,
          progress: 81,
          blockers: "",
          resolutionNotes: "",
          keyOutcomes: task.expectedOutcome,
          expectedOutcomes: task.expectedOutcome,
          canConvertOutcomes: true,
        };

      case "under-review":
        return {
          ...baseDetails,
          subtasks: [
            {
              id: "sub1",
              title: "Complete development",
              description: "Finalize all development work",
              status: "completed",
              assignee: task.assignee,
              estimatedHours: 24,
              actualHours: 26,
              startDate: task.startDate,
              deadline: task.deadline,
              approved: true,
            },
          ] as SubtaskItem[],
          submissions: [
            {
              id: "sub1",
              subtaskId: "sub1",
              submittedBy: task.assignee,
              submittedAt: new Date().toISOString(),
              description: "Completed development work as per requirements",
              attachments: [
                {
                  name: "delivery_package.zip",
                  url: "#",
                  uploadedAt: new Date().toISOString(),
                },
              ],
              status: "pending",
            },
          ] as Submission[],
          estimatedHours: 24,
          actualHours: 26,
          progress: 100,
          blockers: "",
          resolutionNotes: "Ready for review",
          approvalStatus: "pending",
        };

      case "completed":
        return {
          ...baseDetails,
          subtasks: [
            {
              id: "sub1",
              title: "Complete project",
              description: "Final delivery",
              status: "completed",
              assignee: task.assignee,
              estimatedHours: 24,
              actualHours: 28,
              startDate: task.startDate,
              deadline: task.deadline,
              approved: true,
            },
          ] as SubtaskItem[],
          submissions: [
            {
              id: "sub1",
              subtaskId: "sub1",
              submittedBy: task.assignee,
              submittedAt: new Date(
                new Date().getTime() - 2 * 24 * 60 * 60 * 1000,
              ).toISOString(),
              description: "Project completed successfully",
              attachments: [
                {
                  name: "final_delivery.zip",
                  url: "#",
                  uploadedAt: new Date(
                    new Date().getTime() - 2 * 24 * 60 * 60 * 1000,
                  ).toISOString(),
                },
              ],
              status: "approved",
            },
          ] as Submission[],
          estimatedHours: 24,
          actualHours: 28,
          progress: 100,
          blockers: "Had to wait for external API documentation",
          resolutionNotes:
            "Successfully delivered after resolving external dependencies",
          completionDate: task.deadline,
          approvalStatus: "approved",
          approvalNotes: "All requirements met, quality work delivered",
        };

      default:
        return {
          ...baseDetails,
          subtasks: [],
          estimatedHours: 24,
          actualHours: 0,
          progress: 0,
          blockers: "",
          resolutionNotes: "",
          keyOutcomes: task.expectedOutcome,
          expectedOutcomes: task.expectedOutcome,
          canConvertOutcomes: false,
        };
    }
  };

  const getPriorityColor = (priority: Task["priority"]): string => {
    switch (priority) {
      case "high":
        return colors.priorityHigh;
      case "medium":
        return colors.priorityMedium;
      case "low":
        return colors.priorityLow;
      default:
        return colors.textTertiary;
    }
  };

  const getStatusColor = (status: Task["status"]): string => {
    switch (status) {
      case "assigned":
        return colors.statusAssigned;
      case "accepted":
        return colors.primary;
      case "in-progress":
        return colors.statusInProgress;
      case "submitted":
        return colors.info;
      case "under-review":
        return colors.statusUnderReview;
      case "completed":
        return colors.statusCompleted;
      case "blocked":
        return colors.danger;
      case "blocker-pending":
        return colors.warning;
      case "negotiation":
        return colors.info;
      case "missed":
        return colors.warning;
      case "failed":
        return colors.danger;
      default:
        return colors.textTertiary;
    }
  };

  const getStatusIcon = (status: Task["status"]): React.ReactNode => {
    switch (status) {
      case "assigned":
        return <User size={14} style={{ color: colors.statusAssigned }} />;
      case "accepted":
        return <CheckSquare size={14} style={{ color: colors.primary }} />;
      case "in-progress":
        return <TrendingUp size={14} style={{ color: colors.statusInProgress }} />;
      case "submitted":
        return <CheckSquare size={14} style={{ color: colors.info }} />;
      case "under-review":
        return <AlertCircle size={14} style={{ color: colors.statusUnderReview }} />;
      case "completed":
        return <CheckSquare size={14} style={{ color: colors.statusCompleted }} />;
      case "blocked":
        return <AlertCircle size={14} style={{ color: colors.danger }} />;
      case "blocker-pending":
        return <Clock size={14} style={{ color: colors.warning }} />;
      case "negotiation":
        return <RefreshCw size={14} style={{ color: colors.info }} />;
      case "missed":
        return <AlertCircle size={14} style={{ color: colors.warning }} />;
      case "failed":
        return <AlertCircle size={14} style={{ color: colors.danger }} />;
      default:
        return <User size={14} style={{ color: colors.textTertiary }} />;
    }
  };

  const getTaskDetailsPriorityColor = (
    priority: "low" | "medium" | "high" | "critical",
  ): string => {
    switch (priority) {
      case "critical":
      case "high":
        return colors.priorityHigh;
      case "medium":
        return colors.priorityMedium;
      case "low":
        return colors.priorityLow;
      default:
        return colors.textTertiary;
    }
  };

  const getTaskDetailsStatusColor = (status: string): string => {
    switch (status) {
      case "not-started":
        return colors.statusAssigned;
      case "in-progress":
        return colors.statusInProgress;
      case "completed":
        return colors.statusCompleted;
      case "blocked":
        return colors.danger;
      default:
        return colors.textTertiary;
    }
  };

  if (!projectId) {
    return (
      <div
        className="flex flex-col items-center justify-center h-96 rounded-xl"
        style={{
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
        }}
      >
        <AlertCircle
          className="w-12 h-12 mb-4"
          style={{ color: colors.danger }}
        />
        <h2
          className="text-lg font-semibold mb-2"
          style={{ color: colors.textPrimary }}
        >
          Project Not Found
        </h2>
        <p
          className="text-sm text-center max-w-sm"
          style={{ color: colors.textSecondary }}
        >
          Unable to load project data. Please check the URL or navigate back to
          your projects.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Loading State */}
      {loading.tasks && tasks.length === 0 && (
        <div
          className="rounded-xl p-8 text-center"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}
        >
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-10 h-10 rounded-full animate-pulse"
              style={{ backgroundColor: colors.highlight }}
            />
            <p
              className="text-sm font-medium"
              style={{ color: colors.textPrimary }}
            >
              Loading tasks...
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {errors.tasks && !loading.tasks && (
        <div
          className="rounded-xl p-5"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}
        >
          <div className="flex items-center gap-3">
            <AlertCircle size={20} style={{ color: colors.danger }} />
            <div>
              <p
                className="text-sm font-medium"
                style={{ color: colors.danger }}
              >
                Failed to load tasks
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: colors.textSecondary }}
              >
                {errors.tasks}
              </p>
            </div>
            <button
              onClick={fetchAllData}
              className="ml-auto px-3 py-1.5 text-xs rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: colors.highlight,
                color: colors.primary,
              }}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!loading.tasks && !errors.tasks && (
        <AnimatePresence mode="wait">
          <TaskViews
            activeView={activeView}
            tasks={resolvedTasks}
            projectId={projectId}
            projectMembers={projectMembers}
            csfs={csfs}
            handleTaskClick={handleTaskClick}
            getPriorityColor={getPriorityColor}
            getStatusColor={getStatusColor}
            getStatusIcon={getStatusIcon}
            ganttTasks={ganttTasks}
            loading={loading.tasks}
            errors={errors}
            fetchTasks={fetchTasks}
            colors={colors}
          />
        </AnimatePresence>
      )}

      {/* Empty State */}
      {!loading.tasks && !errors.tasks && tasks.length === 0 && (
        <div
          className="rounded-xl p-8 text-center"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}
        >
          <div className="flex flex-col items-center gap-4 max-w-sm mx-auto">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: colors.highlight,
                border: `1px solid ${colors.border}`,
              }}
            >
              <CheckSquare size={28} style={{ color: colors.primary }} />
            </div>
            <div>
              <h3
                className="text-lg font-semibold mb-2"
                style={{ color: colors.textPrimary }}
              >
                No tasks yet
              </h3>
              <p
                className="text-sm mb-4"
                style={{ color: colors.textSecondary }}
              >
                Create your first task to get started with project management
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      <AnimatePresence>
        {showTaskModal && (
          <TaskCreateModal
            projectId={projectId}
            newTask={newTask}
            setNewTask={setNewTask}
            duration={duration}
            projectMembers={projectMembers}
            csfs={csfs}
            loading={loading}
            errors={errors}
            setShowTaskModal={onCloseCreateModal || setInternalShowTaskModal}
            handleCreateTask={handleCreateTask}
            colors={colors}
          />
        )}
      </AnimatePresence>

      {/* Task Details Modal */}
      <AnimatePresence>
        {showTaskDetailsModal && selectedTaskDetails && (
          <TaskDetailsModal
            selectedTaskDetails={selectedTaskDetails}
            loading={loading}
            errors={errors}
            setShowTaskDetailsModal={setShowTaskDetailsModal}
            getPriorityColor={getTaskDetailsPriorityColor}
            getStatusColor={getTaskDetailsStatusColor}
            onTaskAction={handleTaskAction}
            colors={colors}
          />
        )}
      </AnimatePresence>

      {/* Denied Details Modal */}
      <AnimatePresence>
        {showDeniedModal && selectedModalTask && (
          <DeniedDetailsModal
            task={selectedModalTask}
            onClose={() => {
              setShowDeniedModal(false);
              setSelectedModalTask(null);
            }}
            onEdit={() => {
              setShowDeniedModal(false);
              handleEditFromModal(selectedModalTask);
            }}
            colors={colors}
          />
        )}
      </AnimatePresence>

      {/* Negotiation Details Modal */}
      <AnimatePresence>
        {showNegotiationModal && selectedModalTask && (
          <NegotiationDetailsModal
            task={selectedModalTask}
            onClose={() => {
              setShowNegotiationModal(false);
              setSelectedModalTask(null);
            }}
            onEdit={() => {
              setShowNegotiationModal(false);
              handleEditFromModal(selectedModalTask);
            }}
            colors={colors}
          />
        )}
      </AnimatePresence>

      {/* Edit Task Modal */}
      <AnimatePresence>
        {showEditModal && editingTask && (
          <TaskEditModal
            projectId={projectId}
            task={editingTask}
            projectMembers={projectMembers}
            csfs={csfs}
            onClose={() => {
              setShowEditModal(false);
              setEditingTask(null);
            }}
            onUpdate={handleTaskUpdate}
            isUpdating={isUpdatingTask}
            colors={colors}
          />
        )}
      </AnimatePresence>

      {/* Task Completion Trend */}
      {tasks.length > 0 && (
        <div
          className="rounded-xl p-5"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 4px 12px ${colors.shadow}`,
          }}
        >
          <h3
            className="text-sm font-semibold mb-4 uppercase tracking-wider"
            style={{ color: colors.textTertiary }}
          >
            Task Completion Trend
          </h3>
          <TaskCompletionTrend projectId={projectId} />
        </div>
      )}
    </div>
  );
};

export default TasksTab;