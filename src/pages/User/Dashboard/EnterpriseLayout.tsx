import React from "react";
import { Navigate } from "react-router-dom";
import { useEnterprise } from "@/context/EnterpriseContext";
import ModeratorDashboard from "@/pages/ProgramManagement/Moderator/moderatorDashboard";
import CoordinatorDashboard from "@/pages/ProgramManagement/Coordinator/coordinatorDashboard";

const EnterpriseLayout: React.FC = () => {
  const { activeMembership, memberships } = useEnterprise();

  console.log("=== EnterpriseLayout Render ===");
  console.log("1. Memberships:", memberships);
  console.log("2. Active Membership:", activeMembership);

  // Redirect to selection if no active membership but they have memberships
  if (!activeMembership && memberships.length > 1) {
    console.log("3. Redirecting to /select-enterprise");
    return <Navigate to="/select-enterprise" replace />;
  }

  // Redirect to normal dashboard if no memberships at all
  if (memberships.length === 0) {
    console.log("4. 0 Memberships. Redirecting to /user-dashboard");
    return <Navigate to="/user-dashboard" replace />;
  }

  if (!activeMembership) {
    return <div className="p-8">Loading enterprise context...</div>;
  }

  const role = activeMembership.role.toLowerCase().trim();

  // If the active membership is an Event Participant/Mentor or has an eventId, redirect to /user-dashboard
  if (role === "participant" || role === "student" || (activeMembership as any).eventId) {
    console.log("👉 Event participant/membership detected in EnterpriseLayout. Redirecting to /user-dashboard");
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
      return <div className="p-8">Faculty Dashboard coming soon...</div>;
    default:
      return <Navigate to="/user-dashboard" replace />;
  }
};

export default EnterpriseLayout;
