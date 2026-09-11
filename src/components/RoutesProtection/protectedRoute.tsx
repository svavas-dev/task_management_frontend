// @/components/RoutesProtection/protectedRoute.tsx
import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { routes, getProjectDetailUrl } from "@/config/routes";
import LoadingSpinner from "@/components/loadingSpinner";
import { getMyProjects } from "@/services/pis.service";
import { EventService } from "@/services/event.service";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const auth = useAuth();
  const location = useLocation();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [singleProjectId, setSingleProjectId] = useState<string | null>(null);
  const [singleEventId, setSingleEventId] = useState<string | null>(null);
  const [isCheckingProject, setIsCheckingProject] = useState(false);

  const hasCheckedRef = React.useRef(false);

  // Reset check flag when location changes
  useEffect(() => {
    hasCheckedRef.current = false;
  }, [location.pathname]);

  // Refresh projects count when component mounts once
  useEffect(() => {
    if (auth.isAuthenticated) {
      auth.refreshUserProjectsCount();
    }
  }, [auth.isAuthenticated]);

  useEffect(() => {
    const checkAndRedirect = async () => {
      const isMentorOrAdvisor = !!auth.isMentorOrAdvisor;
      const isMentorDashboard = location.pathname === routes.mentorDashboard || location.pathname === '/mentor-dashboard';
      const isUserDashboard = location.pathname === routes.dashboard;

      if (
        auth.isAuthenticated && 
        !auth.isLoading && 
        (isUserDashboard || isMentorDashboard) &&
        !hasCheckedRef.current
      ) {
        hasCheckedRef.current = true;
        setIsCheckingProject(true);
        
        try {
          // Fetch both projects and registered events
          const [projectsRes, eventsRes] = await Promise.all([
            getMyProjects().catch(() => ({ data: { data: [] } })),
            EventService.getEvents().catch(() => [])
          ]);
          
          const projects = projectsRes.data?.data || projectsRes.data || [];
          const rawEvents = Array.isArray(eventsRes) ? eventsRes : [];
          
          const events = isMentorOrAdvisor || isMentorDashboard
            ? rawEvents.filter((e: any) => {
                const r = (e.role || '').toLowerCase();
                return r.includes('mentor') || r.includes('advisor') || r.includes('manager') || r.includes('admin') || Boolean(e.role);
              })
            : rawEvents;

          const totalCount = projects.length + events.length;
          
          if (totalCount === 1) {
            if (projects.length === 1 && projects[0]?.id) {
              setSingleProjectId(projects[0].id);
              setSingleEventId(null);
              setIsRedirecting(true);
            } else if (events.length === 1 && events[0]?.id) {
              setSingleEventId(events[0].id);
              setSingleProjectId(null);
              setIsRedirecting(true);
            } else {
              setIsRedirecting(false);
              setSingleProjectId(null);
              setSingleEventId(null);
            }
          } else {
            // Total items >= 2 or 0: Stay on Dashboard
            setIsRedirecting(false);
            setSingleProjectId(null);
            setSingleEventId(null);
          }
        } catch (error) {
          console.error("Failed to fetch workspaces for redirect:", error);
          setIsRedirecting(false);
          setSingleProjectId(null);
        } finally {
          setIsCheckingProject(false);
        }
      }
    };

    checkAndRedirect();
  }, [auth.isAuthenticated, auth.isLoading, auth.isMentorOrAdvisor, location.pathname]);

  // Show loading spinner while checking authentication or loading projects count or checking for redirect
  if (
    auth.isLoading || 
    (auth.isAuthenticated && (auth.userProjectsCount === null || auth.isMentorOrAdvisor === null || auth.isNormalUser === null)) || 
    isCheckingProject
  ) {
    return <LoadingSpinner />;
  }

  // If not authenticated, redirect to landing with return URL
  if (!auth.isAuthenticated) {
    return (
      <Navigate
        to={routes.landing}
        replace
        state={{
          from: location.pathname,
          message: "Please login or sign up to access this page",
        }}
      />
    );
  }

  // Enforce role-based route protection
  const isMentorPath =
    location.pathname.startsWith("/mentor-dashboard") ||
    location.pathname.startsWith("/industry-mentor-dashboard") ||
    location.pathname.startsWith("/technical-mentor-dashboard") ||
    location.pathname.startsWith("/advisor-dashboard");

  // Allow access if auth says mentor or if user profile/role indicates mentor/industry_expert/sthitih
  const userRole = (auth.user?.role || "").toLowerCase().trim();
  const isMentorByRole =
    userRole.includes("mentor") ||
    userRole.includes("advisor") ||
    userRole.includes("faculty") ||
    userRole === "industry_expert" ||
    auth.user?.mentor_type === "sthitih" ||
    (auth.user as any)?.category === "MENTORSHIP_AND_ADVISORY" ||
    auth.activeView === "mentor";

  const isMentorAllowed = Boolean(auth.isMentorOrAdvisor || isMentorByRole);

  // 1. Block access to mentor/advisor dashboard if user is not mentor or advisor in any form
  if (isMentorPath && !isMentorAllowed) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 2. Route mentors/advisors to mentor dashboard if they are on general dashboard
  if (
    location.pathname === routes.dashboard &&
    isMentorAllowed &&
    auth.activeView === "mentor"
  ) {
    return <Navigate to={auth.mentorDashboardPath || routes.mentorDashboard} replace />;
  }

  // 3. Moderator role checks
  // @ts-ignore - Assuming auth.user has role property
  const globalRole = auth.user?.role?.toLowerCase().trim();
  const isModerator = globalRole === "moderator";
  const isModeratorPath = location.pathname.startsWith(routes.moderatorDashboard);

  // Block non-moderators from accessing moderator dashboard
  if (isModeratorPath && !isModerator) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Block moderators from accessing other protected dashboards/areas
  const isCommonPath = 
    location.pathname.startsWith(routes.profile) ||
    location.pathname.startsWith(routes.settings) ||
    location.pathname.startsWith(routes.notifications) ||
    location.pathname.startsWith(routes.help) ||
    location.pathname.startsWith(routes.messages);

  if (isModerator && !isModeratorPath && !isCommonPath) {
    return <Navigate to={routes.moderatorDashboard} replace />;
  }

  // If we have a single project ID or event ID and we're on the dashboard, redirect
  if (isRedirecting && singleProjectId && location.pathname === routes.dashboard) {
    return <Navigate to={getProjectDetailUrl(singleProjectId)} replace />;
  }

  if (isRedirecting && singleEventId && location.pathname === routes.dashboard) {
    return <Navigate to={`/events/${singleEventId}`} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;