// src/components/RoutesProtection/publicOnlyRoute.tsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { routes } from "@/config/routes";
import LoadingSpinner from "@/components/loadingSpinner";

interface PublicOnlyRouteProps {
  children: React.ReactNode;
}

const PublicOnlyRoute: React.FC<PublicOnlyRouteProps> = ({ children }) => {
  const auth = useAuth();

  // Show loading spinner while checking authentication
  if (auth.isLoading) {
    return <LoadingSpinner />;
  }

  // If user is already logged in, redirect to dashboard
  if (auth.isAuthenticated) {
    return <Navigate to={routes.dashboard} replace />;
  }

  return <>{children}</>;
};

export default PublicOnlyRoute;