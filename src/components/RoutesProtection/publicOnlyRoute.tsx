// @/components/RoutesProtection/publicOnlyRoute.tsx

import React from "react";
import { Navigate, useLocation } from "react-router-dom";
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
  const location = useLocation();

  if (auth.isLoading) {
    return <LoadingSpinner />;
  }

  if (auth.isAuthenticated) {
    // 1. Check for explicit returnTo in URL query parameters or location state
    const searchParams = new URLSearchParams(location.search || window.location.search);
    let returnTo = searchParams.get("returnTo");

    if (!returnTo && location.state?.from && typeof location.state.from === "string") {
      returnTo = location.state.from;
    }

    if (!returnTo) {
      try {
        returnTo = sessionStorage.getItem("postLoginReturnTo");
      } catch (_) {}
    }

    if (returnTo) {
      try {
        if (returnTo.includes("%2F") || returnTo.includes("%2f")) {
          returnTo = decodeURIComponent(returnTo);
        }
      } catch (_) {}

      if (returnTo.startsWith("/") && !returnTo.startsWith("//")) {
        try {
          sessionStorage.removeItem("postLoginReturnTo");
        } catch (_) {}
        return <Navigate to={returnTo} replace />;
      }
    }

    // 2. Check pendingInvite in sessionStorage or localStorage (e.g. cross-tab survival)
    let pendingInviteStr: string | null = null;
    try {
      pendingInviteStr = sessionStorage.getItem("pendingInvite") || localStorage.getItem("pendingInvite");
    } catch (_) {}

    if (pendingInviteStr) {
      try {
        const parsed = JSON.parse(pendingInviteStr);
        if (parsed?.returnUrl && typeof parsed.returnUrl === "string" && parsed.returnUrl.startsWith("/")) {
          return <Navigate to={parsed.returnUrl} replace />;
        }
        if (parsed?.token) {
          return (
            <Navigate
              to={`/accept-invite/${parsed.token}`}
              replace
            />
          );
        }
      } catch (e) {
        console.warn("Failed to parse pendingInvite:", e);
      }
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