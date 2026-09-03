import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Calendar, Menu, Shield, Info, X, Copy, Check, FolderGit2 } from "lucide-react";
import logoImg from "@/assets/Sthitih_Logo.png";
import { useAuth } from "@/hooks/useAuth";

// Import components
import Notifications from "@/components/Header/notifications";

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
  const auth = useAuth();
  const [showEvents, setShowEvents] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Refs for click outside detection
  const eventsRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const welcomeButtonRef = useRef<HTMLDivElement>(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const [projectName, setProjectName] = useState<string>("");
  const [profileName, setProfileName] = useState<string>("");
  const [eventWorkspaceName, setEventWorkspaceName] = useState<string>("");
  const [showProjectModal, setShowProjectModal] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Close modal on Escape key and freeze background while modal is open
  useEffect(() => {
    if (!showProjectModal) return;

    // Freeze background scrolling
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowProjectModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showProjectModal]);

  useEffect(() => {
    getMyProfile()
      .then((profile: any) => {
        if (profile && profile.Firstname) {
          setProfileName(profile.Firstname);
        }
      })
      .catch(() => {});
  }, []);

  // Dynamically resolve Event name when inside an event workspace route
  useEffect(() => {
    if (location.pathname.startsWith("/events")) {
      const match = location.pathname.match(/\/events\/([^\/]+)/);
      const evId = match ? match[1] : null;
      if (evId && evId !== "create") {
        const cached = localStorage.getItem(`event_name_${evId}`) || localStorage.getItem("current_event_name");
        if (cached) {
          setEventWorkspaceName(cached);
        }
        import("@/services/event.service").then(({ EventService }) => {
          EventService.getEventDetails(evId).then((ev: any) => {
            if (ev && ev.name) {
              setEventWorkspaceName(ev.name);
              localStorage.setItem(`event_name_${evId}`, ev.name);
            }
          }).catch(() => {});
        });
      } else {
        setEventWorkspaceName("");
      }
    } else {
      setEventWorkspaceName("");
    }
  }, [location.pathname]);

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



  const handleCalendarClick = () => {
    navigate("/my-calendar");
  };

  // Resolve active header context title & full modal name
  let rawTitle = "My Workspace";
  let fullContextName = "";
  let isDynamicContext = false;

  if (projectId) {
    rawTitle = projectName || "Loading project...";
    fullContextName = projectName;
    isDynamicContext = true;
  } else if (location.pathname.startsWith("/events")) {
    const wsName = eventWorkspaceName ? `${eventWorkspaceName} Workspace` : "Event Workspace";
    rawTitle = wsName;
    fullContextName = eventWorkspaceName ? `${eventWorkspaceName} Workspace` : "Event Workspace";
    isDynamicContext = true;
  } else if (location.pathname === "/user-dashboard" || location.pathname === "/") {
    rawTitle = `Welcome, ${profileName || "Innovator"}`;
  } else if (location.pathname.startsWith("/profile")) {
    rawTitle = "My Profile";
  } else if (location.pathname.startsWith("/settings")) {
    rawTitle = "Settings";
  } else if (location.pathname.startsWith("/my-calendar")) {
    rawTitle = "My Calendar";
  } else if (location.pathname.startsWith("/notifications")) {
    rawTitle = "Notifications";
  }

  const DESKTOP_NAME_LIMIT = 26;
  const MOBILE_NAME_LIMIT = 18;

  const isDesktopTruncated = Boolean(isDynamicContext && rawTitle && rawTitle.length > DESKTOP_NAME_LIMIT);
  const isMobileTruncated = Boolean(isDynamicContext && rawTitle && rawTitle.length > MOBILE_NAME_LIMIT);

  const displayDesktopName = isDesktopTruncated
    ? `${rawTitle.slice(0, DESKTOP_NAME_LIMIT - 3).trim()}...`
    : rawTitle;

  const displayMobileName = isMobileTruncated
    ? `${rawTitle.slice(0, MOBILE_NAME_LIMIT - 3).trim()}...`
    : rawTitle;

  const openInfoModal = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setModalTitle(fullContextName || rawTitle);
    setShowProjectModal(true);
  };

  const renderInfoButton = () => (
    <div className="relative inline-flex items-center group ml-2 flex-shrink-0">
      <motion.button
        type="button"
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.9 }}
        onClick={openInfoModal}
        className="p-1 rounded-full text-[#993300] hover:bg-[#993300]/15 transition-colors focus:outline-none focus:ring-2 focus:ring-[#993300]/30 cursor-pointer"
        aria-label="View full name"
      >
        <Info className="w-4 h-4 text-[#993300]" />
      </motion.button>

      {/* Single Hover Tooltip */}
      {!showProjectModal && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 hidden group-hover:block z-50 pointer-events-none">
          <div
            className="text-xs font-medium px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap text-left leading-relaxed animate-in fade-in zoom-in-95 duration-150"
            style={{
              backgroundColor: "#2C1810",
              color: "#FDF6E9",
              border: "1px solid rgba(153, 51, 0, 0.3)",
            }}
          >
            <span>{fullContextName || rawTitle}</span>
          </div>
        </div>
      )}
    </div>
  );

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
          <div className="flex items-center gap-1 h-full py-2 min-w-0">
            <button 
              onClick={onToggleMobileMenu}
              className="block xl:hidden p-1.5 rounded-lg hover:bg-gray-200/50 transition-colors mr-1"
              style={{ color: colors.primary }}
              title="Open Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Desktop Left Section Title (>= 1280px) */}
            <div className="hidden xl:flex flex-col justify-center min-w-0">
              <div className="flex items-center">
                <h1
                  onClick={(e) => {
                    if (isDesktopTruncated) openInfoModal(e);
                  }}
                  className={`text-2xl font-black tracking-tight leading-tight ${
                    isDesktopTruncated ? "cursor-pointer hover:opacity-85 transition-opacity" : ""
                  }`}
                  style={{
                    color: colors.textPrimary,
                    letterSpacing: "-0.015em",
                  }}
                  title={isDesktopTruncated ? (fullContextName || rawTitle) : undefined}
                >
                  {displayDesktopName}
                </h1>
                {isDesktopTruncated && renderInfoButton()}
              </div>
            </div>

            {/* Mobile/Tablet Left Section Title (< 1280px) */}
            <div className="block xl:hidden flex flex-col justify-center min-w-0">
              <div className="flex items-center flex-wrap">
                <h1
                  onClick={(e) => {
                    if (isMobileTruncated) openInfoModal(e);
                  }}
                  className={`text-sm md:text-base font-bold tracking-tight leading-tight ${
                    isMobileTruncated ? "cursor-pointer hover:opacity-85 transition-opacity" : ""
                  }`}
                  style={{
                    color: colors.textPrimary,
                    letterSpacing: "-0.01em",
                  }}
                  title={isMobileTruncated ? (fullContextName || rawTitle) : undefined}
                >
                  {displayMobileName}
                </h1>
                {isMobileTruncated && renderInfoButton()}
              </div>
            </div>
          </div>

          {/* Right section - Actions (Hidden below xl breakpoint) */}
          <div className="hidden xl:flex items-center space-x-2">
            {auth.isMentorOrAdvisor && auth.isNormalUser && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  localStorage.setItem("activeView", "mentor");
                  navigate(auth.mentorDashboardPath);
                }}
                className="flex items-center gap-2 px-3 py-1.5 mr-2 rounded-xl text-xs font-bold transition-all duration-200"
                style={{
                  backgroundColor: "rgba(153, 51, 0, 0.08)",
                  border: "1px solid rgba(153, 51, 0, 0.15)",
                  color: "rgb(153, 51, 0)",
                }}
              >
                <Shield className="w-4 h-4" />
                <span>Switch to Mentor/Advisor View</span>
              </motion.button>
            )}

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

            {/* Sthitih Logo on the right */}
            <div className="flex items-center px-3 select-none">
              <img
                src={logoImg}
                alt="Sthitih Logo"
                className="h-14 w-auto object-contain rounded-md shadow-sm border border-black/5"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Full Project Name Modal with Background Blur & Root Portal */}
      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {showProjectModal && (
            <div 
              key="project-modal-backdrop"
              className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md select-none animate-in fade-in duration-200"
              onClick={() => setShowProjectModal(false)}
            >
              <motion.div 
                key="project-modal-dialog"
                initial={{ scale: 0.92, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.92, opacity: 0, y: 12 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="relative w-full max-w-lg bg-[#FAF6F0] rounded-2xl shadow-2xl border border-[rgba(153,51,0,0.2)] p-6 overflow-hidden text-left"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Ambient Background Glow */}
                <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#993300]/10 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-[#2D6A4F]/10 rounded-full blur-2xl pointer-events-none" />

                {/* Modal Header */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-[rgba(153,51,0,0.15)]">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-[#993300]/10 text-[#993300]">
                      <FolderGit2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#2C1810]">
                        {projectId ? "Project Title" : "Workspace Name"}
                      </h3>
                      <p className="text-xs text-[#7C5E42]">Complete official title</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowProjectModal(false)}
                    className="p-2 rounded-xl text-[#7C5E42] hover:text-[#2C1810] hover:bg-black/5 transition-colors cursor-pointer"
                    title="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Body / Name Box */}
                <div className="p-4 rounded-xl bg-white border border-[rgba(153,51,0,0.15)] shadow-inner mb-6">
                  <p className="text-base sm:text-lg font-semibold text-[#1B4332] leading-relaxed break-words select-text">
                    {modalTitle || projectName || eventWorkspaceName}
                  </p>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const textToCopy = modalTitle || projectName || eventWorkspaceName;
                      if (textToCopy) {
                        navigator.clipboard.writeText(textToCopy);
                        setIsCopied(true);
                        setTimeout(() => setIsCopied(false), 2000);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 border border-[rgba(153,51,0,0.2)] bg-white text-[#993300] hover:bg-[#FAF6F0] transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-4 h-4 text-green-600" />
                        <span className="text-green-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Name</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowProjectModal(false)}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all shadow-md active:scale-95 cursor-pointer"
                    style={{ background: "linear-gradient(135deg, #993300, #CC4400)" }}
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </header>
  );
};

export default Header;