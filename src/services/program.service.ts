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
  const { data } = await apiClient.get(
    `/invitations/internal/invitations/${token}`
  );

  return data;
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
  const { data } = await apiClient.post(
    "/invitations/internal/invitations/accept",
    {
      token,
      iamUserId,
    }
  );

  return data;
};