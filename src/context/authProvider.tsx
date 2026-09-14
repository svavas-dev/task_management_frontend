import React, { useEffect, useState, useCallback, useRef } from "react";
import { AuthContext } from "@/context/authContext";
import { User, UserDataFromAPI } from "@/context/types";
import { getMyProjects, getUserRoleInProject } from "@/services/pis.service";
import { EventService } from "@/services/event.service";

function decodeJwtPayload(token?: string | null): any {
  if (!token || typeof token !== "string") return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4 !== 0) {
      base64 += "=";
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoded = new TextDecoder().decode(bytes);
    return JSON.parse(decoded);
  } catch (e) {
    return null;
  }
}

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

  const [activeView, setActiveViewState] = useState<"student" | "mentor">(() => {
    try {
      const stored = localStorage.getItem("activeView");
      if (stored === "mentor" || stored === "student") return stored;
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const u = JSON.parse(storedUser);
        const r = (u.role || "").toLowerCase();
        if (r.includes("mentor") || r.includes("faculty") || r.includes("advisor")) return "mentor";
      }
    } catch {}
    return "student";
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
    setActiveViewState("student");
    setUserProjectsCount(null);
    setIsMentorOrAdvisor(null);
    setIsNormalUser(null);
    setMentorDashboardPath("/mentor-dashboard");

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sthitih:auth-update", { detail: { user: null, token: null, activeView: "student" } }));
    }

    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }
  }, []);

  // 🔹 Reactive activeView setter with storage sync & event dispatch
  const setActiveView = useCallback((newView: "student" | "mentor") => {
    localStorage.setItem("activeView", newView);
    setActiveViewState(newView);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sthitih:auth-update", { detail: { activeView: newView } }));
    }
  }, []);

  // 🔹 Set user with localStorage sync & event dispatch
  const setUser = useCallback((newUser: User | null) => {
    if (newUser) {
      localStorage.setItem("user", JSON.stringify(newUser));
      const r = (newUser.role || "").toLowerCase();
      if (r.includes("mentor") || r.includes("faculty") || r.includes("advisor")) {
        localStorage.setItem("activeView", "mentor");
        setActiveViewState("mentor");
      }
    } else {
      localStorage.removeItem("user");
    }

    setUserState(newUser);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sthitih:auth-update", { detail: { user: newUser } }));
    }
  }, []);

  // 🔹 Set token with localStorage sync & event dispatch
  const setToken = useCallback((newToken: string | null) => {
    if (newToken) {
      localStorage.setItem("accessToken", newToken);
    } else {
      localStorage.removeItem("accessToken");
    }

    setTokenState(newToken);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sthitih:auth-update", { detail: { token: newToken } }));
    }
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
      const [response, eventList] = await Promise.all([
        getMyProjects().catch(() => ({ data: { data: [] } })),
        EventService.getEvents().catch(() => [])
      ]);
      const rawProjects = response.data?.data || response.data || [];
      const allProjects = Array.isArray(rawProjects) ? rawProjects : [];
      const allEvents = Array.isArray(eventList) ? eventList : [];
      const totalWorkspaces = allProjects.length + allEvents.length;

      if (isMounted.current) {
        setUserProjectsCount(totalWorkspaces);
      }

      // Check if user has mentor / faculty role in events or global role
      let hasEventMentor = false;
      for (const ev of allEvents) {
        const roleStr = ((ev as any).role || '').toLowerCase().trim();
        if (roleStr.includes('mentor') || roleStr.includes('faculty') || roleStr.includes('advisor') || roleStr === 'industry_expert' || roleStr.includes('judge') || roleStr.includes('evaluator')) {
          hasEventMentor = true;
          break;
        }
      }
      if (authUser.role) {
        const globalRole = authUser.role.toLowerCase().trim();
        if (
          globalRole.includes('mentor') ||
          globalRole.includes('advisor') ||
          globalRole.includes('faculty') ||
          globalRole === 'industry_expert' ||
          globalRole === 'industry_mentor' ||
          globalRole === 'technical_mentor'
        ) {
          hasEventMentor = true;
        }
      }
      if (authUser.mentor_type === 'sthitih' || (authUser as any)?.category === 'MENTORSHIP_AND_ADVISORY') {
        hasEventMentor = true;
      }

      if (allProjects.length === 0) {
        if (isMounted.current) {
          setIsMentorOrAdvisor(hasEventMentor);
          setIsNormalUser(!hasEventMentor);
          setMentorDashboardPath("/mentor-dashboard");
        }
        return { isMentorOrAdvisor: hasEventMentor, isNormalUser: !hasEventMentor };
      }

      // Fetch role for each project in parallel
      const projectsWithRoles = await Promise.all(
        allProjects.map(async (project: any) => {
          try {
            const projectId = project.id || project._id;
            const roleRes = await getUserRoleInProject(projectId);
            return { ...project, userRole: roleRes?.role || "" };
          } catch (err) {
            return { ...project, userRole: "" };
          }
        })
      );

      // Analyze roles
      let hasMentorOrAdvisor = hasEventMentor;
      let hasNormal = false;
      let detectedMentorPath = hasEventMentor ? "/mentor-dashboard" : "";

      for (const p of projectsWithRoles) {
        const roleStr = p.userRole?.toLowerCase().trim() || "";
        if (roleStr.includes("mentor") || roleStr.includes("advisor") || roleStr === "industry_expert" || roleStr.includes("judge") || roleStr.includes("evaluator")) {
          hasMentorOrAdvisor = true;
          detectedMentorPath = "/mentor-dashboard";
        } else {
          hasNormal = true;
        }
      }

      // Fallback mentor path check based on global user role
      if (!detectedMentorPath && authUser.role) {
        const globalRole = authUser.role.toLowerCase().trim();
        if (
          globalRole.includes("mentor") ||
          globalRole.includes("advisor") ||
          globalRole.includes("faculty") ||
          globalRole === "industry_expert" ||
          authUser.mentor_type === "sthitih"
        ) {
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
      console.info("Notice: PIS projects lookup resolved with fallback (gracefully proceeding):", error?.message || error);
      
      // CRITICAL FIX: Retain user's actual role from authUser if API lookup experienced network lag or 429
      const userRole = (authUser?.role || "").toLowerCase().trim();
      const isMentorFromRole = Boolean(
        userRole.includes("mentor") || 
        userRole.includes("advisor") || 
        userRole.includes("faculty") ||
        userRole === "industry_expert" ||
        authUser?.mentor_type === "sthitih" ||
        (authUser as any)?.category === "MENTORSHIP_AND_ADVISORY"
      );

      if (isMounted.current) {
        setIsMentorOrAdvisor(isMentorFromRole);
        setIsNormalUser(!isMentorFromRole);
        setMentorDashboardPath("/mentor-dashboard");
      }

      return { isMentorOrAdvisor: isMentorFromRole, isNormalUser: !isMentorFromRole };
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

        mentor_type:
          userData.mentor_type || null,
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

    const handleAuthUpdate = (e: any) => {
      if (!isMounted.current) return;
      if (e?.detail?.user !== undefined) {
        setUserState(e.detail.user);
      }
      if (e?.detail?.token !== undefined) {
        setTokenState(e.detail.token);
      }
      if (e?.detail?.activeView !== undefined) {
        setActiveViewState(e.detail.activeView);
      }
    };

    window.addEventListener("sthitih:auth-update", handleAuthUpdate);

    const checkAuth = async () => {
      // 1. Check for incoming auth token via query params (e.g. from invite accept redirect)
      let incomingToken: string | null = null;
      if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        incomingToken = urlParams.get("auth_token");
        if (incomingToken && incomingToken.startsWith("ey")) {
          localStorage.setItem("accessToken", incomingToken);
          // Try to decode user info from JWT
          try {
            const payload = decodeJwtPayload(incomingToken);
            if (payload) {
              const decodedUser: User = {
                id: payload.id || payload.userId || payload.sub || "",
                email: payload.email || "",
                name: payload.name || payload.username || payload.display_name || null,
                role: payload.role || null,
                category: payload.category || null,
                mentor_type: payload.mentor_type || null,
              };
              localStorage.setItem("user", JSON.stringify(decodedUser));
            }
          } catch (jwtErr) {
            console.warn("Could not decode user payload from incoming auth_token:", jwtErr);
          }
          // Clean only auth_token from the URL to keep it clean and secure
          urlParams.delete("auth_token");
          const newSearch = urlParams.toString();
          const cleanUrl = window.location.pathname + (newSearch ? `?${newSearch}` : "") + window.location.hash;
          window.history.replaceState({}, document.title, cleanUrl);
        }
      }

      const storedToken = localStorage.getItem("accessToken");
      if (storedToken) {
        const payload = decodeJwtPayload(storedToken);
        if (!payload || (payload.exp && Date.now() >= payload.exp * 1000)) {
          logout();
          if (isMounted.current) {
            setIsLoading(false);
          }
          return;
        }

        let storedUser = localStorage.getItem("user");
        if (!storedUser && payload) {
          const decodedUser: User = {
            id: payload.id || payload.userId || payload.sub || "",
            email: payload.email || "",
            name: payload.name || payload.username || payload.display_name || null,
            role: payload.role || null,
            category: payload.category || null,
            mentor_type: payload.mentor_type || null,
          };
          storedUser = JSON.stringify(decodedUser);
          localStorage.setItem("user", storedUser);
        }

        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            if (isMounted.current) {
              setUserState(parsedUser);
              setTokenState(storedToken);
              await refreshRolesAndProjectsInternal(storedToken, parsedUser);
            }
          } catch (error) {
            console.error("Failed to parse stored user:", error);
            if (isMounted.current) {
              logout();
            }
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
      window.removeEventListener("sthitih:auth-update", handleAuthUpdate);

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
    activeView,
    setActiveView,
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