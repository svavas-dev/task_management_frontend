import apiClient from "./iam_apiClient";

/**
 * Request OTP for login
 * POST /auth/request-otp
 */
export const requestOTP = async (loginId: string) => {
  const { data } = await apiClient.post("/auth/request-otp", {
    loginId
  });

  return data;
};

/**
 * Verify OTP and login
 * POST /auth/verify-otp
 */
export const verifyOTP = async (loginId: string, otp: string) => {
  const { data } = await apiClient.post("/auth/verify-otp", {
    loginId,
    otp
  });

  return data;
};

/**
 * Accept Invitation (For Authenticated Users)
 * POST /auth/accept-invite
 */
export const acceptInviteAuth = async (inviteToken: string) => {
  const { data } = await apiClient.post("/auth/accept-invite", {
    inviteToken
  });

  return data;
};

/**
 * Register team (Signup)
 * POST /auth/signup
 */
export const registerTeam = async (payload: any) => {
  const { data } = await apiClient.post("/auth/signup", payload);
  return data;
};

/**
 * Google OAuth login
 * POST /auth/oauth-login
 */
export const googleLogin = async (googleUser: any) => {
  const { data } = await apiClient.post("/auth/oauth-login", {
    email: googleUser.email,
    provider: "google",
    providerId: googleUser.sub || googleUser.id,
    firstname: googleUser.given_name,
    lastname: googleUser.family_name
  });

  return data;
};

/**
 * LinkedIn OAuth login
 * POST /auth/oauth-login
 */
export const linkedinLogin = async (linkedinUser: any) => {
  const { data } = await apiClient.post("/auth/oauth-login", {
    email: linkedinUser.email,
    provider: "linkedin",
    providerId: linkedinUser.id,
    firstname: linkedinUser.localizedFirstName,
    lastname: linkedinUser.localizedLastName
  });

  return data;
};

/**
 * Get my profile
 * GET /teamsprofile/profile/me
 */
export const getMyProfile = async () => {
  const res = await apiClient.get("/iam/teamsprofile/profile/me");
  return res.data;
};

/**
 * Update my profile
 * PUT /teamsprofile/profile/me
 */
export const updateMyProfile = async (payload: any) => {
  const { data } = await apiClient.put("/iam/teamsprofile/profile/me", payload);
  return data;
};

/**
 * Get another user's profile
 * GET /profile/:userId
 */
export const getProfileByUserId = async (userId: string) => {
  const { data } = await apiClient.get(`/iam/teamsprofile/profile/${userId}`);
  return data;
};

/**
 * Search users by username
 * GET /teamsprofile/users/search
 */
export const searchUsers = async (query: string) => {
  const { data } = await apiClient.get("/iam/teamsprofile/users/search", {
    params: { username: query },
  });

  return data.users || [];
};

/**
 * Get all users
 * GET /teamsprofile/users
 */
export const getAllUsers = async () => {
  try {
    const { data } = await apiClient.get("/iam/teamsprofile/users");
    if (data && (data.users || Array.isArray(data))) {
      return data.users || data;
    }
  } catch (err) {
    console.warn("GET /iam/teamsprofile/users failed, falling back to search", err);
  }
  
  try {
    const { data } = await apiClient.get("/iam/teamsprofile/users/search", {
      params: { username: "" },
    });
    return data.users || [];
  } catch (err) {
    console.error("Failed to fetch all users", err);
    return [];
  }
};

