import React, { useEffect, useState, useCallback, useRef } from "react";
import { AuthContext } from "@/context/authContext";
import { User, UserDataFromAPI } from "@/context/types";
import { getMyProjects } from "@/services/pis.service";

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

  // Use refs to track mounted state and prevent infinite loops
  const isMounted = useRef(true);
  const isRefreshingProjects = useRef(false);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 🔹 Combined logout function
  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");

    setTokenState(null);
    setUserState(null);
    setUserProjectsCount(null);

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

  // 🔹 Function to fetch user's projects count
  const refreshUserProjectsCount = useCallback(
    async (forceRefresh = false) => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }

      if (forceRefresh && isRefreshingProjects.current) {
        isRefreshingProjects.current = false;
      }

      if (isRefreshingProjects.current) {
        return;
      }

      if (!token) {
        if (isMounted.current) {
          setUserProjectsCount(null);
        }
        return;
      }

      isRefreshingProjects.current = true;

      try {
        const response = await getMyProjects();

        const projects = response.data.data || [];

        if (isMounted.current) {
          setUserProjectsCount(projects.length);
        }
      } catch (error: any) {
        console.error("Failed to fetch user projects count:", error);

        if (error?.response?.status === 401) {
          logout();
          return;
        }

        if (isMounted.current) {
          setUserProjectsCount(null);
        }
      } finally {
        if (isMounted.current) {
          isRefreshingProjects.current = false;
        }
      }
    },
    [token, logout]
  );

  // 🔹 FIXED LOGIN FUNCTION
  const login = useCallback(
    async (
      newToken: string,
      userData: UserDataFromAPI
    ) => {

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

      // refresh projects slightly later
      setTimeout(() => {

        if (isMounted.current) {
          refreshUserProjectsCount(true);
        }

      }, 100);

    },
    [refreshUserProjectsCount]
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

            await refreshUserProjectsCount();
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
  }, [logout, refreshUserProjectsCount]);

  // 🔹 Fetch projects count when token/user changes
  useEffect(() => {

    if (isLoading || !token || !user) {

      if (!isLoading && (!token || !user)) {
        setUserProjectsCount(null);
      }

      return;
    }

    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }

    refreshTimeoutRef.current = setTimeout(() => {

      if (isMounted.current) {
        refreshUserProjectsCount();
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

  }, [token, user, isLoading, refreshUserProjectsCount]);

  const isAuthenticated = !!token && !!user;

  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    userProjectsCount,
    setUser,
    setToken,
    login,
    logout,
    refreshUserProjectsCount
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};