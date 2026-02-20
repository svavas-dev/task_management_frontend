// @/services/pis.service.ts
import axios from "axios";

const API_BASE_URL = `${import.meta.env.VITE_PIS_BASE_URL}/api`;

// ============================================================================
// PROJECT REGISTRATION APIs
// ============================================================================

export const registerProject = (payload: any) => {
  return axios.post(`${API_BASE_URL}/projreg/register`, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const getMyProjects = () => {
  return axios.get(`${API_BASE_URL}/projreg/myprojects`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const getProjectById = (projectId: string) => {
  return axios.get(`${API_BASE_URL}/projreg/project/${projectId}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const getProjectInfoCard = async (projectId: string) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/projreg/project/${projectId}/info`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      }
    );

    return res.data; // { start, end, duration, budget, csfs, team }
  } catch (error) {
    console.error("Failed to fetch project info card:", error);
    return null;
  }
};

// ============================================================================
// PROJECT REQUEST APIs
// ============================================================================

export const searchProjects = (query: string) => {
  return axios.get(`${API_BASE_URL}/requests/projects/search`, {
    params: { q: query },
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const sendProjectRequest = (payload: {
  projectId: string;
  message?: string;
}) => {
  return axios.post(`${API_BASE_URL}/requests/requests/send`, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const getMyProjectRequests = () => {
  return axios.get(`${API_BASE_URL}/requests/myrequests`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const respondToProjectRequest = (payload: {
  requestId: string;
  action: "ACCEPTED" | "REJECTED";
}) => {
  return axios.post(`${API_BASE_URL}/requests/requests/respond`, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const getReceivedProjectRequests = () => {
  return axios.get(`${API_BASE_URL}/requests/requests/myrequests`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

// ============================================================================
// PROJECT CHARTER APIs
// ============================================================================

/**
 * Create a new project charter (or new version)
 * POST /api/charter/project/:projectId/charter
 */
export const createProjectCharter = (projectId: string, payload: any) => {
  return axios.post(
    `${API_BASE_URL}/charter/project/${projectId}/charter`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    },
  );
};

/**
 * Get active project charter
 * GET /api/charter/project/:projectId/charter/active
 */
export const getActiveProjectCharter = (projectId: string) => {
  return axios.get(
    `${API_BASE_URL}/charter/project/${projectId}/charter/active`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    },
  );
};

/**
 * Get all charter versions for a project
 * GET /api/charter/project/:projectId/charter/versions
 */
export const getProjectCharterVersions = (projectId: string) => {
  return axios.get(
    `${API_BASE_URL}/charter/project/${projectId}/charter/versions`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    },
  );
};

/**
 * Get a specific charter version
 * GET /api/charter/version/:versionId
 */
export const getCharterVersionById = (versionId: string) => {
  return axios.get(`${API_BASE_URL}/charter/version/${versionId}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const acceptCharterVersion = (versionId: string) => {
  return axios.post(
    `${API_BASE_URL}/charter/version/${versionId}/accept`,
    {},
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    },
  );
};

export const createNewCharterVersion = (baseVersionId: string) => {
  return axios.post(
    `${API_BASE_URL}/charter/version/${baseVersionId}/new`,
    null,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    },
  );
};

export const updatecharterVersion = (versionId: string, payload: any) => {
  return axios.put(`${API_BASE_URL}/charter/version/${versionId}`, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

export const getProjectCSFs = async (projectId: string) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/charter/project/${projectId}/csfs`, // ✅ MUST end with /csfs
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      }
    );

    return res.data.data || [];
  } catch (error) {
    console.error("Failed to fetch CSFs:", error);
    return [];
  }
};

// ============================================================================
// PROJECT MEMBERS APIs
// ============================================================================

export const getallprojectmembers = async (projectId: string) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/projreg/project/${projectId}/members`, // ✅ CORRECT
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      }
    );

    return res.data.data || [];
  } catch (error) {
    console.error("Failed to fetch project members:", error);
    return [];
  }
};

export const getProjectTeamMembers = (projectId: string) => {
  return axios.get(
    `${API_BASE_URL}/teams/projects/${projectId}/team/members`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};

// ============================================================================
// PROJECT INVITES APIs
// ============================================================================

export const sendInviteByUsername = (payload: {
  projectId: string;
  username: string;
  message?: string;
}) => {
  const url = `${API_BASE_URL}/invites/send-by-username`;

  console.log("🚀 Sending Invite Request");
  console.log("➡️ URL:", url);
  console.log("📦 Payload:", payload);
  console.log("🔑 Token:", localStorage.getItem("accessToken"));

  return axios.post(url, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

/**
 * Get invites sent by current user
 * GET /api/invites/sent-requests
 */
export const getSentProjectInvites = () => {
  return axios.get(`${API_BASE_URL}/invites/sent-requests`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },
  });
};

// ============================================================================
// PROJECT DOCUMENTS APIs
// ============================================================================

export const uploadProjectDocument = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  return axios.post(
    `${API_BASE_URL}/docs/projects/documents/upload`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};

/**
 * Attach Document to Project
 * PATCH /api/projects/documents/:id/attach
 */
export const attachDocumentToProject = (payload: {
  documentId: string;
  projectId: string;
}) => {
  return axios.patch(
    `${API_BASE_URL}/docs/projects/documents/${payload.documentId}/attach`,
    { projectId: payload.projectId },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};

/**
 * Get All Documents of a Project
 * GET /api/projects/:projectId/documents
 */
export const getProjectDocuments = (projectId: string) => {
  return axios.get(
    `${API_BASE_URL}/docs/projects/${projectId}/documents`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};

// ============================================================================
// PROJECT DEPARTMENT APIs
// ============================================================================

export const createDepartment = (
  projectId: string,
  data: { name: string; description: string }
) => {
  return axios.post(
    `${API_BASE_URL}/dept/projects/${projectId}/departments`,
    data,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};

export const getDepartment = (projectId: string) => {
  return axios.get(
   `${API_BASE_URL}/dept/projects/${projectId}/departments`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    }
  );
};