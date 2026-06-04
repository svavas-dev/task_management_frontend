// src/components/RoutesProtection/publicOnlyRoute.tsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { routes } from "@/config/routes";
import LoadingSpinner from "@/components/loadingSpinner";

interface PublicOnlyRouteProps {
  children: React.ReactNode;
}

const PublicOnlyRoute: React.FC<
  PublicOnlyRouteProps
> = ({ children }) => {

  const auth = useAuth();

  if (auth.isLoading) {
    return <LoadingSpinner />;
  }

  if (auth.isAuthenticated) {

    const pendingInvite =
      sessionStorage.getItem(
        "pendingInvite"
      );

    if (pendingInvite) {

      const { token } =
        JSON.parse(pendingInvite);

      console.log(
        "PUBLIC ROUTE -> ACCEPT INVITE",
        token
      );

      return (
        <Navigate
          to={`/accept-invite/${token}`}
          replace
        />
      );
    }

    console.log(
      "PUBLIC ROUTE -> DASHBOARD"
    );

    return (
      <Navigate
        to={routes.dashboard}
        replace
      />
    );
  }

  return <>{children}</>;
};

export default PublicOnlyRoute;