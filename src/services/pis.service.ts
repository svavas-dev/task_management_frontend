// @/services/pis.service.ts

import { pisClient } from "./pisclient";

// ============================================================================
// PROJECT REGISTRATION APIs
// ============================================================================

export const registerProject = (payload: any) => {
  return pisClient.post(`/projreg/register`, payload);
};

export const getNicCodes = () => {
  return pisClient.get('/projreg/nic');
};

export const getMyProjects = async () => {
  try {
    return await pisClient.get(`/projreg/myprojects`);
  } catch (error: any) {
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      // Graceful fallback for Event-only users who do not have PIS projects
      return { data: { data: [] } };
    }
    console.warn("Notice: Failed to fetch PIS projects:", error?.message || error);
    return { data: { data: [] } };
  }
};

export const getProjectById = (projectId: string) => {
  return pisClient.get(`/projreg/project/${projectId}`);
};

export const getProjectInfoCard = async (projectId: string) => {
  try {
    const res = await pisClient.get(`/projreg/project/${projectId}/info`);
    return res.data; // { start, end, duration, budget, csfs, team }
  } catch (error) {
    console.error("Failed to fetch project info card:", error);
    return null;
  }
};

export const getProjectmeta = async (projectId: string) => {
  try {
    const res = await pisClient.get(`/projreg/project/${projectId}/meta`);
    return res.data;
  } catch (error) {
    console.error("Failed to fetch project title and industry:", error);
    return null;
  }
};



// ============================================================================
// PROJECT REQUEST APIs
// ============================================================================

export const searchProjects = (query: string) => {
  return pisClient.get(`/requests/projects/search`, {
    params: { q: query },
  });
};

export const sendProjectRequest = (payload: {
  projectId: string;
  message?: string;
}) => {
  return pisClient.post(`/requests/requests/send`, payload);
};

let isPisUnauthorizedSession = false;

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === "accessToken") {
      isPisUnauthorizedSession = false;
    }
  });
  window.addEventListener("auth:unauthorized", () => {
    isPisUnauthorizedSession = false;
  });
}

export const getMyProjectRequests = async () => {
  if (isPisUnauthorizedSession) return { data: { requests: [], data: [] } };
  try {
    return await pisClient.get(`/requests/requests/myrequests`);
  } catch (err: any) {
    if (err?.response?.status === 401 || err?.response?.status === 403) {
      isPisUnauthorizedSession = true;
      return { data: { requests: [], data: [] } };
    }
    throw err;
  }
};

export const respondToProjectRequest = (payload: {
  requestId: string;
  action: "ACCEPTED" | "REJECTED";
}) => {
  return pisClient.post(`/requests/requests/respond`, payload);
};

export const getReceivedProjectRequests = async () => {
  if (isPisUnauthorizedSession) return { data: { requests: [], data: [] } };
  try {
    return await pisClient.get(`/requests/requests/myrequests`);
  } catch (err: any) {
    if (err?.response?.status === 401 || err?.response?.status === 403) {
      isPisUnauthorizedSession = true;
      return { data: { requests: [], data: [] } };
    }
    throw err;
  }
};
export const validateInvite = (token: string) => {
  return pisClient.get(`/invites/validate`, {
    params: {
      token,
    },
  });
};
export const acceptExternalInvite = (
  token: string
) => {
  return pisClient.post(
    `/invites/accept-external`,
    {
      token,
    }
  );
};
/**
 * Get received project invites
 * GET /api/requests/invites/received
 */
export const getReceivedProjectInvites = async () => {
  if (isPisUnauthorizedSession) return { data: { invites: [], data: [] } };
  try {
    return await pisClient.get(`/requests/invites/received`);
  } catch (err: any) {
    if (err?.response?.status === 401 || err?.response?.status === 403) {
      isPisUnauthorizedSession = true;
      return { data: { invites: [], data: [] } };
    }
    throw err;
  }
};

/**
 * Respond to project invite
 * POST /api/requests/invites/respond
 */
export const respondToProjectInvite = (
  payload: {
    inviteId: string;
    action: "ACCEPTED" | "REJECTED";
  }
) => {
  return pisClient.post(
    `/requests/invites/respond`,
    payload
  );
};
// ============================================================================
// PROJECT CHARTER APIs
// ============================================================================

/**
 * Create a new project charter (or new version)
 * POST /api/charter/project/:projectId/charter
 */
export const createProjectCharter = (projectId: string, payload: any) => {
  return pisClient.post(`/charter/project/${projectId}/charter`, payload);
};

export const getprojectroles = (projectId: string) => {
  return pisClient.get(`/charter/project/${projectId}/roles`);
};
/**
 * Get active project charter
 * GET /api/charter/project/:projectId/charter/active
 */
export const getActiveProjectCharter = (projectId: string) => {
  return pisClient.get(`/charter/project/${projectId}/charter/active`);
};

/**
 * Get all charter versions for a project
 * GET /api/charter/project/:projectId/charter/versions
 */
export const getProjectCharterVersions = (projectId: string) => {
  return pisClient.get(`/charter/project/${projectId}/charter/versions`);
};

/**
 * Get a specific charter version
 * GET /api/charter/version/:versionId
 */
export const getCharterVersionById = (versionId: string) => {
  return pisClient.get(`/charter/version/${versionId}`);
};

export const acceptCharterVersion = (versionId: string) => {
  return pisClient.post(`/charter/version/${versionId}/accept`, {});
};

/**
 * Submit a charter version for review (sets status to SUBMITTED)
 * POST /api/charter/version/:versionId/submit
 * @param mentorId - optional, the mentor to assign for review
 */
export const submitCharterVersionForReview = (
  versionId: string,
  payload: { mentorId?: string }
) => {
  return pisClient.post(`/charter/version/${versionId}/submit`, payload);
};

/**
 * Submit a mentor's review decision on a charter version
 * POST /api/charter/version/:versionId/review
 * @param decision - 'APPROVED' or 'FEEDBACK'
 * @param comments - optional review comments
 */
export const submitCharterReviewDecision = (
  versionId: string,
  payload: { decision: 'APPROVED' | 'FEEDBACK'; comments?: string; feedback?: string }
) => {
  return pisClient.post(`/charter/version/${versionId}/review`, {
    decision: payload.decision,
    feedback: payload.feedback || payload.comments,
    comments: payload.comments || payload.feedback,
  });
};

/**
 * Get all reviews for a charter version
 * GET /api/charter/version/:versionId/reviews
 */
export const getCharterReviews = (
  versionId: string
) => {
  return pisClient.get(
    `/charter/version/${versionId}/reviews`
  );
};

/**
 * Add comment to a review
 * POST /api/charter/review/:reviewId/comments
 */
export const addReviewComment = (
  reviewId: string,
  payload: {
    comment: string;
  }
) => {
  return pisClient.post(
    `/charter/review/${reviewId}/comments`,
    payload
  );
};

/**
 * Get comments for a review
 * GET /api/charter/review/:reviewId/comments
 */
export const getReviewComments = (
  reviewId: string
) => {
  return pisClient.get(
    `/charter/review/${reviewId}/comments`
  );
};
export const createNewCharterVersion = (baseVersionId: string) => {
  return pisClient.post(`/charter/version/${baseVersionId}/new`);
};

export const updatecharterVersion = (versionId: string, payload: any) => {
  return pisClient.put(`/charter/version/${versionId}`, payload);
};

export const getProjectTaskTargets = async (
  projectId: string
) => {
  try {
    const res = await pisClient.get(
      `/charter/project/${projectId}/task-targets`
    );

    return res.data.data || [];

  } catch (error) {

    console.error(
      "Failed to fetch task targets:",
      error
    );

    return [];
  }
};

// ============================================================================
// PROJECT MEMBERS APIs
// ============================================================================

export const getallprojectmembers = async (projectId: string) => {
  try {
    const res = await pisClient.get(`/projreg/project/${projectId}/members`);
    return res.data.data || [];
  } catch (error) {
    console.error("Failed to fetch project members:", error);
    return [];
  }
};

export const getProjectTeamMembers = (projectId: string) => {
  return pisClient.get(`/teams/projects/${projectId}/team/members`);
};

// ============================================================================
// PROJECT INVITES APIs
// ============================================================================

/**
 * Send Invite (Internal + External)
 * POST /api/invites/send-by-username
 */
export const sendInvite = (payload: {
  projectId: string;

  // 🔥 one of these required
  username?: string;
  email?: string;

  // 🔥 REQUIRED
  role: string;
  category: string;

  message?: string;
}) => {
  return pisClient.post(`/invites/send-by-username`, payload);
};

/**
 * Get invites sent by current user
 * GET /api/invites/sent-requests
 */
export const getSentProjectInvites = () => {
  return pisClient.get(`/invites/sent-requests`);
};

/**
 * Revoke / Cancel sent project invite
 * DELETE /api/invites/:inviteId or fallback to respond REJECTED
 */
export const revokeSentInvite = async (inviteId: string) => {
  try {
    return await pisClient.delete(`/invites/${inviteId}`);
  } catch (err: any) {
    if (err?.response?.status === 404 || err?.response?.status === 405) {
      return await pisClient.post(`/requests/invites/respond`, {
        inviteId,
        action: "REJECTED",
      });
    }
    throw err;
  }
};

// ============================================================================
// PROJECT DOCUMENTS APIs
// ============================================================================

export const uploadProjectDocument = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  return pisClient.post(`/docs/projects/documents/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

/**
 * Attach Document to Project
 * PATCH /api/projects/documents/:id/attach
 */
export const attachDocumentToProject = (payload: {
  documentId: string;
  projectId: string;
}) => {
  return pisClient.patch(`/docs/projects/documents/${payload.documentId}/attach`, {
    projectId: payload.projectId,
  });
};

/**
 * Get All Documents of a Project
 * GET /api/projects/:projectId/documents
 */
export const getProjectDocuments = (projectId: string) => {
  return pisClient.get(`/docs/projects/${projectId}/documents`);
};

// ============================================================================
// PROJECT DEPARTMENT APIs
// ============================================================================

export const createDepartment = (
  projectId: string,
  data: { name: string; description: string }
) => {
  return pisClient.post(`/dept/projects/${projectId}/departments`, data);
};

export const getDepartment = (projectId: string) => {
  return pisClient.get(`/dept/projects/${projectId}/departments`);
};

// ============================================================================
// PROJECT ROLE API
// ============================================================================

// ============================================================================
// PROJECT ROLE API
// ============================================================================

export const getUserRoleInProject = async (projectId: string) => {
  try {
    const res = await pisClient.get(
      `/projreg/project/${projectId}/role`
    );

    return res.data; // { role: "Leader" }
  } catch (error) {
    console.error("Failed to fetch user role:", error);
    throw error;
  }
};