// @/components/Header/mentorAdvisorHeader.tsx
import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { Bell, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";


// Savanna Earthy Palette
const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  surface: "#FFFFFF",
  border: "rgba(139, 105, 73, 0.15)",
};

const MentorAdvisorHeader: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const userRole = user?.role?.toLowerCase().trim() || "";
  let workspaceTitle = "Mentor Workspace";
  if (userRole === "advisor") workspaceTitle = "Advisor Workspace";
  else if (userRole === "technical mentor") workspaceTitle = "Technical Mentor Workspace";
  else if (userRole === "industry mentor") workspaceTitle = "Industry Mentor Workspace";

  return (
    <header className="sticky top-0 z-40 h-20 w-full select-none" style={{ backgroundColor: colors.beige, borderBottom: `1px solid ${colors.border}` }}>
      <div className="h-full px-8 flex items-center justify-between">
        {/* Workspace branding info */}
        <div className="flex flex-col justify-center h-full">
          <div className="flex items-center space-x-2">
            <Shield className="w-4.5 h-4.5" style={{ color: colors.desertSaddle }} />
            <h1
              className="text-lg font-bold tracking-tight leading-none"
              style={{ color: colors.espresso }}
            >
              {workspaceTitle}
            </h1>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider mt-1" style={{ color: colors.weatheredSaddle }}>
            Strategic Oversight & Alignment
          </span>
        </div>

        {/* Date and Profile Context welcome banner */}
        <div className="flex items-center space-x-6">
          <div className="flex flex-col text-right">
            <span className="text-xs font-bold" style={{ color: colors.espresso }}>
              Welcome, {user?.name || "Professional"}
            </span>
            <span className="text-[10px] mt-0.5" style={{ color: colors.weatheredSaddle }}>
              {format(currentDate, "EEEE, MMMM do, yyyy")}
            </span>
          </div>

          {/* Quick Notification trigger button */}
          <button 
            onClick={() => navigate("/mentor-dashboard/notifications")}
            className="p-2.5 rounded-xl border relative shadow-sm hover:scale-105 active:scale-95 transition-all"
            style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.espresso }}
          >
            <Bell className="w-4 h-4" />
            <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default MentorAdvisorHeader;
