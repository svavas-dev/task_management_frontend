// @/services/tms.service.ts
import axios from "axios";

const API_BASE_URL = `${import.meta.env.VITE_TMS_BASE_URL}/api`;

// ==============================
// TASK MANAGEMENT APIs
// ==============================

/**
 * Create Task
 * POST /api/tasks
 */
export const createTask = (payload: any) => {
  return axios.post(`${API_BASE_URL}/tasks`, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

/**
 * Leader: Get all tasks in project
 * GET /api/tasks/project/:projectId/all
 */
export const getAllProjectTasks = async (projectId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/tasks/project/${projectId}/all`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      },
    );
    return response;
  } catch (error) {
    console.error("Failed to fetch tasks:", error);
    // Return empty data structure to prevent frontend crash
    return { data: { data: [] } };
  }
};

/**
 * Member: Get tasks assigned to me
 * GET /api/tasks/project/:projectId/my
 */
export const getMyTasks = (projectId: string) => {
  return axios.get(`${API_BASE_URL}/tasks/project/${projectId}/my`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};
/** */
export const getMypersonalTasks = ()=> {
  return axios.get(`${API_BASE_URL}/tasks/my`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

/**
 * Get tasks by status (Kanban columns)
 * GET /api/tasks/project/:projectId/status/:status
 */
export const getTasksByStatus = (projectId: string, status: string) => {
  return axios.get(
    `${API_BASE_URL}/tasks/project/${projectId}/status/${status}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    },
  );
};

/**
 * Task Detail (card click)
 * GET /api/tasks/:taskId
 */
export const getTaskDetail = (taskId: string) => {
  return axios.get(`${API_BASE_URL}/tasks/detail/${taskId}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const performTaskAction = (
  taskId: string,
  action: string,
  payload?: any
) => {
  const token = localStorage.getItem("accessToken");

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

    return axios.post(
      `${API_BASE_URL}/tasks/${taskId}/action`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
         
        },
      }
    );
  }

  // Normal actions
  return axios.post(
    `${API_BASE_URL}/tasks/${taskId}/action`,
    { action, payload },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};



export const uploadTaskAttachment = (taskId: string, file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  return axios.post(
    `${API_BASE_URL}/tasks/${taskId}/attachments`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        "Content-Type": "multipart/form-data",
      },
    }
  );
};

export const getTaskAttachments = (taskId: string) => {
  return axios.get(`${API_BASE_URL}/tasks/${taskId}/attachments`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const deleteTaskAttachment = (taskId: string, fileId: string) => {
  return axios.delete(
    `${API_BASE_URL}/tasks/${taskId}/attachments/${fileId}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};
export const addTaskComment = (taskId: string, message: string) => {
  return axios.post(
    `${API_BASE_URL}/tasks/${taskId}/comments`,
    { message },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};

export const getTaskComments = (taskId: string) => {
  return axios.get(`${API_BASE_URL}/tasks/${taskId}/comments`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};
// export const getTaskHistory = async (taskId: string) => {
//   try {
//     const response = await axios.get(
//       `${API_BASE_URL}/tasks/${taskId}/history`,
//       {
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
//         },
//       }
//     );

//     return response;
//   } catch (error) {
//     console.error("Failed to fetch task history:", error);

//     return {
//       data: {
//         success: false,
//         data: [],
//       },
//     };
//   }
// };


export const getSubtasks = (taskId: string) => {
  return axios.get(`${API_BASE_URL}/tasks/${taskId}/subtasks`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};


/**
 * Convert Expected Outcome into Subtask
 * POST /api/tasks/:taskId/outcomes/:index/convert
 */
export const convertOutcomeToSubtask = (taskId: string, index: number) => {
  return axios.post(
    `${API_BASE_URL}/tasks/${taskId}/outcomes/${index}/convert`,
    {}, // no body required
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};

/**
 * Get all submissions for a task
 * GET /api/tasks/:taskId/submissions
 */
export const getTaskSubmissions = (taskId: string) => {
  return axios.get(
    `${API_BASE_URL}/tasks/${taskId}/submissions`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};
/**
 * Get single submission details
 * GET /api/tasks/:taskId/submissions/:submissionId
 */
export const getSingleSubmission = (
  taskId: string,
  submissionId: string
) => {
  return axios.get(
    `${API_BASE_URL}/tasks/${taskId}/submissions/${submissionId}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};
/**
 * Project Task Completion Trend (Last 6 Weeks)
 * GET /api/projects/:projectId/task-trend
 */
export const getProjectTaskTrend = async (projectId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/tasks/projects/${projectId}/task-trend`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      }
    );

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
export const getUpcomingMilestones = async () => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/tasks/upcoming`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      }
    );

    return response;
  } catch (error) {
    console.error("Failed to fetch upcoming milestones:", error);

    // Prevent frontend crash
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
  return axios.get(
    `${API_BASE_URL}/tasks/${taskId}/rejections`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};
/**
 * Get Task Negotiations
 * GET /api/tasks/:taskId/negotiations
 */
export const getTaskNegotiations = (taskId: string) => {
  return axios.get(
    `${API_BASE_URL}/tasks/${taskId}/negotiations`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};


/**
 * Edit Task
 * PUT /api/tasks/:taskId
 */
export const editTask = (taskId: string, updates: any) => {
  return axios.put(
    `${API_BASE_URL}/tasks/${taskId}`,
    updates,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};
export const getTaskVersions = (taskId: string) => {
  return axios.get(
    `${API_BASE_URL}/tasks/${taskId}/versions`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};


/**
 * Get Task Activity Logs
 * GET /api/tasks/:id/activity
 */
export const getTaskActivity = async (taskId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/tasks/${taskId}/activity`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      }
    );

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
    const response = await axios.get(
      `${API_BASE_URL}/tasks/projects/${projectId}/activity`,
      {
        params: limit ? { limit } : {},   // 👈 add this
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      }
    );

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
