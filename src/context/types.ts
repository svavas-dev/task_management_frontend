// @/context/types.ts
export interface User {
  id: string;
  email: string;
  name: string | null;
  role: string | null;
  category?: string | null;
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
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  userProjectsCount: number | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (token: string, userData: UserDataFromAPI) => void;
  logout: () => void;
  refreshUserProjectsCount: () => Promise<void>;
}

