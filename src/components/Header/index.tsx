// @/components/Header/index.tsx
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useLocation, useNavigate } from "react-router-dom";
import { Calendar } from "lucide-react";

// Import components
import Notifications from "@/components/Header/notifications";
import TodaysEvents from "@/components/Header/todaysEvents";
import Breadcrumb from "@/components/Header/breadCrumb";

// Import hooks
import { useBreadcrumb } from "@/hooks/useBreadCrumb";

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

const Header: React.FC = () => {
  const [showEvents, setShowEvents] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  
  // Refs for click outside detection
  const eventsRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const welcomeButtonRef = useRef<HTMLDivElement>(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { updateBreadcrumbs } = useBreadcrumb();

  // Update breadcrumbs when location changes
  useEffect(() => {
    updateBreadcrumbs(location.pathname);
  }, [location, updateBreadcrumbs]);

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
    <header className="sticky top-0 z-40 h-20"> {/* Increased height to accommodate breadcrumb */}
      <div
        className="h-full px-5"
        style={{
          background: colors.background,
          borderBottom: `1px solid ${colors.border}`,
          boxShadow: `0 2px 12px ${colors.shadow}`,
        }}
      >
        <div className="flex items-center justify-between h-full">
          {/* Left section - Title and breadcrumb in column layout */}
          <div className="flex flex-col justify-center h-full py-2">
            {/* Main Title - "My Workspace" or dynamic title */}
            <h1
              className="text-xl font-semibold tracking-tight leading-tight"
              style={{
                color: colors.textPrimary,
                letterSpacing: "-0.015em",
              }}
            >
              My Workspace
            </h1>
            
            {/* Breadcrumb below the title */}
            <div className="mt-0.5">
              <Breadcrumb colors={colors} />
            </div>
          </div>

          {/* Right section - Actions */}
          <div className="flex items-center space-x-2">
            {/* Calendar Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCalendarClick}
              className="relative p-2 rounded-xl transition-all duration-200 group"
              style={{
                backgroundColor: "transparent",
                color: colors.primary,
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
                  color: colors.textPrimary,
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
                      ? colors.greenHighlight
                      : "transparent",
                    border: showEvents
                      ? `1px solid ${colors.success}30`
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
                          ? colors.success
                          : colors.textSecondary,
                      }}
                    >
                      {format(new Date(), "EEEE, MMMM do")}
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