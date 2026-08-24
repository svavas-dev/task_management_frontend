import apiClient from "./program.client";
import axios from "axios";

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
  const { data } = await apiClient.post(
    `/invitations/${token}/accept`,
    {
      iamUserId,
    }
  );

  return data;
};

/**
 * Claim Sthitih Institution QR Token
 */
export const claimQRCodeToken = async (token: string) => {
  const authToken = localStorage.getItem("accessToken");
  const headers = {
    "Content-Type": "application/json",
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
  };

  const fallbackUrls = [
    "http://localhost:5000/api/events/claim-qr-token",
    "http://localhost:5000/events/claim-qr-token",
    "http://localhost:9000/api/events/claim-qr-token",
    "http://localhost:8080/api/events/claim-qr-token",
    "http://localhost:3000/api/events/claim-qr-token",
  ];

  for (const url of fallbackUrls) {
    try {
      const { data } = await axios.post(url, { token }, { headers });
      console.log("✅ Successfully claimed QR token via:", url);
      return data;
    } catch (_e) {
      // Continue trying next endpoint
    }
  }

  console.error("All claimQRCodeToken fallbacks failed.");
  return null;
};