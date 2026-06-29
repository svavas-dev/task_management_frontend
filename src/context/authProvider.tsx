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
  const refreshRolesAndProjectsInternal = useCallback(async (authToken: string | null, authUser: User | null) => {
    if (!authToken || !authUser) {
      setIsMentorOrAdvisor(null);
      setIsNormalUser(null);
      setMentorDashboardPath("/mentor-dashboard");
      setUserProjectsCount(null);
      return;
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
        return;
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
          if (!detectedMentorPath) {
            if (roleStr.includes("technical mentor")) {
              detectedMentorPath = "/technical-mentor-dashboard";
            } else if (roleStr.includes("industry mentor")) {
              detectedMentorPath = "/industry-mentor-dashboard";
            } else if (roleStr.includes("advisor")) {
              detectedMentorPath = "/advisor-dashboard";
            } else if (roleStr.includes("functional mentor") || roleStr.includes("mentor")) {
              detectedMentorPath = "/mentor-dashboard";
            }
          }
        } else {
          hasNormal = true;
        }
      }

      // Fallback mentor path check based on global user role
      if (!detectedMentorPath && authUser.role) {
        const globalRole = authUser.role.toLowerCase().trim();
        if (globalRole === "technical mentor") {
          detectedMentorPath = "/technical-mentor-dashboard";
        } else if (globalRole === "industry mentor") {
          detectedMentorPath = "/industry-mentor-dashboard";
        } else if (globalRole === "advisor") {
          detectedMentorPath = "/advisor-dashboard";
        } else {
          detectedMentorPath = "/mentor-dashboard";
        }
      }

      if (isMounted.current) {
        setIsMentorOrAdvisor(hasMentorOrAdvisor);
        setIsNormalUser(hasNormal);
        setMentorDashboardPath(detectedMentorPath || "/mentor-dashboard");
      }

    } catch (error: any) {
      console.error("Failed to fetch projects and roles:", error);
      
      if (error?.response?.status === 401) {
        logout();
        return;
      }

      if (isMounted.current) {
        setIsMentorOrAdvisor(false);
        setIsNormalUser(true);
        setMentorDashboardPath("/mentor-dashboard");
        setUserProjectsCount(null);
      }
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
      await refreshRolesAndProjectsInternal(newToken, user);
      setIsLoading(false);
    },
    [refreshRolesAndProjectsInternal]
  );

  // 🔹 Auto-login on mount
  useEffect(() => {
    isMounted.current = true;

    const checkAuth = async () => {
      const storedToken = localStorage.getItem("accessToken");
      const storedUser = localStorage.getItem("user");

      if (storedToken && storedUser) {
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