// @/components/sidebar.tsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { NavLink, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  Folder,
  MessageSquare,
  Settings,
  HelpCircle,
  LogOut,
  User,
  LayoutGrid,
  FolderOpen,
  Pin,
  FolderPlus,
  UserPlus,
  FileText,
  BarChart3,
  X,
  ChevronRight,
  Bell,
  Calendar,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { routes } from "@/config/routes";
import { 
  getMyProjects, 
  registerProject,
  getReceivedProjectInvites,
  getMyProjectRequests,
  getReceivedProjectRequests
} from "@/services/pis.service";
import { getChannels } from "@/services/chat.service";
import { useAuth } from "@/hooks/useAuth";
import CreateProjectModal from "@/pages/User/Dashboard/CreateProjectModal/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/JoinProjectModal/joinProjectModal";
import { PaidFeatureModal, PaidFeatureType } from "@/components/PaidFeatureLockOverlay";

interface Project {
  id: string;
  projectTitle: string;
}

interface SidebarProps {
  variant?: "desktop" | "drawer";
  onCloseDrawer?: () => void;
}

const getStoredNotificationStatus = (id: string | number) => {
  try {
    const storeStr = localStorage.getItem("notifications_status_store");
    if (storeStr) {
      const store = JSON.parse(storeStr);
      if (store[id]) {
        return store[id];
      }
    }
  } catch (e) {
    console.error(e);
  }
  return null;
};

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(({ variant = "desktop", onCloseDrawer }, ref) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId } = useParams();
  const { user, logout, refreshUserProjectsCount } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showProjectsDropdown, setShowProjectsDropdown] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(
    projectId || null,
  );
  const [hoverTimeout, setHoverTimeout] = useState<ReturnType<
    typeof setTimeout
  > | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState<string | null>(null);
  const tooltipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Notifications and events drawer states
  const [showDrawerNotifications, setShowDrawerNotifications] = useState(false);
  const [showDrawerEvents, setShowDrawerEvents] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const [invitesRes, myRequestsRes, receivedRequestsRes] = await Promise.all([
        getReceivedProjectInvites().catch(() => ({ data: { invites: [] } })),
        getMyProjectRequests().catch(() => ({ data: { requests: [], data: [] } })),
        getReceivedProjectRequests().catch(() => ({ data: { requests: [], data: [] } })),
      ]);

      const invites = (invitesRes.data?.invites || invitesRes.data?.data || [])
        .filter((invite: any) => invite && invite.projectId && invite.projectName && invite.invitedBy && (invite.invitedBy.name || invite.invitedBy.email));
      const myRequests = myRequestsRes.data?.requests || myRequestsRes.data?.data || myRequestsRes.data || [];
      const receivedRequests = receivedRequestsRes.data?.requests || receivedRequestsRes.data?.data || receivedRequestsRes.data || [];

      const inviteNotifications = invites.map((invite: any) => {
        const isResponded = invite.status === "ACCEPTED" || invite.status === "REJECTED";
        const isAccepted = invite.status === "ACCEPTED";
        const isRejected = invite.status === "REJECTED";

        let title = "Project Invitation";
        let description = "";
        let notificationType = "project_invite_pending";

        if (!isResponded) {
          description = `${invite.invitedBy?.name || "Someone"} invited you to join "${invite.projectName}"`;
          notificationType = "project_invite_pending";
        } else if (isAccepted) {
          title = "Invitation Accepted";
          description = `You accepted the invitation to join "${invite.projectName}"`;
          notificationType = "project_invite_accepted";
        } else if (isRejected) {
          title = "Invitation Declined";
          description = `You declined the invitation to join "${invite.projectName}"`;
          notificationType = "project_invite_rejected";
        }

        const stored = getStoredNotificationStatus(invite.id) || { read: false, pinned: false };
        const isRead = isResponded ? true : stored.read;

        return {
          id: invite.id,
          title,
          description,
          createdAt: invite.updatedAt || invite.createdAt,
          read: isRead,
          pinned: stored.pinned,
          type: notificationType,
          projectName: invite.projectName,
        };
      });

      const myRequestsNotifications = (Array.isArray(myRequests) ? myRequests : []).map((req: any) => {
        const status = String(req.status || "PENDING").toUpperCase();
        const isAccepted = status === "ACCEPTED";
        const isRejected = status === "REJECTED" || status === "DECLINED";
        const isPending = !isAccepted && !isRejected;

        let title = "Join Request Pending";
        let description = `Your request to join project "${req.projectName || req.projectTitle || "Project"}" is pending review`;
        let notificationType = "join_request_sent_pending";

        if (isAccepted) {
          title = "Join Request Accepted";
          description = `Your request to join project "${req.projectName || req.projectTitle || "Project"}" has been accepted`;
          notificationType = "join_request_sent_accepted";
        } else if (isRejected) {
          title = "Join Request Rejected";
          description = `Your request to join project "${req.projectName || req.projectTitle || "Project"}" has been rejected`;
          notificationType = "join_request_sent_rejected";
        }

        const stored = getStoredNotificationStatus(req.id || req.requestId) || { read: false, pinned: false };
        const isRead = !isPending ? true : stored.read;

        return {
          id: req.id || req.requestId,
          title,
          description,
          createdAt: req.updatedAt || req.createdAt || new Date().toISOString(),
          read: isRead,
          pinned: stored.pinned,
          type: notificationType,
          projectName: req.projectName || req.projectTitle || "Project",
        };
      });

      const receivedRequestsNotifications = (Array.isArray(receivedRequests) ? receivedRequests : []).map((req: any) => {
        const status = String(req.status || "PENDING").toUpperCase();
        const isAccepted = status === "ACCEPTED";
        const isRejected = status === "REJECTED" || status === "DECLINED";
        const isPending = !isAccepted && !isRejected;

        const senderName = req.senderName || req.senderProfile?.fullName || req.profile?.fullName || "A user";
        const projName = req.projectName || req.projectTitle || "Project";

        let title = "Join Request Received";
        let description = `${senderName} requested to join your project "${projName}"`;
        let notificationType = "leader_request_received_pending";

        if (isAccepted) {
          title = "Join Request Accepted by You";
          description = `You accepted ${senderName}'s request to join project "${projName}"`;
          notificationType = "leader_request_received_accepted";
        } else if (isRejected) {
          title = "Join Request Declined by You";
          description = `You declined ${senderName}'s request to join project "${projName}"`;
          notificationType = "leader_request_received_rejected";
        }

        const stored = getStoredNotificationStatus(req.id || req.requestId) || { read: false, pinned: false };
        const isRead = !isPending ? true : stored.read;

        return {
          id: req.id || req.requestId,
          title,
          description,
          createdAt: req.updatedAt || req.createdAt || new Date().toISOString(),
          read: isRead,
          pinned: stored.pinned,
          type: notificationType,
          projectName: projName,
        };
      });

      const combined = [
        ...inviteNotifications,
        ...myRequestsNotifications,
        ...receivedRequestsNotifications,
      ];

      combined.sort((a, b) => new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime());
      
      const showProfileWarning = localStorage.getItem("profileCompleteStatus") === "incomplete";
      const uCount = combined.filter(n => (n.type === "project_invite_pending" || n.type === "leader_request_received_pending") && !n.read).length + (showProfileWarning ? 1 : 0);
      
      setNotifications(combined);
      setUnreadCount(uCount);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    if (variant === "drawer") {
      loadNotifications();

      const handleVisibility = () => {
        if (document.visibilityState === 'visible') {
          loadNotifications();
        }
      };
      document.addEventListener('visibilitychange', handleVisibility);

      const interval = setInterval(() => {
        if (document.visibilityState === 'visible') {
          loadNotifications();
        }
      }, 45000);

      return () => {
        clearInterval(interval);
        document.removeEventListener('visibilitychange', handleVisibility);
      };
    }
  }, [variant, loadNotifications]);

  // Project creation/join states
  const [paidFeatureModal, setPaidFeatureModal] = useState<PaidFeatureType | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  // Refs for position calculation
  const projectsButtonRef = useRef<HTMLDivElement>(null);
  const userButtonRef = useRef<HTMLDivElement>(null);
  const projectsDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const [projectsDropdownPosition, setProjectsDropdownPosition] = useState({
    top: 0,
    left: 0,
  });
  const [userDropdownPosition, setUserDropdownPosition] = useState({
    top: 0,
    left: 0,
  });

  // Refs for tooltip positions
  const tooltipRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [tooltipPositions, setTooltipPositions] = useState<
    Record<string, { top: number; left: number }>
  >({});

  // Elegant, harmonious color palette for cream/beige backgrounds
  const colors = {
    // Primary colors - Earthy, sophisticated browns
    primary: "rgb(139, 105, 73)", // Rich cocoa brown
    primaryLight: "rgb(168, 135, 105)", // Lighter cocoa
    primaryDark: "rgb(109, 84, 60)", // Dark chocolate

    // Secondary colors - Warm neutrals
    secondary: "rgb(181, 153, 127)", // Warm taupe
    tertiary: "rgb(198, 175, 154)", // Soft beige

    // Background colors
    background: "rgb(245, 240, 233)", // Warm cream background
    surface: "rgb(255, 253, 250)", // Almost white surface
    cardBg: "rgb(251, 247, 242)", // Slightly tinted card background

    // Text colors - All from the brown family
    textPrimary: "rgb(79, 60, 42)", // Deep brown for primary text
    textSecondary: "rgb(124, 94, 66)", // Medium brown
    textTertiary: "rgb(156, 133, 109)", // Light brown for subtle text
    textLight: "rgb(198, 175, 154)", // Very light brown for disabled

    // Accent colors - Subtle, harmonious
    accentWarm: "rgb(206, 158, 106)", // Warm amber-brown
    accentCool: "rgb(156, 141, 124)", // Cool taupe
    success: "rgb(135, 157, 115)", // Muted sage green
    successLight: "rgb(155, 177, 135)", // Lighter sage green
    successDark: "rgb(115, 137, 95)", // Darker sage green
    warning: "rgb(204, 160, 85)", // Golden amber
    danger: "rgb(200, 130, 120)", // Muted coral

    // UI elements
    border: "rgba(139, 105, 73, 0.15)", // Subtle cocoa borders
    divider: "rgba(139, 105, 73, 0.08)", // Very subtle dividers
    shadow: "rgba(0, 0, 0, 0.05)", // Soft shadow
    highlight: "rgba(139, 105, 73, 0.08)", // Cocoa highlight
    activeHighlight: "rgba(139, 105, 73, 0.15)", // Darker highlight for active state
    glow: "rgba(206, 158, 106, 0.3)", // Warm glow for hover effects

    // Gradients using the earthy palette
    gradientPrimary:
      "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
    gradientSecondary:
      "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
    gradientSuccess:
      "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  };

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoadingProjects(true);
        const res = await getMyProjects().catch(() => ({ data: { data: [] } }));
        const fetchedProjects = res.data?.data || [];
        setProjects(fetchedProjects);
      } catch (err) {
        console.warn("Notice: Sidebar PIS projects unavailable for current user context.");
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, []);

  useEffect(() => {
    if (projectId) {
      setActiveProjectId(projectId);
    }
  }, [projectId]);

  // Update projects dropdown position when it opens
  useEffect(() => {
    if (showProjectsDropdown && projectsButtonRef.current) {
      const rect = projectsButtonRef.current.getBoundingClientRect();
      setProjectsDropdownPosition({
        top: rect.top,
        left: rect.right + 8,
      });
    }
  }, [showProjectsDropdown]);

  // Update user dropdown position when it opens
  useEffect(() => {
    if (showUserMenu && userButtonRef.current) {
      const rect = userButtonRef.current.getBoundingClientRect();
      setUserDropdownPosition({
        top: rect.top - 240,
        left: rect.right + 8,
      });
    }
  }, [showUserMenu]);

  // Handle resize events to reposition dropdowns
  useEffect(() => {
    const handleResize = () => {
      if (showProjectsDropdown && projectsButtonRef.current) {
        const rect = projectsButtonRef.current.getBoundingClientRect();
        setProjectsDropdownPosition({
          top: rect.top,
          left: rect.right + 8,
        });
      }
      if (showUserMenu && userButtonRef.current) {
        const rect = userButtonRef.current.getBoundingClientRect();
        setUserDropdownPosition({
          top: rect.top - 240,
          left: rect.right + 8,
        });
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [showProjectsDropdown, showUserMenu]);

  // Handle click outside for user menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showUserMenu &&
        userButtonRef.current &&
        userDropdownRef.current &&
        !userButtonRef.current.contains(event.target as Node) &&
        !userDropdownRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showUserMenu]);

  // Handle click outside for projects dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showProjectsDropdown &&
        projectsButtonRef.current &&
        projectsDropdownRef.current &&
        !projectsButtonRef.current.contains(event.target as Node) &&
        !projectsDropdownRef.current.contains(event.target as Node)
      ) {
        setShowProjectsDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showProjectsDropdown]);

  // Check if a route is active
  const isRouteActive = (paths: string[]) => {
    return paths.some((path) => {
      if (path.includes(":projectId")) {
        const basePath = path.split("/:")[0];
        return location.pathname.startsWith(basePath) && projectId;
      }
      return (
        location.pathname === path || location.pathname.startsWith(path + "/")
      );
    });
  };

  const baseNavigation = [
    {
      name: "Dashboard",
      href: routes.dashboard,
      icon: BarChart3,
      activePaths: [routes.dashboard],
    },
    {
      name: "Projects",
      href: routes.projects,
      icon: LayoutGrid,
      hasDropdown: true,
      activePaths: [routes.projects, "/projects/"],
    },
    {
      name: "Messages",
      href: routes.messages,
      icon: MessageSquare,
      activePaths: [routes.messages, routes.conversation],
      badge: "PAID",
      isPaidFeature: true,
    },
    {
      name: "Form Builder",
      href: "/forms",
      icon: FileText,
      activePaths: [
        "/forms",
        "/forms/create",
        "/forms/edit/",
        "/forms/share/",
        "/forms/",
      ],
      badge: "PAID",
      isPaidFeature: true,
    },
  ];

  const navigation = variant === "drawer"
    ? [
        ...baseNavigation,
        {
          name: "My Calendar",
          href: "/my-calendar",
          icon: Calendar,
          activePaths: ["/my-calendar"],
        }
      ]
    : baseNavigation;

  const userMenuItems = [
    { name: "Profile", href: routes.profile, icon: User },
    { name: "Settings", href: routes.settings, icon: Settings },
    { name: "Help & Support", href: routes.help, icon: HelpCircle },
    { name: "Sign Out", href: "/login", icon: LogOut, isSignOut: true },
  ];

  const handleSignOut = () => {
    logout();
    navigate(routes.landing);
  };

  const handleProjectClick = (projectId: string) => {
    navigate(`/projects/${projectId}`);
    setActiveProjectId(projectId);
    setShowProjectsDropdown(false);
  };

  const handleProjectsButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    navigate(routes.projects);
    setShowProjectsDropdown(!showProjectsDropdown);
    if (showUserMenu) setShowUserMenu(false);
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
  };

  const handleProjectsMouseEnter = () => {
    if (!showProjectsDropdown) {
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
        setHoverTimeout(null);
      }
      setShowProjectsDropdown(true);
    }
  };

  const handleProjectsMouseLeave = () => {
    const timeout = setTimeout(() => {
      setShowProjectsDropdown(false);
    }, 200);
    setHoverTimeout(timeout);
  };

  const handleDropdownMouseEnter = () => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
  };

  const handleDropdownMouseLeave = () => {
    const timeout = setTimeout(() => {
      setShowProjectsDropdown(false);
    }, 1000);
    setHoverTimeout(timeout);
  };

  const handleUserMenuClick = () => {
    setShowUserMenu(!showUserMenu);
    if (showProjectsDropdown) setShowProjectsDropdown(false);
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
  };

  const handleTooltipMouseEnter = (
    itemName: string,
    ref: HTMLDivElement | null,
  ) => {
    if (tooltipTimeoutRef.current) clearTimeout(tooltipTimeoutRef.current);

    if (ref) {
      const rect = ref.getBoundingClientRect();
      setTooltipPositions((prev) => ({
        ...prev,
        [itemName]: {
          top: rect.top + rect.height / 2,
          left: rect.right + 8,
        },
      }));
    }
    setTooltipVisible(itemName);
  };

  const handleTooltipMouseLeave = () => {
    tooltipTimeoutRef.current = setTimeout(() => {
      setTooltipVisible(null);
    }, 50);
  };

  const getUserInitials = () => {
    if (!user?.name) return "?";
    return user.name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const pinnedProjects = projects.slice(0, 3);

  const handleCreateProjectSubmit = useCallback(async () => {
    if (!teamName.trim() || !projectTitle.trim() || !projectCategory.trim())
      return;

    setIsCreating(true);

    try {
      const payload = {
        Teamname: teamName,
        projectTitle,
        projectCategory,
      };

      await registerProject(payload);
      getChannels().catch(() => {});

      setShowCreateModal(false);
      setTeamName("");
      setProjectTitle("");
      setProjectCategory("");

      toast.success(`Project "${projectTitle}" created successfully!`);

      const projectsRes = await getMyProjects();
      const fetchedProjects = projectsRes.data.data || [];
      setProjects(fetchedProjects);
      await refreshUserProjectsCount();
    } catch (err) {
      console.error(err);
      toast.error("Failed to create project");
    } finally {
      setIsCreating(false);
    }
  }, [teamName, projectTitle, projectCategory, refreshUserProjectsCount]);

  if (variant === "drawer") {
    return (
      <div
        ref={ref}
        className="flex flex-col h-full overflow-y-auto"
        style={{
          backgroundColor: colors.background,
          color: colors.textPrimary,
        }}
      >
        {/* User profile details in Drawer with close button */}
        <div 
          className="px-4 py-4 border-b flex items-center gap-3 flex-shrink-0 relative" 
          style={{ borderColor: colors.divider }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center font-medium shadow-md flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, rgb(153, 51, 0), rgb(204, 68, 0))",
              color: "rgb(255, 253, 245)",
            }}
          >
            {getUserInitials()}
          </div>
          <div className="min-w-0 flex-1 pr-8">
            <p className="text-sm font-semibold truncate" style={{ color: colors.textPrimary }}>
              {user?.name || "User"}
            </p>
            <p className="text-xs truncate" style={{ color: colors.textTertiary }}>
              {user?.email || ""}
            </p>
          </div>
          {onCloseDrawer && (
            <button
              onClick={onCloseDrawer}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-black/5 transition-colors"
              style={{ color: colors.textSecondary }}
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = isRouteActive(item.activePaths);

            if (item.name === "Projects") {
              return (
                <div key={item.name} className="space-y-1">
                  <button
                    onClick={(e) => {
                      handleProjectsButtonClick(e);
                    }}
                    className="flex items-center justify-between w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200"
                    style={{
                      color: colors.textPrimary,
                      backgroundColor: isActive ? "rgba(153, 51, 0, 0.08)" : "transparent",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className="w-5 h-5"
                        style={{
                          color: isActive ? "rgb(153, 51, 0)" : colors.primary,
                        }}
                      />
                      <span>Projects</span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 transition-transform duration-200 ${showProjectsDropdown ? 'rotate-90' : ''}`}
                      style={{ color: colors.textTertiary }}
                    />
                  </button>

                  {/* Inline list of pinned projects in mobile drawer */}
                  {showProjectsDropdown && (
                    <div className="pl-8 pr-2 py-1 space-y-1">
                      {loadingProjects && (
                        <p className="text-xs animate-pulse py-1" style={{ color: colors.textTertiary }}>
                          Loading...
                        </p>
                      )}
                      {!loadingProjects && pinnedProjects.length === 0 && (
                        <p className="text-xs py-1" style={{ color: colors.textTertiary }}>
                          No pinned projects
                        </p>
                      )}
                      {pinnedProjects.map((project) => (
                        <button
                          key={project.id}
                          onClick={() => {
                            handleProjectClick(project.id);
                            if (onCloseDrawer) onCloseDrawer();
                          }}
                          className="flex items-center w-full px-3 py-2 text-xs rounded-lg transition-all duration-200 hover:bg-black/5 text-left"
                          style={{
                            backgroundColor: activeProjectId === project.id ? colors.highlight : "transparent",
                            color: activeProjectId === project.id ? colors.primaryDark : colors.textPrimary,
                          }}
                        >
                          <FolderOpen className="w-3.5 h-3.5 mr-2 text-amber-800" style={{ color: colors.primary }} />
                          <span className="truncate flex-1">{project.projectTitle}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={onCloseDrawer}
                className={({ isActive: linkActive }) => {
                  const active = linkActive || isActive;
                  return `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm ${
                    active ? "font-semibold" : ""
                  }`;
                }}
                style={({ isActive: linkActive }) => {
                  const active = linkActive || isActive;
                  return {
                    backgroundColor: active ? "rgba(153, 51, 0, 0.08)" : "transparent",
                    color: active ? "rgb(153, 51, 0)" : colors.textPrimary,
                  };
                }}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
                {(item as any).badge && (
                  <span className="ml-auto px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                    {(item as any).badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          {/* Notifications Collapsible Item */}
          <div className="space-y-1">
            <button
              onClick={() => setShowDrawerNotifications(!showDrawerNotifications)}
              className="flex items-center justify-between w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200"
              style={{
                color: colors.textPrimary,
                backgroundColor: showDrawerNotifications ? "rgba(153, 51, 0, 0.08)" : "transparent",
              }}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Bell className="w-5 h-5" style={{ color: colors.primary }} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500" />
                  )}
                </div>
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-500 text-white font-bold">
                    {unreadCount}
                  </span>
                )}
              </div>
              <ChevronRight
                className={`w-4 h-4 transition-transform duration-200 ${showDrawerNotifications ? 'rotate-90' : ''}`}
                style={{ color: colors.textTertiary }}
              />
            </button>

            {showDrawerNotifications && (
              <div className="pl-4 pr-2 py-1 space-y-2 max-h-48 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs py-1 pl-4" style={{ color: colors.textTertiary }}>
                    No new notifications
                  </p>
                ) : (
                  notifications.slice(0, 3).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        navigate(routes.notifications);
                        if (onCloseDrawer) onCloseDrawer();
                      }}
                      className="p-2 rounded-lg bg-black/5 hover:bg-black/10 transition-all cursor-pointer text-left"
                    >
                      <p className="text-xs font-semibold truncate" style={{ color: colors.textPrimary }}>
                        {n.title}
                      </p>
                      <p className="text-[10px] text-gray-500 line-clamp-1">
                        {n.description}
                      </p>
                    </div>
                  ))
                )}
                <button
                  onClick={() => {
                    navigate(routes.notifications);
                    if (onCloseDrawer) onCloseDrawer();
                  }}
                  className="w-full text-center text-xs font-medium py-1 hover:underline"
                  style={{ color: colors.primary }}
                >
                  View All Notifications
                </button>
              </div>
            )}
          </div>

          {/* Today's Events Collapsible Item */}
          <div className="space-y-1">
            <button
              onClick={() => setShowDrawerEvents(!showDrawerEvents)}
              className="flex items-center justify-between w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200"
              style={{
                color: colors.textPrimary,
                backgroundColor: showDrawerEvents ? "rgba(153, 51, 0, 0.08)" : "transparent",
              }}
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5" style={{ color: colors.primary }} />
                <span>Today's Events</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px]" style={{ backgroundColor: "rgba(139, 105, 73, 0.15)", color: "rgb(79, 60, 42)" }}>
                  4
                </span>
              </div>
              <ChevronRight
                className={`w-4 h-4 transition-transform duration-200 ${showDrawerEvents ? 'rotate-90' : ''}`}
                style={{ color: colors.textTertiary }}
              />
            </button>

            {showDrawerEvents && (
              <div className="pl-4 pr-2 py-1 space-y-2 max-h-48 overflow-y-auto">
                {[
                  { time: '10:00 AM', title: 'Team Standup', type: 'meeting' },
                  { time: '2:00 PM', title: 'Client Presentation', type: 'meeting' },
                  { time: '4:30 PM', title: 'Code Review', type: 'feedback' },
                  { time: '11:00 AM', title: 'Design Review', type: 'task' },
                ].map((event, index) => (
                  <div
                    key={index}
                    onClick={() => {
                      navigate("/my-calendar");
                      if (onCloseDrawer) onCloseDrawer();
                    }}
                    className="p-2 rounded-lg bg-black/5 hover:bg-black/10 transition-all cursor-pointer text-left flex items-center justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate" style={{ color: colors.textPrimary }}>
                        {event.title}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {event.time}
                      </p>
                    </div>
                    <span
                      className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ml-2"
                      style={{
                        backgroundColor:
                          event.type === "meeting"
                            ? "rgba(204, 160, 85, 0.15)"
                            : event.type === "feedback"
                            ? "rgba(138, 158, 188, 0.15)"
                            : "rgba(135, 157, 115, 0.15)",
                        color:
                          event.type === "meeting"
                            ? "rgb(204, 160, 85)"
                            : event.type === "feedback"
                            ? "rgb(138, 158, 188)"
                            : "rgb(135, 157, 115)",
                      }}
                    >
                      {event.type}
                    </span>
                  </div>
                ))}
                <button
                  onClick={() => {
                    navigate("/my-calendar");
                    if (onCloseDrawer) onCloseDrawer();
                  }}
                  className="w-full text-center text-xs font-medium py-1 hover:underline"
                  style={{ color: colors.primary }}
                >
                  Go to Calendar
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Project Action Buttons */}
        <div className="px-3 py-3 border-t space-y-2 flex-shrink-0" style={{ borderColor: colors.divider }}>
          <button
            onClick={() => {
              setPaidFeatureModal('joinProject');
            }}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all hover:bg-black/5 text-left cursor-pointer"
            style={{ color: colors.textPrimary }}
          >
            <UserPlus className="w-5 h-5" style={{ color: colors.primary }} />
            <span>Join Project</span>
          </button>
          <button
            onClick={() => {
              setPaidFeatureModal('createProject');
            }}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all hover:bg-black/5 text-left cursor-pointer"
            style={{ color: colors.textPrimary }}
          >
            <FolderPlus className="w-5 h-5" style={{ color: colors.primary }} />
            <span>Create Project</span>
          </button>
        </div>

        {/* User Actions & Logout */}
        <div className="px-3 py-3 border-t space-y-1 flex-shrink-0" style={{ borderColor: colors.divider }}>
          {userMenuItems.filter(item => !item.isSignOut).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={onCloseDrawer}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-xl hover:bg-black/5 transition-all"
                style={{ color: colors.textPrimary }}
              >
                <Icon className="w-4 h-4" style={{ color: colors.primary }} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
          
          <button
            onClick={() => {
              handleSignOut();
              if (onCloseDrawer) onCloseDrawer();
            }}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm rounded-xl hover:bg-black/5 transition-all text-left"
            style={{ color: colors.danger }}
          >
            <LogOut className="w-4 h-4" style={{ color: colors.danger }} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>

        {/* Modals rendered inline in Drawer context */}
        <CreateProjectModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          teamName={teamName}
          setTeamName={setTeamName}
          projectTitle={projectTitle}
          setProjectTitle={setProjectTitle}
          projectCategory={projectCategory}
          setProjectCategory={setProjectCategory}
          isCreating={isCreating}
          setIsCreating={setIsCreating}
          handleCreateProjectSubmit={async () => {
            await handleCreateProjectSubmit();
            if (onCloseDrawer) onCloseDrawer();
          }}
        />

        <JoinProjectModal
          isOpen={showJoinModal}
          onClose={() => setShowJoinModal(false)}
          isJoining={isJoining}
          setIsJoining={setIsJoining}
          setUserHasProjects={(hasProjects) => {
            if (hasProjects) {
              const fetchProjects = async () => {
                const res = await getMyProjects().catch(() => ({ data: { data: [] } }));
                const fetchedProjects = res.data?.data || [];
                setProjects(fetchedProjects);
                await refreshUserProjectsCount();
              };
              fetchProjects();
              if (onCloseDrawer) onCloseDrawer();
            }
          }}
        />
      </div>
    );
  }

  return (
    <>
      <aside
        ref={ref}
        className="fixed inset-y-0 left-0 z-30 w-20 overflow-visible"
        style={{
          backgroundColor: colors.background,
        }}
      >
        <div className="flex flex-col h-full overflow-visible">
          {/* Right border only below the header height (64px) */}
          <div 
            className="absolute right-0 bottom-0 w-px"
            style={{ 
              top: "64px",
              backgroundColor: colors.border
            }}
          />

          {/* Top-left spacer (h-16) to align with Header height */}
          <div className="h-16 flex-shrink-0" />

          {/* Main Navigation - Without dot indicators */}
          <nav className="flex-1 px-2 py-6 space-y-1 overflow-x-hidden">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = isRouteActive(item.activePaths);

              if (item.name === "Projects") {
                return (
                  <div
                    key={item.name}
                    ref={projectsButtonRef}
                    className="relative overflow-visible"
                    onMouseEnter={handleProjectsMouseEnter}
                    onMouseLeave={handleProjectsMouseLeave}
                  >
                    <button
                      onClick={handleProjectsButtonClick}
                      className="flex items-center justify-center w-full px-3 py-3 text-sm font-extrabold rounded-xl transition-all duration-200 group"
                      style={{
                        color: colors.textPrimary,
                        backgroundColor:
                          showProjectsDropdown || isActive
                            ? "rgba(153, 51, 0, 0.16)"
                            : "transparent",
                      }}
                    >
                      <Icon
                        className="w-5 h-5"
                        strokeWidth={isActive ? 3 : 2.4}
                        style={{
                          color: isActive ? "rgb(153, 51, 0)" : colors.primary,
                        }}
                      />
                    </button>

                    <div
                      ref={(el) => {
                        tooltipRefs.current[item.name] = el;
                      }}
                      className="absolute inset-0 pointer-events-none"
                    />
                  </div>
                );
              }

              return (
                <div
                  key={item.name}
                  className="relative group overflow-visible"
                  onMouseEnter={() =>
                    handleTooltipMouseEnter(
                      item.name,
                      tooltipRefs.current[item.name],
                    )
                  }
                  onMouseLeave={handleTooltipMouseLeave}
                >
                  <NavLink
                    to={item.href}
                    className={({ isActive: linkActive }) => {
                      const active = linkActive || isActive;
                      return `flex items-center justify-center px-3 py-3 rounded-xl transition-all duration-200 ${
                        active ? "font-black" : ""
                      }`;
                    }}
                    style={({ isActive: linkActive }) => {
                      const active = linkActive || isActive;
                      return {
                        backgroundColor: active
                          ? "rgba(153, 51, 0, 0.16)"
                          : "transparent",
                        color: active ? "rgb(153, 51, 0)" : colors.textPrimary,
                      };
                    }}
                  >
                    {({ isActive: linkActive }) => {
                      const active = linkActive || isActive;
                      return (
                        <div className="relative flex items-center justify-center">
                          <Icon 
                            className="w-5 h-5" 
                            strokeWidth={active ? 3 : 2.4}
                          />
                        </div>
                      );
                    }}
                  </NavLink>

                  <div
                    ref={(el) => {
                      tooltipRefs.current[item.name] = el;
                    }}
                    className="absolute inset-0 pointer-events-none"
                  />
                </div>
              );
            })}
          </nav>

          {/* Project Action Buttons - With Glow Effect */}
          <div
            className="px-2 py-2 space-y-1 border-t"
            style={{ borderColor: colors.divider }}
          >
            {/* Join Project Button with Glow */}
            <div
              className="relative group overflow-visible"
              onMouseEnter={() =>
                handleTooltipMouseEnter(
                  "Join Project",
                  tooltipRefs.current["Join Project"],
                )
              }
              onMouseLeave={handleTooltipMouseLeave}
            >
              <button
                onClick={() => setPaidFeatureModal('joinProject')}
                className="flex items-center justify-center w-full px-3 py-3 rounded-xl transition-all duration-200 group cursor-pointer"
                style={{
                  backgroundColor: "transparent",
                  color: colors.textPrimary,
                }}
              >
                <div className="relative">
                  <UserPlus
                    className="w-5 h-5 transition-all duration-200 group-hover:scale-110 group-hover:text-[colors.success]"
                    style={{ color: colors.primary }}
                  />
                  {/* Glow effect on hover */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1.5, opacity: 0.6 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: `radial-gradient(circle, rgba(153, 51, 0, 0.4), transparent 70%)`,
                      zIndex: -1,
                    }}
                  />
                </div>
              </button>

              <div
                ref={(el) => {
                  tooltipRefs.current["Join Project"] = el;
                }}
                className="absolute inset-0 pointer-events-none"
              />
            </div>

            {/* Create Project Button with Glow */}
            <div
              className="relative group overflow-visible"
              onMouseEnter={() =>
                handleTooltipMouseEnter(
                  "Create Project",
                  tooltipRefs.current["Create Project"],
                )
              }
              onMouseLeave={handleTooltipMouseLeave}
            >
              <button
                onClick={() => setPaidFeatureModal('createProject')}
                className="flex items-center justify-center w-full px-3 py-3 rounded-xl transition-all duration-200 group cursor-pointer"
                style={{
                  backgroundColor: "transparent",
                  color: colors.textPrimary,
                }}
              >
                <div className="relative">
                  <FolderPlus
                    className="w-5 h-5 transition-all duration-200 group-hover:scale-110 group-hover:text-[colors.success]"
                    style={{ color: colors.primary }}
                  />
                  {/* Glow effect on hover */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1.5, opacity: 0.6 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: `radial-gradient(circle, rgba(153, 51, 0, 0.4), transparent 70%)`,
                      zIndex: -1,
                    }}
                  />
                </div>
              </button>

              <div
                ref={(el) => {
                  tooltipRefs.current["Create Project"] = el;
                }}
                className="absolute inset-0 pointer-events-none"
              />
            </div>
          </div>

          {/* User Profile Section */}
          <div
            className="p-2 border-t relative overflow-visible"
            style={{ borderColor: colors.divider }}
          >
            <div
              ref={userButtonRef}
              className="relative group overflow-visible"
              onMouseEnter={() =>
                handleTooltipMouseEnter("user", tooltipRefs.current["user"])
              }
              onMouseLeave={handleTooltipMouseLeave}
            >
              <button
                onClick={handleUserMenuClick}
                className="flex items-center justify-center w-full p-2 rounded-xl transition-all duration-200"
                style={{
                  backgroundColor: showUserMenu
                    ? colors.highlight
                    : "transparent",
                }}
              >
                <div className="relative">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-medium shadow-lg"
                    style={{
                      background: "linear-gradient(135deg, rgb(153, 51, 0), rgb(204, 68, 0))",
                      color: "rgb(255, 253, 245)",
                    }}
                  >
                    {getUserInitials()}
                  </div>
                  <div
                    className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 shadow-sm"
                    style={{
                      backgroundColor: colors.success,
                      borderColor: colors.background,
                    }}
                  />
                </div>
              </button>

              <div
                ref={(el) => {
                  tooltipRefs.current["user"] = el;
                }}
                className="absolute inset-0 pointer-events-none"
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Global Tooltips */}
      <AnimatePresence>
        {tooltipVisible &&
          !showProjectsDropdown &&
          !showUserMenu &&
          tooltipPositions[tooltipVisible] && (
            <motion.div
              key={`tooltip-${tooltipVisible}`}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -5 }}
              transition={{ duration: 0.15 }}
              className="fixed px-3 py-1.5 rounded-lg text-sm whitespace-nowrap pointer-events-none z-[999999] shadow-lg"
              style={{
                backgroundColor: colors.surface,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
                top: tooltipPositions[tooltipVisible].top,
                left: tooltipPositions[tooltipVisible].left,
                transform: "translateY(-50%)",
              }}
            >
              {tooltipVisible === "user"
                ? user?.name || "Profile"
                : (tooltipVisible === "Messages" || tooltipVisible === "Form Builder")
                ? `${tooltipVisible} (Paid Feature)`
                : tooltipVisible}
            </motion.div>
          )}
      </AnimatePresence>

      {/* Projects Dropdown */}
      <AnimatePresence>
        {showProjectsDropdown && (
          <motion.div
            key="projects-dropdown"
            ref={projectsDropdownRef}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.15 }}
            className="fixed rounded-xl shadow-lg py-3"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 8px 32px rgba(0, 0, 0, 0.12)`,
              zIndex: 999999,
              top: projectsDropdownPosition.top,
              left: projectsDropdownPosition.left,
              width: "16rem",
            }}
            onMouseEnter={handleDropdownMouseEnter}
            onMouseLeave={handleDropdownMouseLeave}
          >
            <div className="px-3">
              <div className="flex items-center justify-between mb-2">
                <p
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: colors.textTertiary }}
                >
                  Pinned Projects
                </p>
                <Pin className="w-3 h-3" style={{ color: colors.accentWarm }} />
              </div>

              {loadingProjects && (
                <div className="space-y-1.5 py-1">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center px-3 py-2">
                      <div
                        className="w-4 h-4 rounded animate-pulse mr-3"
                        style={{
                          backgroundColor: colors.highlight,
                        }}
                      />
                      <div
                        className="h-4 rounded animate-pulse flex-1"
                        style={{
                          backgroundColor: colors.highlight,
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {!loadingProjects && pinnedProjects.length === 0 && (
                <div className="px-3 py-4 text-center">
                  <Folder
                    className="w-8 h-8 mx-auto mb-2"
                    style={{ color: colors.textTertiary }}
                  />
                  <p className="text-sm" style={{ color: colors.textTertiary }}>
                    No pinned projects
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: colors.textLight }}
                  >
                    Pin projects to access them quickly
                  </p>
                </div>
              )}

              {pinnedProjects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => handleProjectClick(project.id)}
                  className="flex items-center w-full px-3 py-2.5 text-sm rounded-lg transition-all duration-200 hover:bg-opacity-20 mb-0.5"
                  style={{
                    backgroundColor:
                      activeProjectId === project.id
                        ? colors.highlight
                        : "transparent",
                    color:
                      activeProjectId === project.id
                        ? colors.primaryDark
                        : colors.textPrimary,
                    borderLeft:
                      activeProjectId === project.id
                        ? `2px solid ${colors.primary}`
                        : "none",
                  }}
                >
                  <FolderOpen
                    className="w-4 h-4 mr-3 flex-shrink-0"
                    style={{
                      color:
                        activeProjectId === project.id
                          ? colors.primaryDark
                          : colors.textSecondary,
                    }}
                  />
                  <span className="truncate flex-1 text-left">
                    {project.projectTitle}
                  </span>
                  <Pin
                    className="w-3 h-3 ml-2 flex-shrink-0"
                    style={{ color: colors.accentWarm }}
                  />
                </button>
              ))}

              <div
                className="mt-2 pt-2 border-t"
                style={{ borderColor: colors.divider }}
              >
                <NavLink
                  to={routes.projects}
                  className="flex items-center justify-center w-full px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 hover:bg-opacity-20"
                  style={{
                    color: colors.primary,
                    backgroundColor: "transparent",
                  }}
                  onClick={() => setShowProjectsDropdown(false)}
                >
                  View All Projects
                </NavLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Dropdown Menu */}
      <AnimatePresence>
        {showUserMenu && (
          <motion.div
            key="user-dropdown"
            ref={userDropdownRef}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.15 }}
            className="fixed rounded-xl shadow-lg py-3"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 8px 32px rgba(0, 0, 0, 0.12)`,
              zIndex: 999999,
              top: userDropdownPosition.top,
              left: userDropdownPosition.left,
              width: "16rem",
            }}
          >
            <div
              className="px-4 pb-3 mb-2 border-b"
              style={{ borderColor: colors.divider }}
            >
              <div className="flex items-center">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-medium shadow-md mr-3"
                  style={{
                    background: colors.gradientPrimary,
                    color: "rgb(255, 253, 245)",
                  }}
                >
                  {getUserInitials()}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-semibold truncate"
                    style={{ color: colors.textPrimary }}
                  >
                    {user?.name || "User"}
                  </p>
                  <p
                    className="text-xs truncate"
                    style={{ color: colors.textTertiary }}
                  >
                    {user?.email || ""}
                  </p>
                </div>
              </div>
            </div>

            {userMenuItems.map((item) => {
              const Icon = item.icon;
              if (item.isSignOut) {
                return (
                  <button
                    key={item.name}
                    onClick={handleSignOut}
                    className="flex items-center w-full px-4 py-3 text-sm transition-all duration-150 group hover:bg-opacity-20"
                    style={{
                      color: colors.danger,
                      backgroundColor: "transparent",
                    }}
                  >
                    <Icon
                      className="w-4 h-4 mr-3 group-hover:scale-110 transition-transform duration-200"
                      style={{ color: colors.danger }}
                    />
                    <span className="font-medium">{item.name}</span>
                  </button>
                );
              }
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center px-4 py-3 text-sm transition-all duration-150 group hover:bg-opacity-20"
                  style={{
                    color: colors.textPrimary,
                    backgroundColor: "transparent",
                  }}
                >
                  <Icon
                    className="w-4 h-4 mr-3 group-hover:scale-110 transition-transform duration-200"
                    style={{ color: colors.primary }}
                  />
                  <span className="font-medium">{item.name}</span>
                </NavLink>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <PaidFeatureModal
        isOpen={Boolean(paidFeatureModal)}
        onClose={() => setPaidFeatureModal(null)}
        feature={paidFeatureModal || 'createProject'}
      />

      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        teamName={teamName}
        setTeamName={setTeamName}
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        projectCategory={projectCategory}
        setProjectCategory={setProjectCategory}
        isCreating={isCreating}
        setIsCreating={setIsCreating}
        handleCreateProjectSubmit={handleCreateProjectSubmit}
      />

      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        isJoining={isJoining}
        setIsJoining={setIsJoining}
        setUserHasProjects={(hasProjects) => {
          if (hasProjects) {
            const fetchProjects = async () => {
              const res = await getMyProjects().catch(() => ({ data: { data: [] } }));
              const fetchedProjects = res.data?.data || [];
              setProjects(fetchedProjects);
              await refreshUserProjectsCount();
            };
            fetchProjects();
          }
        }}
      />
    </>
  );
});

Sidebar.displayName = 'Sidebar';

export default Sidebar;
