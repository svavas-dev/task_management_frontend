// @/services/tms.service.ts
import { tmsClient } from "./tmsclient";

// ==============================
// TASK MANAGEMENT APIs
// ==============================

/**
 * Create Task
 * POST /api/tasks
 */
export const createTask = (payload: any) => {
  return tmsClient.post(`/tasks`, payload);
};

const isEventContext = (options?: any): boolean => {
  if (options?.context === "EVENT" || options?.isHackathon) return true;
  if (typeof window !== "undefined" && window.location.pathname.includes("/events")) return true;
  return false;
};

/**
 * Leader: Get all tasks in project
 * GET /api/tasks/project/:projectId/all (PIS) OR /api/tasks/event/team/:teamId/all (EVENT)
 */
export const getAllProjectTasks = async (
  projectId: string,
  options?: { context?: string; eventId?: string; teamId?: string; isHackathon?: boolean }
) => {
  try {
    const isEvent = isEventContext(options);
    const targetTeamId = options?.teamId || projectId;
    const url = isEvent
      ? `/tasks/event/team/${targetTeamId}/all`
      : `/tasks/project/${projectId}/all`;

    const params: any = {};
    if (options?.eventId) params.eventId = options.eventId;

    const response = await tmsClient.get(url, {
      params,
      headers: isEvent ? { "x-context": "EVENT" } : {},
    });
    return response;
  } catch (error) {
    console.error("Failed to fetch tasks:", error);
    // Return empty data structure to prevent frontend crash
    return { data: { data: [] } };
  }
};

/**
 * Member: Get tasks assigned to me
 * GET /api/tasks/project/:projectId/my (PIS) OR /api/tasks/event/team/:teamId/my (EVENT)
 */
export const getMyTasks = (projectId: string, options?: any) => {
  const isEvent = isEventContext(options);
  const targetTeamId = options?.teamId || projectId;
  const url = isEvent
    ? `/tasks/event/team/${targetTeamId}/my`
    : `/tasks/project/${projectId}/my`;
  return tmsClient.get(url);
};
/** */
export const getMypersonalTasks = ()=> {
  return tmsClient.get(`/tasks/my`);
};

/**
 * Get tasks by status (Kanban columns)
 * GET /api/tasks/project/:projectId/status/:status (PIS) OR /api/tasks/event/team/:teamId/status/:status (EVENT)
 */
export const getTasksByStatus = (projectId: string, status: string, options?: any) => {
  const isEvent = isEventContext(options);
  const targetTeamId = options?.teamId || projectId;
  const url = isEvent
    ? `/tasks/event/team/${targetTeamId}/status/${status}`
    : `/tasks/project/${projectId}/status/${status}`;
  return tmsClient.get(url);
};

export const getTaskdropdown = (projectId: string, options?: any) => {
  const isEvent = isEventContext(options);
  const targetTeamId = options?.teamId || projectId;
  const url = isEvent
    ? `/tasks/event/team/${targetTeamId}/dropdown`
    : `/tasks/project/${projectId}/dropdown`;
  return tmsClient.get(url);
};

export const getPendingBlockers = async (projectId: string, options?: any) => {
  try {
    const isEvent = isEventContext(options);
    const targetTeamId = options?.teamId || projectId;
    const url = isEvent
      ? `/tasks/event/team/${targetTeamId}/blockers/pending`
      : `/tasks/project/${projectId}/blockers/pending`;
    return await tmsClient.get(url, {
      headers: isEvent ? { "x-context": "EVENT" } : {},
    });
  } catch {
    return { data: { data: [] } };
  }
};

export const getActiveBlockers = async (projectId: string, options?: any) => {
  try {
    const isEvent = isEventContext(options);
    const targetTeamId = options?.teamId || projectId;
    const url = isEvent
      ? `/tasks/event/team/${targetTeamId}/blockers/active`
      : `/tasks/project/${projectId}/blockers/active`;
    return await tmsClient.get(url, {
      headers: isEvent ? { "x-context": "EVENT" } : {},
    });
  } catch {
    return { data: { data: [] } };
  }
};

export const getBlockersummary = async (projectId: string, options?: any) => {
  try {
    const isEvent = isEventContext(options);
    const targetTeamId = options?.teamId || projectId;
    const url = isEvent
      ? `/tasks/event/team/${targetTeamId}/blockers/summary`
      : `/tasks/project/${projectId}/blockers/summary`;
    return await tmsClient.get(url, {
      headers: isEvent ? { "x-context": "EVENT" } : {},
    });
  } catch {
    return { data: { data: {} } };
  }
};

export const getMemberPerformance = (projectId: string, userId: string) => {
  const url = `/tasks/kpi/project/${projectId}/users/${userId}/performance`;
  return tmsClient.get(url);
};
/**
 * Task Detail (card click)
 * GET /api/tasks/:taskId
 */
export const getTaskDetail = (taskId: string) => {
  return tmsClient.get(`/tasks/detail/${taskId}`);
};

export const performTaskAction = (
  taskId: string,
  action: string,
  payload?: any
) => {
  // Harmonize payload field names to be fully compatible with backend schema expectations
  if (payload && typeof payload === "object") {
    // 1. blockerType <-> blockType
    if (payload.blockerType && !payload.blockType) {
      payload.blockType = payload.blockerType;
    } else if (payload.blockType && !payload.blockerType) {
      payload.blockerType = payload.blockType;
    }

    // 2. missingRequirements <-> missingRequirementsList
    if (payload.missingRequirements && !payload.missingRequirementsList) {
      payload.missingRequirementsList = payload.missingRequirements;
    } else if (payload.missingRequirementsList && !payload.missingRequirements) {
      payload.missingRequirements = payload.missingRequirementsList;
    }

    // 3. proposedDeadline <-> suggestedDeadline
    if (payload.proposedDeadline && !payload.suggestedDeadline) {
      payload.suggestedDeadline = payload.proposedDeadline;
    } else if (payload.suggestedDeadline && !payload.proposedDeadline) {
      payload.proposedDeadline = payload.suggestedDeadline;
    }

    // 4. reason <-> blockReason
    if (payload.reason && !payload.blockReason) {
      payload.blockReason = payload.reason;
    } else if (payload.blockReason && !payload.reason) {
      payload.reason = payload.blockReason;
    }

    // 5. details <-> blockDetails
    if (payload.details && !payload.blockDetails) {
      payload.blockDetails = payload.details;
    } else if (payload.blockDetails && !payload.details) {
      payload.details = payload.blockDetails;
    }
  }

  // 🔥 If submitting work, use FormData
  if (action === "SUBMIT_WORK") {
    const formData = new FormData();

    formData.append("action", action);
    formData.append("workDescription", payload.workDescription);

    if (payload.attachments && payload.attachments.length > 0) {
      payload.attachments.forEach((file: File) => {
        formData.append("attachments", file);
      });
    }

    return tmsClient.post(`/tasks/${taskId}/action`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  }

  // If payload contains attachments, use FormData
  if (payload && payload.attachments && payload.attachments.length > 0) {
    const formData = new FormData();
    formData.append("action", action);

    // Append payload fields both flat and stringified to be fully compatible with any backend parser setup
    const payloadCopy = { ...payload };
    delete payloadCopy.attachments;
    delete payloadCopy.action; // Prevent duplicate action field in FormData which turns it into an array

    formData.append("payload", JSON.stringify(payloadCopy));

    Object.keys(payloadCopy).forEach((key) => {
      if (payloadCopy[key] !== undefined && payloadCopy[key] !== null) {
        const val = typeof payloadCopy[key] === "object" ? JSON.stringify(payloadCopy[key]) : String(payloadCopy[key]);
        formData.append(key, val);
        formData.append(`payload[${key}]`, val); // Support nested bracket notation
      }
    });

    payload.attachments.forEach((file: File) => {
      formData.append("attachments", file);
    });

    return tmsClient.post(`/tasks/${taskId}/action`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  }

  // Normal actions
  const cleanPayload = { ...payload };
  delete cleanPayload.action;

  return tmsClient.post(`/tasks/${taskId}/action`, { 
    action, 
    payload: cleanPayload, 
    ...(cleanPayload || {}) 
  });
};

export const uploadTaskAttachment = (taskId: string, file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  return tmsClient.post(`/tasks/${taskId}/attachments`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getTaskAttachments = (taskId: string) => {
  return tmsClient.get(`/tasks/${taskId}/attachments`);
};

export const deleteTaskAttachment = (taskId: string, fileId: string) => {
  return tmsClient.delete(`/tasks/${taskId}/attachments/${fileId}`);
};

export const addTaskComment = (taskId: string, message: string) => {
  return tmsClient.post(`/tasks/${taskId}/comments`, { message });
};

export const getTaskComments = (taskId: string) => {
  return tmsClient.get(`/tasks/${taskId}/comments`);
};

export const getSubtasks = (taskId: string) => {
  return tmsClient.get(`/tasks/${taskId}/subtasks`);
};

/**
 * Convert Expected Outcome into Subtask
 * POST /api/tasks/:taskId/outcomes/:index/convert
 */
export const convertOutcomeToSubtask = (taskId: string, index: number) => {
  return tmsClient.post(`/tasks/${taskId}/outcomes/${index}/convert`, {});
};

/**
 * Get all submissions for a task
 * GET /api/tasks/:taskId/submissions
 */
export const getTaskSubmissions = (taskId: string) => {
  return tmsClient.get(`/tasks/${taskId}/submissions`);
};

/**
 * Get single submission details
 * GET /api/tasks/:taskId/submissions/:submissionId
 */
export const getSingleSubmission = (
  taskId: string,
  submissionId: string
) => {
  return tmsClient.get(`/tasks/${taskId}/submissions/${submissionId}`);
};

/**
 * Project Task Completion Trend (Last 6 Weeks)
 * GET /api/projects/:projectId/task-trend
 */
export const getProjectTaskTrend = async (projectId: string) => {
  try {
    const response = await tmsClient.get(`/tasks/projects/${projectId}/task-trend`);
    return response;
  } catch (error) {
    console.error("Failed to fetch project task trend:", error);

    // Prevent frontend crash
    return {
      data: {
        success: false,
        data: {
          total: [],
          completed: [],
        },
      },
    };
  }
};

/**
 * Upcoming Milestones (Tasks due in next 5 days)
 * GET /api/tasks/upcoming-milestones
 */
export const getUpcomingMilestones = async (projectId: string, options?: any) => {
  try {
    const isEvent = isEventContext(options);
    const targetTeamId = options?.teamId || projectId;
    const url = isEvent
      ? `/tasks/event/team/${targetTeamId}/upcoming`
      : `/tasks/upcoming/${projectId}`;

    const response = await tmsClient.get(url, {
      headers: isEvent ? { "x-context": "EVENT" } : {},
    });

    return response;
  } catch (error) {
    console.error(
      "Failed to fetch upcoming milestones:",
      error
    );

    return {
      data: {
        success: false,
        data: [],
      },
    };
  }
};

/**
 * Get Task Rejections
 * GET /api/tasks/:taskId/rejections
 */
export const getTaskRejections = (taskId: string) => {
  return tmsClient.get(`/tasks/${taskId}/rejections`);
};

/**
 * Get Task Negotiations
 * GET /api/tasks/:taskId/negotiations
 */
export const getTaskNegotiations = (taskId: string) => {
  return tmsClient.get(`/tasks/${taskId}/negotiations`);
};

/**
 * Edit Task
 * PUT /api/tasks/:taskId
 */
export const editTask = (taskId: string, updates: any) => {
  return tmsClient.put(`/tasks/${taskId}`, updates);
};

export const getTaskVersions = (taskId: string) => {
  return tmsClient.get(`/tasks/${taskId}/versions`);
};

/**
 * Get Task Activity Logs
 * GET /api/tasks/:id/activity
 */
export const getTaskActivity = async (taskId: string) => {
  try {
    const response = await tmsClient.get(`/tasks/${taskId}/activity`);
    return response;
  } catch (error) {
    console.error("Failed to fetch task activity:", error);

    return {
      data: {
        success: false,
        data: [],
      },
    };
  }
};

export const getProjectActivity = async (
  projectId: string,
  limit?: number
) => {
  try {
    const response = await tmsClient.get(`/tasks/projects/${projectId}/activity`, {
      params: limit ? { limit } : {},
    });
    return response;
  } catch (error) {
    console.error("Failed to fetch project activity:", error);

    return {
      data: {
        success: false,
        data: [],
      },
    };
  }
};

/**
 * Project Progress (Weighted by CSFs)
 * GET /api/projects/:projectId/progress
 */
export const getProjectProgress = async (projectId: string) => {
  try {
    const response = await tmsClient.get(
      `/tasks/${projectId}/progress`
    );
    return response;
  } catch (error) {
    console.error("Failed to fetch project progress:", error);

    // Prevent dashboard crash
    return {
      data: {
        overallProgress: 0,
        csfBreakdown: [],
      },
    };
  }
};


// ==============================
// ANALYTICS APIs
// Mounted at /analytics
// ==============================

/* =====================================================
   1️⃣ WORKFLOW HEALTH
===================================================== */

export const getTaskStateDistribution = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/workflow/state-distribution`
  );
};

export const getWorkflowFunnel = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/workflow/funnel`
  );
};

export const getExecutionEfficiency = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/workflow/execution-efficiency`
  );
};

/* =====================================================
   2️⃣ BLOCKER ANALYTICS
===================================================== */

export const getBlockerTypeDistribution = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/blockers/distribution`
  );
};

export const getAverageBlockResolutionTime = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/blockers/resolution-time`
  );
};

export const getCriticalBlockingTasks = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/blockers/critical`
  );
};

export const getMissingRequirementAnalytics = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/blockers/missing-requirements`
  );
};

/* =====================================================
   3️⃣ TEAM PERFORMANCE
===================================================== */

export const getAverageAcceptanceTime = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/team/acceptance-speed`
  );
};

export const getAverageStartDelay = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/team/start-delay`
  );
};

export const getReworkRate = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/team/rework-rate`
  );
};

export const getNegotiationFrequency = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/team/negotiations`
  );
};

/* =====================================================
   4️⃣ RISK ANALYTICS
===================================================== */

export const getProjectRiskHeatmap = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/risk/heatmap`
  );
};

/* =====================================================
   5️⃣ DEPENDENCY ANALYTICS
===================================================== */

export const getDependencyDepths = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/dependencies/depth`
  );
};

export const getCascadeRisk = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/dependencies/cascade-risk`
  );
};

/* =====================================================
   6️⃣ TIMELINE ANALYTICS
===================================================== */

export const getProjectTimelineVariance = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/timeline/variance`
  );
};

export const getTotalBlockedTime = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/timeline/blocked-time`
  );
};

/* =====================================================
   7️⃣ SUBTASK ANALYTICS
===================================================== */

export const getOutcomeCompletionAccuracy = (
  parentTaskId: string
) => {
  return tmsClient.get(
    `/analytics/subtasks/${parentTaskId}/completion-accuracy`
  );
};

export const getOutcomeGranularity = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/subtasks/granularity`
  );
};

/* =====================================================
   8️⃣ STUDENT PROJECT ANALYTICS
===================================================== */

export const getWorkloadDistribution = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/student/workload`
  );
};

export const getInactiveMembers = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/student/ghost-contributors`
  );
};

export const getLastMinuteSubmissions = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/student/last-minute-submissions`
  );
};

/* =====================================================
   9️⃣ MASTER DASHBOARD
===================================================== */

export const getFullProjectAnalytics = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/dashboard`
  );
};

export const downloadTaskAttachment = async (
  taskId: string,
  fileId: string
) => {
  try {
    const response = await tmsClient.get(
      `/tasks/${taskId}/attachments/${fileId}/download`,
      {
        responseType: "blob",
      }
    );

    return response;
  } catch (error) {
    console.error("Failed to download attachment:", error);
    throw error;
  }
};

export const downloadSubmission = async (
  taskId: string,
  submissionId: string
) => {
  try {
    const response = await tmsClient.get(
      `/tasks/${taskId}/submissions/${submissionId}/download`,
      {
        responseType: "blob",
      }
    );

    return response;
  } catch (error) {
    console.error("Failed to download submission:", error);
    throw error;
  }
};

export const getProjectRisk = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/project-risk`
  );
};

export const getProjectHealth = (
  projectId: string
) => {
  return tmsClient.get(
    `/analytics/${projectId}/project-health`
  );
};