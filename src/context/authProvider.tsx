import React, { useEffect, useState, useCallback, useRef } from "react";
import { AuthContext } from "@/context/authContext";
import { User, UserDataFromAPI } from "@/context/types";
import { getMyProjects, getUserRoleInProject } from "@/services/pis.service";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  // 🔹 Initialize state from localStorage
  const [user, setUserState] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? (JSON.parse(stored) as User) : null;
    } catch {
      return null;
    }
  });

  const [token, setTokenState] = useState<string | null>(() => {
    return localStorage.getItem("accessToken");
  });

  const [isLoading, setIsLoading] = useState(true);
  const [userProjectsCount, setUserProjectsCount] = useState<number | null>(null);
  const [isMentorOrAdvisor, setIsMentorOrAdvisor] = useState<boolean | null>(null);
  const [isNormalUser, setIsNormalUser] = useState<boolean | null>(null);
  const [mentorDashboardPath, setMentorDashboardPath] = useState<string>("/mentor-dashboard");

  // Use refs to track mounted state and prevent infinite loops
  const isMounted = useRef(true);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 🔹 Combined logout function
  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    localStorage.removeItem("activeView");

    setTokenState(null);
    setUserState(null);
    setUserProjectsCount(null);
    setIsMentorOrAdvisor(null);
    setIsNormalUser(null);
    setMentorDashboardPath("/mentor-dashboard");

    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }
  }, []);

  // 🔹 Set user with localStorage sync
  const setUser = useCallback((newUser: User | null) => {
    if (newUser) {
      localStorage.setItem("user", JSON.stringify(newUser));
    } else {
      localStorage.removeItem("user");
    }

    setUserState(newUser);
  }, []);

  // 🔹 Set token with localStorage sync
  const setToken = useCallback((newToken: string | null) => {
    if (newToken) {
      localStorage.setItem("accessToken", newToken);
    } else {
      localStorage.removeItem("accessToken");
    }

    setTokenState(newToken);
  }, []);

  // 🔹 Function to fetch projects, roles and check states
  const refreshRolesAndProjectsInternal = useCallback(async (authToken: string | null, authUser: User | null): Promise<{ isMentorOrAdvisor: boolean; isNormalUser: boolean }> => {
    if (!authToken || !authUser) {
      setIsMentorOrAdvisor(null);
      setIsNormalUser(null);
      setMentorDashboardPath("/mentor-dashboard");
      setUserProjectsCount(null);
      return { isMentorOrAdvisor: false, isNormalUser: true };
    }

    try {
      const response = await getMyProjects();
      const rawProjects = response.data?.data || response.data || [];
      const allProjects = Array.isArray(rawProjects) ? rawProjects : [];

      if (isMounted.current) {
        setUserProjectsCount(allProjects.length);
      }

      if (allProjects.length === 0) {
        if (isMounted.current) {
          setIsMentorOrAdvisor(false);
          setIsNormalUser(true);
          setMentorDashboardPath("/mentor-dashboard");
        }
        return { isMentorOrAdvisor: false, isNormalUser: true };
      }

      // Fetch role for each project in parallel
      const projectsWithRoles = await Promise.all(
        allProjects.map(async (project: any) => {
          try {
            const projectId = project.id || project._id;
            const roleRes = await getUserRoleInProject(projectId);
            return { ...project, userRole: roleRes?.role || "" };
          } catch (err) {
            console.error(`Failed to fetch user role for project ${project.id || project._id}:`, err);
            return { ...project, userRole: "" };
          }
        })
      );

      // Analyze roles
      let hasMentorOrAdvisor = false;
      let hasNormal = false;
      let detectedMentorPath = "";

      for (const p of projectsWithRoles) {
        const roleStr = p.userRole?.toLowerCase().trim() || "";
        if (roleStr.includes("mentor") || roleStr.includes("advisor")) {
          hasMentorOrAdvisor = true;
          detectedMentorPath = "/mentor-dashboard";
        } else {
          hasNormal = true;
        }
      }

      // Fallback mentor path check based on global user role
      if (!detectedMentorPath && authUser.role) {
        const globalRole = authUser.role.toLowerCase().trim();
        if (globalRole.includes("mentor") || globalRole.includes("advisor")) {
          detectedMentorPath = "/mentor-dashboard";
        }
      }

      if (isMounted.current) {
        setIsMentorOrAdvisor(hasMentorOrAdvisor);
        setIsNormalUser(hasNormal);
        setMentorDashboardPath(detectedMentorPath || "/mentor-dashboard");
      }

      return { isMentorOrAdvisor: hasMentorOrAdvisor, isNormalUser: hasNormal };

    } catch (error: any) {
      console.error("Failed to fetch PIS projects and roles (gracefully proceeding):", error);
      
      if (isMounted.current) {
        setIsMentorOrAdvisor(false);
        setIsNormalUser(true);
        setMentorDashboardPath("/mentor-dashboard");
        setUserProjectsCount(0);
      }

      return { isMentorOrAdvisor: false, isNormalUser: true };
    }
  }, [logout]);

  const refreshRolesAndProjects = useCallback(async () => {
    await refreshRolesAndProjectsInternal(token, user);
  }, [token, user, refreshRolesAndProjectsInternal]);

  const refreshUserProjectsCount = useCallback(async () => {
    await refreshRolesAndProjectsInternal(token, user);
  }, [token, user, refreshRolesAndProjectsInternal]);

  // 🔹 FIXED LOGIN FUNCTION
  const login = useCallback(
    async (
      newToken: string,
      userData: UserDataFromAPI
    ) => {
      setIsLoading(true);

      // persist FIRST
      localStorage.setItem(
        "accessToken",
        newToken
      );

      const user: User = {
        id:
          userData.id ||
          userData.userId ||
          userData._id ||
          "",

        email: userData.email || "",

        name:
          userData.name ||
          userData.username ||
          null,

        role:
          userData.role || null,

        category:
          userData.category || null,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      // THEN update state
      setTokenState(newToken);
      setUserState(user);

      // Fetch projects and roles immediately and wait
      const roleFlags = await refreshRolesAndProjectsInternal(newToken, user);
      setIsLoading(false);
      return roleFlags;
    },
    [refreshRolesAndProjectsInternal]
  );

  // 🔹 Auto-login on mount with JWT expiration check & unauthorized event listener
  useEffect(() => {
    isMounted.current = true;

    const handleUnauthorized = () => {
      if (isMounted.current) {
        logout();
      }
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    const checkAuth = async () => {
      // 1. Check for incoming auth token via query params (e.g. from invite accept redirect)
      let incomingToken: string | null = null;
      if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        incomingToken = urlParams.get("auth_token") || urlParams.get("token");
        if (incomingToken && incomingToken.startsWith("ey")) {
          localStorage.setItem("accessToken", incomingToken);
          // Try to decode user info from JWT
          try {
            const base64Url = incomingToken.split(".")[1];
            if (base64Url) {
              const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
              const jsonPayload = decodeURIComponent(
                atob(base64)
                  .split("")
                  .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                  .join("")
              );
              const payload = JSON.parse(jsonPayload);
              const decodedUser: User = {
                id: payload.id || payload.userId || payload.sub || "",
                email: payload.email || "",
                name: payload.name || payload.username || payload.display_name || null,
                role: payload.role || null,
                category: payload.category || null,
              };
              localStorage.setItem("user", JSON.stringify(decodedUser));
            }
          } catch (jwtErr) {
            console.warn("Could not decode user payload from incoming token:", jwtErr);
          }
          // Clean the token from the URL to keep it clean and secure
          urlParams.delete("auth_token");
          urlParams.delete("token");
          const newSearch = urlParams.toString();
          const cleanUrl = window.location.pathname + (newSearch ? `?${newSearch}` : "") + window.location.hash;
          window.history.replaceState({}, document.title, cleanUrl);
        }
      }

      const storedToken = localStorage.getItem("accessToken");
      const storedUser = localStorage.getItem("user");

      if (storedToken && storedUser) {
        // Check if JWT token has expired (log debug warning, rely on IAM service 401 interceptor for actual auth session invalidation)
        try {
          const base64Url = storedToken.split(".")[1];
          if (base64Url) {
            const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
            const jsonPayload = decodeURIComponent(
              atob(base64)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
            );
            const { exp } = JSON.parse(jsonPayload);
            if (exp && Date.now() >= exp * 1000) {
              console.info("ℹ️ [AUTH-PROVIDER] JWT token exp timestamp passed. IAM client will refresh/re-verify on active endpoints.");
            }
          }
        } catch (e) {
          // Ignore JWT parse error
        }

        try {
          const parsedUser = JSON.parse(storedUser);
          if (isMounted.current) {
            setUserState(parsedUser);
            setTokenState(storedToken);
            await refreshRolesAndProjectsInternal(storedToken, parsedUser);
          }
        } catch (error) {
          console.error(
            "Failed to parse stored user:",
            error
          );
          if (isMounted.current) {
            logout();
          }
        }
      }

      if (isMounted.current) {
        setIsLoading(false);
      }
    };

    checkAuth();

    return () => {
      isMounted.current = false;
      window.removeEventListener("auth:unauthorized", handleUnauthorized);

      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
    };
  }, [logout, refreshRolesAndProjectsInternal]);

  // 🔹 Fetch projects count when token/user changes
  useEffect(() => {
    if (isLoading || !token || !user) {
      if (!isLoading && (!token || !user)) {
        setUserProjectsCount(null);
        setIsMentorOrAdvisor(null);
        setIsNormalUser(null);
        setMentorDashboardPath("/mentor-dashboard");
      }
      return;
    }

    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }

    refreshTimeoutRef.current = setTimeout(() => {
      if (isMounted.current) {
        refreshRolesAndProjectsInternal(token, user);
      }
      if (refreshTimeoutRef.current) {
        refreshTimeoutRef.current = null;
      }
    }, 500);

    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
    };
  }, [token, user, isLoading, refreshRolesAndProjectsInternal]);

  const isAuthenticated = !!token && !!user;

  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    userProjectsCount,
    isMentorOrAdvisor,
    isNormalUser,
    mentorDashboardPath,
    setUser,
    setToken,
    login,
    logout,
    refreshUserProjectsCount,
    refreshRolesAndProjects
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};