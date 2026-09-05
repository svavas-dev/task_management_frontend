import React from "react";
import { Navigate } from "react-router-dom";
import { useEnterprise } from "@/context/EnterpriseContext";
import { useAuth } from "@/hooks/useAuth";
import ModeratorDashboard from "@/pages/ProgramManagement/Moderator/moderatorDashboard";
import CoordinatorDashboard from "@/pages/ProgramManagement/Coordinator/coordinatorDashboard";

const EnterpriseLayout: React.FC = () => {
  const { activeMembership, memberships } = useEnterprise();
  const { user, isMentorOrAdvisor, activeView } = useAuth();

  const isUserMentor = 
    isMentorOrAdvisor || 
    activeView === "mentor" || 
    user?.role === "mentor" || 
    user?.role === "FACULTY" || 
    user?.role === "MENTOR" ||
    (user?.role && user.role.toLowerCase().includes("mentor"));

  console.log("=== EnterpriseLayout Render ===");
  console.log("1. Memberships:", memberships);
  console.log("2. Active Membership:", activeMembership);

  // Redirect to selection if no active membership but they have memberships
  if (!activeMembership && memberships.length > 1) {
    console.log("3. Redirecting to /select-enterprise");
    return <Navigate to="/select-enterprise" replace />;
  }

  // Redirect to role-appropriate dashboard if no memberships at all
  if (memberships.length === 0) {
    console.log(`4. 0 Memberships. Redirecting to ${isUserMentor ? "/mentor-dashboard" : "/user-dashboard"}`);
    return <Navigate to={isUserMentor ? "/mentor-dashboard" : "/user-dashboard"} replace />;
  }

  if (!activeMembership) {
    return <div className="p-8">Loading enterprise context...</div>;
  }

  const role = activeMembership.role.toLowerCase().trim();
  const isMembershipMentor = role === "mentor" || role === "faculty" || role.includes("mentor") || role.includes("advisor");

  // If the active membership is an Event Participant/Mentor or has an eventId, redirect appropriately
  if (role === "participant" || role === "student" || isMembershipMentor || (activeMembership as any).eventId) {
    const eventId = (activeMembership as any).eventId;
    if (eventId) {
      return <Navigate to={`/events/${eventId}`} replace />;
    }
    if (isMembershipMentor || isUserMentor) {
      return <Navigate to="/mentor-dashboard" replace />;
    }
    return <Navigate to="/user-dashboard" replace />;
  }

  // Render the appropriate dashboard based on the selected role
  switch (role) {
    case "moderator":
      return <ModeratorDashboard />;
    case "program_manager":
    case "coordinator":
      return <CoordinatorDashboard />; 
    case "faculty":
      return <Navigate to="/mentor-dashboard" replace />;
    default:
      return <Navigate to={isUserMentor ? "/mentor-dashboard" : "/user-dashboard"} replace />;
  }
};

export default EnterpriseLayout;
