import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  CheckSquare,
  Eye,
  TrendingUp,
  User,
  Clock,
  RefreshCw,
  Plus,
} from "lucide-react";
import { toast } from "react-hot-toast";

// API service imports
import { getProjectTaskTargets, getallprojectmembers, getActiveProjectCharter } from "@/services/pis.service";
import {
  createTask,
  getAllProjectTasks,
  getTaskDetail,
  performTaskAction,
  getSubtasks,
} from "@/services/tms.service";
import { StudentProfileService } from "@/services/studentProfile.service";

// Import subcomponents
import TaskViews from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/taskViews";
import TaskCreateModal from "@/pages/ProjectLeader/Dashboard/TasksTab/taskCreateModal";
import TaskDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/index";
import TaskEditModal from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/taskEditModal";
import NegotiationDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/negotiationDetailsModal";
import { TasksPageSkeleton } from "@/components/skeleton";

// Interfaces
import {
  Task,
  CSF,
  ProjectMember,
  TaskModalData,
  GanttTask,
  ApiTask,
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
  projectId?: string;
  eventId?: string;
  teamId?: string;
  teamMembers?: any[];
  isHackathon?: boolean;
  isLeader?: boolean;
  onOpenCreateModal?: () => void;
  showTaskModal?: boolean;
  onCloseCreateModal?: () => void;
  initialOpenTaskId?: string | null;
  onInitialTaskOpened?: () => void;
}

const TasksTab: React.FC<TasksTabProps> = ({
  projectId: propProjectId,
  eventId,
  teamId,
  teamMembers,
  isHackathon = false,
  isLeader = true,
  showTaskModal: externalShowTaskModal,
  onCloseCreateModal,
  initialOpenTaskId,
  onInitialTaskOpened,
}) => {
  // Get project ID from route params or props, or fall back to teamId/eventId in hackathon mode
  const { projectId: routeProjectId } = useParams<{ projectId: string }>();
  const projectId = isHackathon
    ? (teamId || eventId || propProjectId || routeProjectId)
    : (propProjectId || routeProjectId);

  // Harmonious color palette matching the rest of the app
  const colors = {
    primary: "#993300",
    primaryLight: "#CC4400",
    primaryDark: "#662200",
    secondary: "#DDBB99",
    tertiary: "#EEDDCC",
    background: "#FAF7F5",
    surface: "#FFFFFF",
    cardBg: "#FDFCFB",
    textPrimary: "#2B1A12",
    textSecondary: "#5E4B42",
    textTertiary: "#9C857B",
    textLight: "#C8B7B0",
    statusAssigned: "#E3C565",
    statusInProgress: "#8FA4B3",
    statusUnderReview: "#D99B82",
    statusCompleted: "#10B981",
    priorityHigh: "#CC4433",
    priorityMedium: "#DD9933",
    priorityLow: "#88AA77",
    accentWarm: "#CC4400",
    accentCool: "#9C857B",
    success: "#10B981",
    warning: "#BDB76B",
    danger: "#EF4444",
    info: "#3B82F6",
    accepted: "#FA9D5A",
    border: "rgba(153, 51, 0, 0.12)",
    divider: "rgba(153, 51, 0, 0.06)",
    shadow: "rgba(0, 0, 0, 0.03)",
    shadowStrong: "rgba(0, 0, 0, 0.08)",
    highlight: "rgba(250, 247, 245, 0.6)",
    gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)",
    gradientSecondary: "linear-gradient(135deg, #CC4400, #FF6600)",
    warmBrown: "#DDBB99",
    deepGreen: "#558833",
  };

  const [tasks, setTasks] = useState<Task[]>([]);
  const today = new Date().toISOString().split("T")[0];
  const [projectMembers, setProjectMembers] = useState<ProjectMember[]>([]);
  const [csfs, setCsfs] = useState<CSF[]>([]);
  const [taskTargets, setTaskTargets] = useState<any[]>([]);
  const [activeView, setActiveView] = useState<"kanban" | "gantt">("kanban");
  const [activeCharter, setActiveCharter] = useState<any>(null);
  const [internalShowTaskModal, setInternalShowTaskModal] = useState<boolean>(false);
  const [showTaskDetailsModal, setShowTaskDetailsModal] = useState<boolean>(false);
  const [selectedTaskDetails, setSelectedTaskDetails] = useState<TaskDetails | null>(null);
  const [showNegotiationModal, setShowNegotiationModal] = useState<boolean>(false);
  const [selectedNegotiationTask, setSelectedNegotiationTask] = useState<any | null>(null);

  // State for Edit Modal
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isUpdatingTask, setIsUpdatingTask] = useState<boolean>(false);

  const resolvedTasks = React.useMemo(() => {
    if (!tasks.length) return [];

    return tasks.map((task) => {
      const assigneeNames = task.assigneeIds
        ?.map((id) => {
          const cleanId = String(id || "").toLowerCase().replace(/^leader-/, "");
          let member = projectMembers.find(
            (m) => String(m.id || "").toLowerCase().replace(/^leader-/, "") === cleanId,
          );
          if (!member && isHackathon && teamMembers) {
            const rawTm = teamMembers.find((tm: any) => {
              const tmId = String(tm.iam_user_id || tm.user_id || tm.User?.id || tm.id || '').toLowerCase().replace(/^leader-/, '');
              return tmId === cleanId;
            });
            if (rawTm) {
              const tmName = rawTm.display_name || rawTm.name || rawTm.displayName || rawTm.User?.display_name || rawTm.User?.name;
              if (tmName) return tmName;
            }
          }
          return member?.name;
        })
        .filter(Boolean) as string[];

      return {
        ...task,
        assignee: assigneeNames.length
          ? assigneeNames.length > 1
            ? `${assigneeNames[0]} +${assigneeNames.length - 1} others`
            : assigneeNames[0]
          : task.assignee || "Unassigned",
      };
    });
  }, [tasks, projectMembers, isHackathon, teamMembers]);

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
      if (action === "update-status") {
        await fetchTasks();
        if (
          selectedTaskDetails?.id === taskId ||
          selectedTaskDetails?._id === taskId
        ) {
          await handleTaskClick(taskId);
        }
        return;
      }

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
      const response = await getAllProjectTasks(projectId, {
        context: isHackathon ? "EVENT" : "PIS",
        eventId: isHackathon ? eventId : undefined,
        teamId: isHackathon ? (teamId || projectId) : undefined,
      });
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
        (task: ApiTask) => task.level === 0 || task.level == null || !task.parentTaskId,
      );

      const formattedTasks: Task[] = parentTasksOnly.map((task: ApiTask) => {
        const taskId = task.id || task._id || `task-${Date.now()}`;
        const taskTitle = task.title || task.name || "Unnamed Task";
        const taskStatus = (() => {
          const rawStatus = task.status?.toLowerCase().replace(/_/g, "-") || "assigned";

          if (rawStatus === "rejected") return "rejected";
          if (rawStatus === "negotiation") return "negotiation";
          if (rawStatus === "blocked") return "blocked";
          if (rawStatus === "blocker-pending-approval") return "blocked";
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

        const target = (task as any).target;
        let csfId = "";
        let kraId = "";
        let subKraId = "";

        if (target) {
          csfId = target.csfId || "";
          if (target.type === "SUB_KRA") {
            subKraId = target.id;
            kraId = target.parentId || "";
          } else if (target.type === "KRA") {
            kraId = target.id;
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
          csfId: csfId,
          csfName: target?.csfObjective || "",
          kraId: kraId,
          subKraId: subKraId,
          targetId: task.targetId || target?.id || "",
          targetType: task.targetType || target?.type || "",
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
  }, [projectId, today]);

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
    if (!projectId || isHackathon) {
      setCsfs([]);
      setTaskTargets([]);
      return;
    }

    setLoading((prev) => ({ ...prev, csfs: true }));
    setErrors((prev) => ({ ...prev, csfs: "" }));

    try {
      const targetsArray = await getProjectTaskTargets(projectId);
      setTaskTargets(targetsArray || []);

      const formattedCSFs = Array.from(
        new Map(
          targetsArray
            .filter((t: any) => t.csfId)
            .map((t: any) => [t.csfId, { id: t.csfId, name: t.csfObjective || "Unnamed CSF" }])
        ).values()
      ).map((item: any) => ({
        id: item.id,
        name: item.name,
        description: "",
        category: "Project CSF"
      }));

      setCsfs(formattedCSFs);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch task targets";
      setErrors((prev) => ({ ...prev, csfs: errorMessage }));
      setTaskTargets([]);
      setCsfs([]);
    } finally {
      setLoading((prev) => ({ ...prev, csfs: false }));
    }
  }, [projectId, isHackathon]);

  const fetchProjectMembers = useCallback(async () => {
    if (isHackathon) {
      if (teamMembers && teamMembers.length > 0) {
        const initialMembers: ProjectMember[] = teamMembers
          .map((member: any) => {
            const rawId = member.iam_user_id || member.user_id || member.User?.id || member.User?.iam_user_id || member.id;
            const userId = String(rawId || "").replace(/^leader-/, "");
            if (!userId) return null;

            const displayName =
              member.display_name ||
              member.displayName ||
              member.name ||
              member.full_name ||
              member.fullName ||
              member.User?.display_name ||
              member.User?.displayName ||
              member.User?.name ||
              member.User?.username ||
              member.username ||
              member.User?.full_name ||
              member.User?.fullName ||
              member.user?.name ||
              member.user?.display_name ||
              member.invitee_name ||
              member.inviteeName ||
              (member.email ? member.email.split("@")[0] : null) ||
              (member.User?.email ? member.User.email.split("@")[0] : null) ||
              (member.user?.email ? member.user.email.split("@")[0] : null) ||
              (member.is_leader ? "Team Leader" : `Member-${String(userId).substring(0, 4)}`);

            return {
              id: String(userId),
              name: displayName,
              role: member.role || (member.is_leader ? "Team Lead" : "Team Member"),
              avatar: displayName.substring(0, 2).toUpperCase(),
              category: (member.role?.includes("mentor") || member.role?.includes("advisor")) ? "MENTORSHIP_AND_ADVISORY" : "STUDENT_MEMBER",
            };
          })
          .filter(Boolean) as ProjectMember[];

        setProjectMembers(initialMembers);

        // Background resolve for any members with generic fallback names
        const needsLookup = initialMembers.filter((m) => m.name.startsWith("Member-"));
        if (needsLookup.length > 0) {
          Promise.all(
            needsLookup.map(async (m) => {
              try {
                const profile = await StudentProfileService.getProfileById(m.id);
                if (profile && (profile.display_name || profile.name || profile.username)) {
                  return { id: m.id, name: profile.display_name || profile.name || profile.username };
                }
              } catch {}
              return null;
            })
          ).then((resolved) => {
            const updates = resolved.filter(Boolean) as { id: string; name: string }[];
            if (updates.length > 0) {
              setProjectMembers((prev) =>
                prev.map((pm) => {
                  const match = updates.find((u) => u.id === pm.id);
                  return match
                    ? { ...pm, name: match.name, avatar: match.name.substring(0, 2).toUpperCase() }
                    : pm;
                })
              );
            }
          });
        }
      } else {
        setProjectMembers([]);
      }
      return;
    }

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
            role: member.role || (member.projectRole === "LEADER" ? "Team Lead" : "Team Member"),
            avatar: displayName.substring(0, 2).toUpperCase(),
            category: member.category,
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
  }, [projectId, isHackathon, teamMembers]);

  // Keep members in sync if teamMembers prop changes
  useEffect(() => {
    if (isHackathon && teamMembers && teamMembers.length > 0) {
      fetchProjectMembers();
    }
  }, [isHackathon, teamMembers, fetchProjectMembers]);

  const fetchActiveCharter = useCallback(async () => {
    if (!projectId || isHackathon) return;
    try {
      const res = await getActiveProjectCharter(projectId);
      if (res.data?.charter) {
        setActiveCharter(res.data.charter);
      }
    } catch (error) {
      console.error("Failed to fetch active charter in tasks:", error);
    }
  }, [projectId, isHackathon]);

  const fetchAllData = useCallback(async () => {
    await fetchProjectMembers();
    await Promise.all([
      fetchTasks(),
      fetchCSFs(),
      fetchActiveCharter(),
    ]);
  }, [projectId, fetchTasks, fetchCSFs, fetchActiveCharter, fetchProjectMembers]);

  useEffect(() => {
    if (projectId) {
      fetchAllData();
    } else {
      toast.error("Unable to load project data. Please check the URL.");
    }
  }, [projectId, fetchAllData]);

  // Auto-open task details modal when initialOpenTaskId is provided (from Overview tab)
  useEffect(() => {
    if (initialOpenTaskId && !loading.tasks && !loading.members) {
      handleTaskClick(initialOpenTaskId);
      if (onInitialTaskOpened) {
        onInitialTaskOpened();
      }
    }
  }, [initialOpenTaskId, loading.tasks, loading.members]);

  const handleCreateTask = async (taskData: TaskModalData, taskDuration: number): Promise<void> => {
    if (!projectId) {
      toast.error("Project ID is missing. Cannot create task.");
      return;
    }

    if (!taskData.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    if (!taskData.assigneeIds || taskData.assigneeIds.length === 0) {
      toast.error("Please select at least one assignee");
      return;
    }

    if (!taskData.startDate || !taskData.deadline) {
      toast.error("Start and end dates are required");
      return;
    }

    setLoading((prev) => ({ ...prev, creatingTask: true }));
    setErrors((prev) => ({ ...prev, createTask: "" }));

    try {
      const expectedOutcomeArray = Array.isArray(taskData.expectedOutcome)
        ? taskData.expectedOutcome
        : [taskData.expectedOutcome];

      let resolvedCsfId = "";
      if (taskData.targetId && taskTargets.length) {
        const target = taskTargets.find(t => t.id === taskData.targetId && t.type === taskData.targetType);
        if (target) {
          resolvedCsfId = target.csfId || "";
        }
      }

      const payload = {
        title: taskData.title,
        description: taskData.description,
        expectedOutcome: expectedOutcomeArray,
        priority: taskData.priority.toUpperCase(),
        assigneeIds: taskData.assigneeIds,
        startDate: taskData.startDate,
        deadline: taskData.deadline,
        targetId: isHackathon ? (taskData.targetId || null) : taskData.targetId,
        targetType: isHackathon ? (taskData.targetType || null) : taskData.targetType,
        csfId: isHackathon ? null : resolvedCsfId,
        projectId: projectId,
        eventId: isHackathon ? (eventId || null) : undefined,
        teamId: isHackathon ? (teamId || projectId || null) : undefined,
        context: isHackathon ? "EVENT" : "PIS",
        status: "ASSIGNED",
        duration: taskDuration,
      };

      const response = (await createTask(payload)) as ApiResponse;

      if (response.data) {
        const rawCreated = response.data as Record<string, unknown>;
        const createdTask = (rawCreated.data || rawCreated.task || rawCreated) as Record<string, unknown>;

        const memberMap = new Map(
          projectMembers.map((m) => [m.id, m.name || m.username || m.email])
        );

        const assigneeNames = (taskData.assigneeIds || [])
          .map((id) => memberMap.get(id))
          .filter(Boolean)
          .join(", ");

        const displayAssignee = assigneeNames || "Unassigned";

        const taskExpectedOutcome: string[] = (() => {
          if (Array.isArray(createdTask.expectedOutcome)) {
            return createdTask.expectedOutcome as string[];
          } else if (typeof createdTask.expectedOutcome === "string") {
            return [createdTask.expectedOutcome];
          } else if (Array.isArray(taskData.expectedOutcome)) {
            return taskData.expectedOutcome;
          }
          return [];
        })();

        const taskId = (createdTask.id || createdTask._id || `task-${Date.now()}`) as string;
        const taskTitle = (createdTask.title || createdTask.name || taskData.title) as string;

        const selectedTarget = taskTargets.find(
          (t) => t.id === taskData.targetId && t.type === taskData.targetType
        );
        let csfId = "";
        let kraId = "";
        let subKraId = "";
        if (selectedTarget) {
          csfId = selectedTarget.csfId || "";
          if (selectedTarget.type === "SUB_KRA") {
            subKraId = selectedTarget.id;
            kraId = selectedTarget.parentId || "";
          } else if (selectedTarget.type === "KRA") {
            kraId = selectedTarget.id;
          }
        }

        const newTaskItem: Task = {
          id: taskId,
          title: taskTitle,
          description: (createdTask.description ||
            taskData.description) as string,
          expectedOutcome: taskExpectedOutcome,
          status: "assigned",
          priority: taskData.priority,
          assignee: displayAssignee,
          assigneeIds: taskData.assigneeIds,
          startDate: taskData.startDate,
          deadline: taskData.deadline,
          duration: taskDuration,
          csfId: csfId,
          csfName: selectedTarget?.csfObjective || "",
          kraId: kraId,
          subKraId: subKraId,
          targetId: taskData.targetId,
          targetType: taskData.targetType,
          createdAt: new Date().toISOString().split("T")[0],
          tags: [],
        };

        setTasks((prev) => [...prev, newTaskItem]);
        await fetchTasks();
        toast.success("Task created successfully!");
        if (onCloseCreateModal) {
          onCloseCreateModal();
        } else {
          setInternalShowTaskModal(false);
        }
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

  const convertBackendToFrontendStatus = (
    backendStatus: string,
  ): TaskDetails["status"] => {
    const statusMap: Record<string, TaskDetails["status"]> = {
      ASSIGNED: "not-started",
      ACCEPTED: "not-started",
      IN_PROGRESS: "in-progress",
      UNDER_REVIEW: "blocked",
      COMPLETED: "completed",
      BLOCKED: "blocked",
      BLOCKER_PENDING_APPROVAL: "blocked",
      NEGOTIATION: "negotiation",
    };
    return statusMap[backendStatus] || "not-started";
  };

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

  // DENIED and NEGOTIATION tasks are handled by StatusTabViews component
  const handleTaskClick = async (taskId: string): Promise<void> => {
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
        const frontendStatus = convertBackendToFrontendStatus(backendStatus);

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
            console.error("Error fetching subtasks:", error);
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
          blockReason: (taskData.blockReason || taskData.negotiationReason || taskData.reason || (taskData as any).negotiation?.reason || (taskData as any).negotiation?.blockReason) as string,
          suggestedDeadline: (taskData.suggestedDeadline || taskData.proposedDeadline || taskData.deadline || (taskData as any).negotiation?.proposedDeadline || (taskData as any).negotiation?.suggestedDeadline) as string,
          blockDetails: (taskData.blockDetails || taskData.details || taskData.negotiationDetails || (taskData as any).negotiation?.details || (taskData as any).negotiation?.blockDetails) as string,
          blockType: (taskData.blockType || taskData.blockerType) as string,
          proposedDeadline: taskData.proposedDeadline as string,
          negotiationReason: (taskData.negotiationReason || (taskData as any).negotiation?.reason) as string,
          negotiationDetails: (taskData.negotiationDetails || (taskData as any).negotiation?.details) as string,
        };

        if (backendStatus === "NEGOTIATION") {
          setSelectedNegotiationTask(taskDetails);
          setShowNegotiationModal(true);
        } else {
          setSelectedTaskDetails(taskDetails);
          setShowTaskDetailsModal(true);
        }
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
        if (task.status === "negotiation") {
          setSelectedNegotiationTask(fallbackDetails);
          setShowNegotiationModal(true);
        } else {
          setSelectedTaskDetails(fallbackDetails);
          setShowTaskDetailsModal(true);
        }
      }
    } finally {
      setLoading((prev) => ({ ...prev, taskDetails: false }));
    }
  };

  const handleTaskUpdate = async (_updatedTask: Task) => {
    setIsUpdatingTask(true);
    try {
      toast.success("Task updated successfully!");
      await fetchTasks();
      setShowEditModal(false);
      setEditingTask(null);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update task";
      toast.error(errorMessage);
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
        return colors.accepted;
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
        return colors.warning;
      case "rejected":
        return colors.danger;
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
        return <CheckSquare size={14} style={{ color: colors.accepted }} />;
      case "in-progress":
        return <TrendingUp size={14} style={{ color: colors.statusInProgress }} />;
      case "submitted":
        return <CheckSquare size={14} style={{ color: colors.info }} />;
      case "under-review":
        return <Eye size={14} style={{ color: colors.statusUnderReview }} />;
      case "completed":
        return <CheckCircle size={14} style={{ color: colors.statusCompleted }} />;
      case "blocked":
        return <AlertTriangle size={14} style={{ color: colors.danger }} />;
      case "blocker-pending":
        return <Clock size={14} style={{ color: colors.warning }} />;
      case "negotiation":
        return <RefreshCw size={14} style={{ color: colors.warning }} />;
      case "rejected":
        return <AlertCircle size={14} style={{ color: colors.danger }} />;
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
    if (!status) return colors.textTertiary;
    const normalized = status.toLowerCase().replace(/_/g, "-");
    switch (normalized) {
      case "not-started":
      case "assigned":
        return colors.statusAssigned;
      case "accepted":
        return colors.accepted;
      case "in-progress":
        return colors.statusInProgress;
      case "under-review":
      case "ready-for-review":
      case "submitted":
        return colors.statusUnderReview;
      case "negotiation":
        return colors.warning;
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
      {loading.tasks && tasks.length === 0 && <TasksPageSkeleton />}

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

      {/* View Switcher Header */}
      {!loading.tasks && !errors.tasks && (
        <div className="flex justify-between items-center bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-[#B8A790]/25 p-4 flex-wrap gap-4 mb-2">
          <div>
            <h2 className="text-base font-bold text-[#1B4332]">Task Workspace</h2>
            <p className="text-[11px] text-gray-500">Track and coordinate sprint execution tasks.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-gray-100 p-1 rounded-xl flex gap-1 border border-gray-200">
              <button
                onClick={() => setActiveView("kanban")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeView === "kanban"
                    ? "bg-white text-[#2D6A4F] shadow-sm border border-gray-250/20"
                    : "text-gray-500 hover:text-gray-755"
                  }`}
              >
                Kanban Board
              </button>
              <button
                onClick={() => setActiveView("gantt")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeView === "gantt"
                    ? "bg-white text-[#2D6A4F] shadow-sm border border-gray-250/20"
                    : "text-gray-500 hover:text-gray-755"
                  }`}
              >
                Hierarchical Gantt
              </button>
            </div>
            <button
              onClick={fetchAllData}
              disabled={loading.tasks}
              className="p-2 bg-white hover:bg-gray-50 border border-gray-250/40 rounded-xl text-gray-600 transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-sm"
            >
              <RefreshCw size={12} className={loading.tasks ? "animate-spin" : ""} />
              <span className="text-xs font-bold hidden sm:inline">Refresh</span>
            </button>
            {isLeader && (
              <button
                type="button"
                onClick={() => setInternalShowTaskModal(true)}
                className="px-4 py-2 bg-[#1B4332] hover:bg-[#123124] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus size={14} className="stroke-[3]" />
                <span>Create Task</span>
              </button>
            )}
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
            taskTargets={taskTargets}
            handleTaskClick={handleTaskClick}
            getPriorityColor={getPriorityColor}
            getStatusColor={getStatusColor}
            getStatusIcon={getStatusIcon}
            ganttTasks={ganttTasks}
            loading={loading.tasks}
            errors={errors}
            fetchTasks={fetchTasks}
            colors={colors}
            activeCharter={activeCharter}
          />
        </AnimatePresence>
      )}

      {/* Create Task Modal */}
      <AnimatePresence>
        {showTaskModal && (
          <TaskCreateModal
            projectId={projectId}
            projectMembers={projectMembers}
            csfs={csfs}
            taskTargets={taskTargets}
            activeCharter={activeCharter}
            loading={loading}
            errors={errors}
            setShowTaskModal={onCloseCreateModal || setInternalShowTaskModal}
            handleCreateTask={handleCreateTask}
            colors={colors}
            isHackathon={isHackathon}
            eventId={eventId}
            teamId={teamId}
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

      {/* Negotiation Details Modal */}
      <AnimatePresence>
        {showNegotiationModal && selectedNegotiationTask && (
          <NegotiationDetailsModal
            task={selectedNegotiationTask}
            onClose={() => {
              setShowNegotiationModal(false);
              setSelectedNegotiationTask(null);
            }}
            onEdit={() => {
              setShowNegotiationModal(false);
              setEditingTask(selectedNegotiationTask);
              setShowEditModal(true);
            }}
            colors={colors}
            projectId={projectId}
            projectMembers={projectMembers}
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
            taskTargets={taskTargets}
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
    </div>
  );
};

export default TasksTab;