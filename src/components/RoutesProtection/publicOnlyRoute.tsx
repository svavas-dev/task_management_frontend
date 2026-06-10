// @/components/RoutesProtection/publicOnlyRoute.tsx

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { getDashboardRouteByRole } from "@/config/routes";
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

      return (
        <Navigate
          to={`/accept-invite/${token}`}
          replace
        />
      );
    }

    return (
      <Navigate
        to={getDashboardRouteByRole(auth.user?.role || null, auth.user?.category || null)}
        replace
      />
    );
  }

  return <>{children}</>;
};

export default PublicOnlyRoute;