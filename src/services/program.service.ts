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

  const rawBase = import.meta.env.VITE_EVENT_API_BASE_URL || import.meta.env.VITE_API_BASE_URL;
  if (!rawBase) {
    throw new Error("[ENV-MISSING] Missing environment variable VITE_EVENT_API_BASE_URL or VITE_API_BASE_URL! Please set your API URL in .env file.");
  }

  const cleanBase = rawBase.replace(/\/+$/, "");
  const targetUrl = cleanBase.endsWith("/api")
    ? `${cleanBase}/events/claim-qr-token`
    : `${cleanBase}/api/events/claim-qr-token`;

  try {
    const { data } = await axios.post(targetUrl, { token }, { headers });
    console.log("✅ Successfully claimed QR token via:", targetUrl);
    return data;
  } catch (err: any) {
    console.error("❌ claimQRCodeToken error:", err?.response?.data?.message || err.message);
    throw err;
  }
};