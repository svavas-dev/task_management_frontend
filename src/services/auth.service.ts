import apiClient from "./iam_apiClient";

export const login = async (email: string, password: string) => {
  const { data } = await apiClient.post("/auth/login", {
    loginId:email,
    password,
  });

  return data;
};
export const registerTeam = async (payload: any) => {
  const { data } = await apiClient.post("/auth/signup", payload);
  return data;
};
export const getMyProfile = async () => {
  const res = await apiClient.get("/teamsprofile/profile/me");
  return res.data;   // 🔥 THIS LINE FIXES EVERYTHING
};


/**
 * Update my profile
 * PUT /profile/me
 */
export const updateMyProfile = async (payload: any) => {
  const { data } = await apiClient.put("/teamsprofile/profile/me", payload);
  return data;
};

/**
 * Get another user's profile (used in invites, join requests, leader review)
 * GET /profile/:userId
 */
export const getProfileByUserId = async (userId: string) => {
  const { data } = await apiClient.get(`/profile/${userId}`);
  return data;
};

/**
 * Search users by username (used in invite flow)
 * GET /users/search?q=username
 */
export const searchUsers = async (query: string) => {
  const { data } = await apiClient.get("/teamsprofile/users/search", {
    params: { username: query },
  });
  return data.users || [];
};