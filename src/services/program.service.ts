import apiClient from "./program.client";

/* =========================================================
   ENTERPRISE PROVISIONING
========================================================= */

/**
 * Provision an enterprise after payment verification.
 */
export const provisionEnterprise = async (requestId: string) => {
  const { data } = await apiClient.post(
    "/provisioning/provision",
    {
      requestId,
    }
  );

  return data;
};

/* =========================================================
   PROGRAM ALLOCATION
========================================================= */

/**
 * Allocate programs manually.
 */
export const allocatePrograms = async (payload: {
  enterpriseId: string;
  accounts: any[];
}) => {
  const { data } = await apiClient.post(
    "/provisioning/allocate-programs",
    payload
  );

  return data;
};

/* =========================================================
   INVITATIONS
========================================================= */

/**
 * Validate invitation.
 */
export const getInvitationByToken = async (token: string) => {
  try {
    const { data } = await apiClient.get(
      `/invitations/internal/${token}`
    );
    return data;
  } catch (err: any) {
    if (err?.response?.status === 404) {
      try {
        const { data } = await apiClient.get(`/invitations/${token}`);
        return data;
      } catch (err2: any) {
        if (err2?.response?.status === 404) {
          const { data } = await apiClient.get(
            `/invitations/internal/invitations/${token}`
          );
          return data;
        }
        throw err2;
      }
    }
    throw err;
  }
};

/* =========================================================
   ENTERPRISE USER
========================================================= */

/**
 * Logged in enterprise memberships
 */

export const getMyMemberships = async () => {
  const { data } = await apiClient.get(
    "/invitations/my-memberships"
  );

  return data;
};

/* =========================================================
   ACCEPT INVITATION
========================================================= */

/**
 * Accept invitation for the authenticated user.
 */
export const acceptInvitation = async (
  token: string,
  iamUserId: string
) => {
  try {
    const { data } = await apiClient.post(
      "/invitations/internal/accept",
      {
        token,
        iamUserId,
      }
    );
    return data;
  } catch (err: any) {
    if (err?.response?.status === 404) {
      const { data } = await apiClient.post(
        "/invitations/internal/invitations/accept",
        {
          token,
          iamUserId,
        }
      );
      return data;
    }
    throw err;
  }
};