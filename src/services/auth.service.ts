import apiClient from "./iam_apiClient";

/**
 * Login with email/username and password
 * POST /auth/login
 */
export const loginWithPassword = async (loginId: string, password: string) => {
  const { data } = await apiClient.post("/auth/login", {
    loginId,
    password
  });

  return data;
};

/**
 * Forgot password - request reset verification code
 * POST /auth/forgot-password
 */
export const forgotPassword = async (email: string) => {
  const { data } = await apiClient.post("/auth/forgot-password", {
    email
  });

  return data;
};

/**
 * Reset password with OTP and new password
 * POST /auth/reset-password
 */
export const resetPassword = async (email: string, otp: string, newPassword: string) => {
  const { data } = await apiClient.post("/auth/reset-password", {
    email,
    otp,
    newPassword
  });

  return data;
};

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
  try {
    const { data } = await apiClient.get(`/iam/teamsprofile/profile/${userId}`);
    return data;
  } catch (err: any) {
    if (err?.response?.status === 404) {
      try {
        const { data } = await apiClient.get(`/iam/mentorsprofile/profile/${userId}`);
        return data;
      } catch {
        return null;
      }
    }
    throw err;
  }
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
  const { data } = await apiClient.get("/iam/teamsprofile/users");
  return data.users || data || [];
};

/**
 * Get my mentor profile
 * GET /mentorsprofile/me (with /mentor/me fallback)
 */
export const getMyMentorProfile = async () => {
  try {
    const res = await apiClient.get("/iam/mentorsprofile/me");
    return res.data;
  } catch (err: any) {
    if (err?.response?.status === 404) {
      const res = await apiClient.get("/iam/mentor/me");
      return res.data;
    }
    throw err;
  }
};

/**
 * Update my mentor profile
 * PUT /mentorsprofile/me (with /mentor/me fallback)
 */
export const updateMyMentorProfile = async (payload: any) => {
  try {
    const { data } = await apiClient.put("/iam/mentorsprofile/me", payload);
    return data;
  } catch (err: any) {
    if (err?.response?.status === 404) {
      const { data } = await apiClient.put("/iam/mentor/me", payload);
      return data;
    }
    throw err;
  }
};

