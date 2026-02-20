// @/context/authContext.tsx
import { createContext } from "react";
import { AuthContextType } from "@/context/types";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);