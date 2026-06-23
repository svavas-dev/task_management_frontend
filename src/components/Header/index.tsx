// @/components/Header/index.tsx
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Calendar, Menu } from "lucide-react";

// Import components
import Notifications from "@/components/Header/notifications";
import TodaysEvents from "@/components/Header/todaysEvents";

// Import API services
import { getMyProfile } from "@/services/auth.service";
import { getProjectById, getProjectmeta } from "@/services/pis.service";

// Import types
import { HeaderColors } from "@/components/Header/types";

// Color palette
const colors: HeaderColors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  successLight: "rgb(155, 177, 135)",
  successDark: "rgb(115, 137, 95)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.06)",
  shadowStrong: "rgba(0, 0, 0, 0.1)",
  highlight: "rgba(245, 240, 233, 0.6)",
  greenHighlight: "rgba(135, 157, 115, 0.08)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSuccess:
    "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
};

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu }) => {
  const [showEvents, setShowEvents] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  
  // Refs for click outside detection
  const eventsRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const welcomeButtonRef = useRef<HTMLDivElement>(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const [projectName, setProjectName] = useState<string>("");
  const [profileName, setProfileName] = useState<string>("");

  useEffect(() => {
    getMyProfile()
      .then((profile: any) => {
        if (profile && profile.Firstname) {
          setProfileName(profile.Firstname);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (projectId) {
      const fetchProjectName = async () => {
        try {
          // Try getProjectmeta first which is faster/safer
          const metaRes = await getProjectmeta(projectId);
          const metaName = metaRes?.data?.projectName || metaRes?.data?.Teamname || metaRes?.projectName || metaRes?.Teamname;
          
          if (metaName) {
            setProjectName(metaName);
            return;
          }

          // Fallback to getProjectById
          const res = await getProjectById(projectId);
          const projectData = res?.data?.data;
          const projectTitle = projectData?.projectTitle || projectData?.title || projectData?.Teamname;
          
          if (projectTitle) {
            setProjectName(projectTitle);
          } else {
            setProjectName("Project Dashboard");
          }
        } catch (err) {
          console.error("Failed to fetch project title in header:", err);
          setProjectName("Project Dashboard");
        }
      };

      fetchProjectName();
    } else {
      setProjectName("");
    }
  }, [projectId]);

  // Handle click outside for both dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if click is outside events dropdown and welcome button
      if (showEvents) {
        const isOutsideEvents = eventsRef.current && !eventsRef.current.contains(event.target as Node);
        const isOutsideWelcomeButton = welcomeButtonRef.current && !welcomeButtonRef.current.contains(event.target as Node);
        
        if (isOutsideEvents && isOutsideWelcomeButton) {
          setShowEvents(false);
        }
      }

      // Check if click is outside notifications dropdown
      if (showNotifications) {
        if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
          setShowNotifications(false);
        }
      }
    };

    // Add event listener when any dropdown is open
    if (showEvents || showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Cleanup
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEvents, showNotifications]);

  const handleWelcomeClick = () => {
    setShowEvents(!showEvents);
    setShowNotifications(false);
  };

  const handleCalendarClick = () => {
    navigate("/my-calendar");
  };

  return (
    <header className="sticky top-0 z-40 h-16">
      <div
        className="h-full px-5"
        style={{
          background: colors.background,
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <div className="flex items-center justify-between h-full">
          {/* Left section - Title or Welcome back message */}
          <div className="flex items-center gap-1 h-full py-2">
            <button 
              onClick={onToggleMobileMenu}
              className="block xl:hidden p-1.5 rounded-lg hover:bg-gray-200/50 transition-colors mr-1"
              style={{ color: colors.primary }}
              title="Open Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Desktop Left Section Title (>= 1280px) */}
            <div className="hidden xl:flex flex-col justify-center">
              {location.pathname === "/user-dashboard" || location.pathname === "/" ? (
                <div className="flex flex-col justify-center">
                  <h1
                    className="text-lg font-bold tracking-tight leading-tight"
                    style={{
                      color: colors.textPrimary,
                      letterSpacing: "-0.015em",
                    }}
                  >
                    Welcome back, {profileName || "Innovator"}
                  </h1>
                  <span className="text-[11px] text-gray-500 font-semibold mt-0.5">
                    Today is {format(new Date(), "eeee, MMMM d, yyyy")}
                  </span>
                </div>
              ) : projectId ? (
                <h1
                  className="text-xl font-bold tracking-tight leading-tight"
                  style={{
                    color: colors.textPrimary,
                    letterSpacing: "-0.015em",
                  }}
                >
                  {projectName || "Loading project..."}
                </h1>
              ) : (
                <h1
                  className="text-xl font-bold tracking-tight leading-tight"
                  style={{
                    color: colors.textPrimary,
                    letterSpacing: "-0.015em",
                  }}
                >
                  {location.pathname.startsWith("/profile")
                    ? "My Profile"
                    : location.pathname.startsWith("/settings")
                    ? "Settings"
                    : location.pathname.startsWith("/my-calendar")
                    ? "My Calendar"
                    : location.pathname.startsWith("/notifications")
                    ? "Notifications"
                    : "My Workspace"}
                </h1>
              )}
            </div>

            {/* Mobile/Tablet Left Section Title (< 1280px) */}
            <div className="block xl:hidden flex flex-col justify-center">
              <h1
                className="text-sm md:text-base font-bold tracking-tight leading-tight"
                style={{
                  color: colors.textPrimary,
                  letterSpacing: "-0.01em",
                }}
              >
                {projectId 
                  ? (projectName || "Loading project...") 
                  : (location.pathname === "/user-dashboard" || location.pathname === "/"
                      ? `Welcome, ${profileName || "Innovator"}`
                      : (location.pathname.startsWith("/profile")
                          ? "My Profile"
                          : location.pathname.startsWith("/settings")
                          ? "Settings"
                          : location.pathname.startsWith("/my-calendar")
                          ? "My Calendar"
                          : location.pathname.startsWith("/notifications")
                          ? "Notifications"
                          : "My Workspace"))}
              </h1>
            </div>
          </div>

          {/* Right section - Actions (Hidden below xl breakpoint) */}
          <div className="hidden xl:flex items-center space-x-2">
            {/* Calendar Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCalendarClick}
              className="relative p-2 rounded-xl transition-all duration-200 group"
              style={{
                backgroundColor: "transparent",
                color: "rgb(153, 51, 0)",
              }}
              title="My Calendar"
            >
              <Calendar className="w-5 h-5" />
              
              {/* Hover tooltip */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileHover={{ opacity: 1, y: 0 }}
                className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 rounded text-xs whitespace-nowrap pointer-events-none"
                style={{
                  backgroundColor: colors.surface,
                  color: "rgb(153, 51, 0)",
                  border: `1px solid ${colors.border}`,
                }}
              >
                My Calendar
              </motion.div>
            </motion.button>

            {/* Notifications */}
            <div ref={notificationsRef}>
              <Notifications
                showNotifications={showNotifications}
                setShowNotifications={setShowNotifications}
                setShowEvents={setShowEvents}
                colors={colors}
              />
            </div>

            {/* Divider */}
            <div
              className="h-6 w-px mx-1"
              style={{ backgroundColor: colors.divider }}
            />

            {/* Welcome & Today's Events Trigger */}
            <div className="relative">
              <div ref={welcomeButtonRef}>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleWelcomeClick}
                  className="flex items-center pl-2 pr-3 py-1.5 rounded-xl cursor-pointer transition-all"
                  style={{
                    backgroundColor: showEvents
                      ? "rgba(153, 51, 0, 0.08)"
                      : "transparent",
                    border: showEvents
                      ? `1px solid rgba(153, 51, 0, 0.2)`
                      : "none",
                  }}
                >
                  <div className="flex flex-col items-center mr-3">
                    <span
                      className="text-sm font-medium"
                      style={{ color: colors.textPrimary }}
                    >
                      Welcome back
                    </span>
                    <span
                      className="text-xs flex items-center"
                      style={{
                        color: showEvents
                          ? "rgb(153, 51, 0)"
                          : colors.textSecondary,
                      }}
                    >
                      {format(new Date(), "dd-MM-yyyy")}
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Today's Events Dropdown */}
              <div ref={eventsRef}>
                <TodaysEvents
                  showEvents={showEvents}
                  setShowEvents={setShowEvents}
                  colors={colors}
                  calendarDate={calendarDate}
                  setCalendarDate={setCalendarDate}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;