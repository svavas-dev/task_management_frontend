// @/context/types.ts
export interface User {
  id: string;
  email: string;
  name: string | null;
  role: string | null;
  category?: string | null;
  mentor_type?: string | null;
}

// Define a type for the user data from API
export interface UserDataFromAPI {
  id?: string;
  userId?: string;
  _id?: string;
  email?: string;
  name?: string;
  username?: string;
  role?: string | null;
  category?: string | null;
  mentor_type?: string | null;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  userProjectsCount: number | null;
  isMentorOrAdvisor: boolean | null;
  isNormalUser: boolean | null;
  mentorDashboardPath: string;
  activeView: "student" | "mentor";
  setActiveView: (view: "student" | "mentor") => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (token: string, userData: UserDataFromAPI) => Promise<{ isMentorOrAdvisor: boolean; isNormalUser: boolean }>;
  logout: () => void;
  refreshUserProjectsCount: () => Promise<void>;
  refreshRolesAndProjects: () => Promise<void>;
}

