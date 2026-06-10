import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Filter,
  Pin,
  Archive,
  Trash2,
  FolderOpen,
  UserPlus,
  Settings,
  Check,
  Eye,
  EyeOff,
  Inbox,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  User,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow, format } from "date-fns";
import {
  getReceivedProjectInvites,
  respondToProjectInvite,
  getMyProjectRequests,
  getReceivedProjectRequests,
  respondToProjectRequest,
} from "@/services/pis.service";
import { ProjectRequestsNotificationsModal } from "@/pages/User/NotificationsPage/projectRequestsNotifcationsModal";

// Modern professional color palette with #993300 as primary
const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",
  primaryBg: "rgba(153, 51, 0, 0.08)",

  background: "#F9FAFB",
  surface: "#FFFFFF",
  border: "rgba(153, 51, 0, 0.15)",
  divider: "rgba(153, 51, 0, 0.08)",

  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textDisabled: "rgb(198, 175, 154)",

  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",

  gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)",
};

type NotificationType =
  | "project_invite"
  | "project_invite_pending"
  | "project_invite_accepted"
  | "project_invite_rejected"
  | "join_request_sent_pending"
  | "join_request_sent_accepted"
  | "join_request_sent_rejected"
  | "leader_request_received_pending"
  | "leader_request_received_accepted"
  | "leader_request_received_rejected"
  | "profile_warning";
type ReadStatus = "all" | "read" | "unread";
type DateRange = "all" | "today" | "week" | "month";
type SortBy = "newest" | "oldest";
type GroupBy = "date" | "none";
type ViewMode = "list" | "compact";
type ActiveTab = "all" | "unread" | "pinned";

export interface ProjectDetails {
  id: string;
  name: string;
  description: string;
  owner: { id: string; name: string; email: string };
  createdAt: string;
  membersCount: number;
  tasksCount: number;
  status: string;
}

export interface ProjectInviteNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  inviteId: string;
  projectId: string;
  projectName: string;
  projectDetails?: ProjectDetails;
  invitedBy: { id: string; name: string; email: string; avatar?: string };
  status: {
    read: boolean;
    pinned: boolean;
    archived: boolean;
    starred: boolean;
  };
  timestamps: { created: string; expires?: string };
  apiStatus?: string;
  senderName?: string;
}

interface FilterOptions {
  readStatus: ReadStatus;
  dateRange: DateRange;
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

const updateStoredNotificationStatus = (id: string | number, updates: Partial<{ read: boolean, pinned: boolean }>) => {
  try {
    const storeStr = localStorage.getItem("notifications_status_store") || "{}";
    const store = JSON.parse(storeStr);
    store[id] = {
      ...(store[id] || { read: false, pinned: false }),
      ...updates
    };
    localStorage.setItem("notifications_status_store", JSON.stringify(store));
  } catch (e) {
    console.error(e);
  }
};

const updateMultipleStoredStatuses = (ids: string[], updates: Partial<{ read: boolean, pinned: boolean }>) => {
  try {
    const storeStr = localStorage.getItem("notifications_status_store") || "{}";
    const store = JSON.parse(storeStr);
    ids.forEach(id => {
      store[id] = {
        ...(store[id] || { read: false, pinned: false }),
        ...updates
      };
    });
    localStorage.setItem("notifications_status_store", JSON.stringify(store));
  } catch (e) {
    console.error(e);
  }
};

const NotificationIcon: React.FC<{ type: string }> = ({ type }) => {
  if (type === "profile_warning") {
    return (
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: "rgba(245, 158, 11, 0.1)", color: "#F59E0B" }}
      >
        <User className="w-5 h-5" />
      </div>
    );
  }
  return (
    <div
      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{ background: colors.primaryBg, color: colors.primary }}
    >
      <UserPlus className="w-5 h-5" />
    </div>
  );
};

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<
    ProjectInviteNotification[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>(
    [],
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [searchQuery] = useState("");
  const [filters, setFilters] = useState<FilterOptions>({
    readStatus: "all",
    dateRange: "all",
  });
  const [bulkActionMode, setBulkActionMode] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [groupBy, setGroupBy] = useState<GroupBy>("date");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedInvite, setSelectedInvite] =
    useState<ProjectInviteNotification | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [projectDetails, setProjectDetails] = useState<ProjectDetails | null>(
    null,
  );
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  });

  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const [filterDropdownPosition, setFilterDropdownPosition] = useState({
    top: 0,
    left: 0,
  });

  const loadProjectInvites = async (): Promise<void> => {
    setLoading(true);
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

      // 1. Transform invites (invitations received by the user to join a project)
      const inviteNotifications: ProjectInviteNotification[] = invites.map(
        (invite: any) => {
          const stored = getStoredNotificationStatus(invite.id) || { read: false, pinned: false };
          return {
            id: invite.id,
            type: "project_invite",
            title: "Project Invitation",
            message: `${invite.invitedBy?.name || "Someone"} invited you to join "${invite.projectName}"`,
            inviteId: invite.id,
            projectId: invite.projectId,
            projectName: invite.projectName,
            invitedBy: {
              id: invite.invitedBy?.id || "unknown",
              name: invite.invitedBy?.name || "Unknown",
              email: invite.invitedBy?.email || "",
            },
            status: {
              read: stored.read,
              pinned: stored.pinned,
              archived: false,
              starred: false,
            },
            timestamps: { created: invite.createdAt, expires: invite.expiresAt },
            apiStatus: invite.status,
          };
        },
      );

      // 2. Transform myRequests (requests sent by the user to join other projects)
      const myRequestsNotifications: ProjectInviteNotification[] = (Array.isArray(myRequests) ? myRequests : []).map(
        (req: any) => {
          const status = String(req.status || "PENDING").toUpperCase();
          const isAccepted = status === "ACCEPTED";
          const isRejected = status === "REJECTED" || status === "DECLINED";
          const isPending = !isAccepted && !isRejected;

          let title = "Join Request Pending";
          let message = `Your request to join project "${req.projectName || req.projectTitle || "Project"}" is pending review`;
          let type = "join_request_sent_pending";

          if (isAccepted) {
            title = "Join Request Accepted";
            message = `Your request to join project "${req.projectName || req.projectTitle || "Project"}" has been accepted`;
            type = "join_request_sent_accepted";
          } else if (isRejected) {
            title = "Join Request Rejected";
            message = `Your request to join project "${req.projectName || req.projectTitle || "Project"}" has been rejected`;
            type = "join_request_sent_rejected";
          }

          const stored = getStoredNotificationStatus(req.id || req.requestId) || { read: false, pinned: false };
          const isRead = !isPending ? true : stored.read;

          return {
            id: req.id || req.requestId,
            type: type as any,
            title: title,
            message: message,
            inviteId: "",
            projectId: req.projectId,
            projectName: req.projectName || req.projectTitle || "Project",
            invitedBy: {
              id: "unknown",
              name: "Project Owner",
              email: "",
            },
            status: {
              read: isRead,
              pinned: stored.pinned,
              archived: false,
              starred: false,
            },
            timestamps: { created: req.updatedAt || req.createdAt || new Date().toISOString() },
            apiStatus: req.status,
          };
        },
      );

      // 3. Transform receivedRequests (requests received by leader from other users)
      const receivedRequestsNotifications: ProjectInviteNotification[] = (Array.isArray(receivedRequests) ? receivedRequests : []).map(
        (req: any) => {
          const status = String(req.status || "PENDING").toUpperCase();
          const isAccepted = status === "ACCEPTED";
          const isRejected = status === "REJECTED" || status === "DECLINED";
          const isPending = !isAccepted && !isRejected;

          const senderName = req.senderName || req.senderProfile?.fullName || req.profile?.fullName || "A user";
          const senderEmail = req.senderEmail || req.senderProfile?.email || req.profile?.email || "";
          const projName = req.projectName || req.projectTitle || "Project";

          let title = "Join Request Received";
          let message = `${senderName} requested to join your project "${projName}"`;
          let type = "leader_request_received_pending";

          if (isAccepted) {
            title = "Join Request Accepted by You";
            message = `You accepted ${senderName}'s request to join project "${projName}"`;
            type = "leader_request_received_accepted";
          } else if (isRejected) {
            title = "Join Request Declined by You";
            message = `You declined ${senderName}'s request to join project "${projName}"`;
            type = "leader_request_received_rejected";
          }

          const stored = getStoredNotificationStatus(req.id || req.requestId) || { read: false, pinned: false };
          const isRead = !isPending ? true : stored.read;

          return {
            id: req.id || req.requestId,
            type: type as any,
            title: title,
            message: message,
            inviteId: "",
            projectId: req.projectId,
            projectName: projName,
            invitedBy: {
              id: req.senderId || "unknown",
              name: senderName,
              email: senderEmail,
            },
            status: {
              read: isRead,
              pinned: stored.pinned,
              archived: false,
              starred: false,
            },
            timestamps: { created: req.updatedAt || req.createdAt || new Date().toISOString() },
            apiStatus: req.status,
            senderName: senderName,
          };
        },
      );

      const allNotifications = [
        ...inviteNotifications,
        ...myRequestsNotifications,
        ...receivedRequestsNotifications,
      ];

      setNotifications(allNotifications);
    } catch (error) {
      console.error("Failed to load invites and requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjectInvites();
  }, []);

  const fetchProjectDetails = async (
    projectId: string,
  ): Promise<ProjectDetails | null> => {
    try {
      return {
        id: projectId,
        name:
          notifications.find((n) => n.projectId === projectId)?.projectName ||
          "Project",
        description:
          "Collaborate with team members, track tasks, and achieve milestones.",
        owner: { id: "1", name: "Project Owner", email: "owner@example.com" },
        createdAt: new Date().toISOString(),
        membersCount: 5,
        tasksCount: 12,
        status: "active",
      };
    } catch {
      return null;
    }
  };

  const handleNotificationClick = async (
    notification: ProjectInviteNotification,
  ) => {
    if (notification.id === "profile_completion_warning") {
      navigate("/profile");
      return;
    }
    setSelectedInvite(notification);
    setModalLoading(true);
    setShowModal(true);
    if (!notification.status.read) {
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notification.id
            ? { ...n, status: { ...n.status, read: true } }
            : n,
        ),
      );
    }
    const details = await fetchProjectDetails(notification.projectId);
    setProjectDetails(details);
    setModalLoading(false);
  };

  const handleRespondToInvite = async (action: "ACCEPTED" | "REJECTED") => {
    if (!selectedInvite) return;
    try {
      if (selectedInvite.type?.startsWith("leader_request")) {
        await respondToProjectRequest({
          requestId: selectedInvite.id,
          action,
        });
      } else {
        await respondToProjectInvite({
          inviteId: selectedInvite.inviteId,
          action,
        });
      }
      setNotifications((prev) =>
        prev.filter((n) => n.id !== selectedInvite.id),
      );
      setShowModal(false);
      setSelectedInvite(null);
      setProjectDetails(null);
    } catch (error) {
      console.error(`Failed to respond to invite/request:`, error);
    }
  };

  const filteredNotifications = useMemo(() => {
    let filtered = [...notifications];
    if (activeTab === "unread")
      filtered = filtered.filter((n) => !n.status.read);
    if (activeTab === "pinned")
      filtered = filtered.filter((n) => n.status.pinned);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.message.toLowerCase().includes(q) ||
          n.projectName.toLowerCase().includes(q) ||
          n.invitedBy.name.toLowerCase().includes(q),
      );
    }
    if (filters.readStatus === "read")
      filtered = filtered.filter((n) => n.status.read);
    if (filters.readStatus === "unread")
      filtered = filtered.filter((n) => !n.status.read);
    if (filters.dateRange !== "all") {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      filtered = filtered.filter((n) => {
        const created = new Date(n.timestamps.created);
        if (filters.dateRange === "today") return created >= today;
        if (filters.dateRange === "week")
          return created >= new Date(now.getTime() - 7 * 86400000);
        if (filters.dateRange === "month")
          return created >= new Date(now.getTime() - 30 * 86400000);
        return true;
      });
    }
    filtered.sort((a, b) =>
      sortBy === "newest"
        ? new Date(b.timestamps.created).getTime() -
          new Date(a.timestamps.created).getTime()
        : new Date(a.timestamps.created).getTime() -
          new Date(b.timestamps.created).getTime(),
    );

    const showProfileWarning = localStorage.getItem("profileCompleteStatus") === "incomplete";
    if (showProfileWarning) {
      const profileWarningNotification: ProjectInviteNotification = {
        id: "profile_completion_warning",
        type: "profile_warning" as any,
        title: "Complete Your Profile",
        message: "Please complete your profile details to access all platform features.",
        inviteId: "",
        projectId: "",
        projectName: "System",
        invitedBy: { id: "system", name: "System", email: "system@sthitih.com" },
        status: {
          read: false,
          pinned: true,
          archived: false,
          starred: false,
        },
        timestamps: { created: new Date().toISOString() },
      };

      let shouldInclude = true;
      if (activeTab === "unread" && profileWarningNotification.status.read) {
        shouldInclude = false;
      }
      if (activeTab === "pinned" && !profileWarningNotification.status.pinned) {
        shouldInclude = false;
      }
      if (filters.readStatus === "read" && !profileWarningNotification.status.read) {
        shouldInclude = false;
      }
      if (filters.readStatus === "unread" && profileWarningNotification.status.read) {
        shouldInclude = false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        shouldInclude =
          profileWarningNotification.title.toLowerCase().includes(q) ||
          profileWarningNotification.message.toLowerCase().includes(q);
      }
      if (shouldInclude) {
        filtered.unshift(profileWarningNotification);
      }
    }

    return filtered;
  }, [notifications, activeTab, searchQuery, filters, sortBy]);

  const totalItems = filteredNotifications.length;
  const totalPages = Math.ceil(totalItems / pagination.itemsPerPage);
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      totalItems,
      totalPages,
      currentPage: prev.currentPage > totalPages ? 1 : prev.currentPage,
    }));
  }, [totalItems, totalPages]);

  const paginatedNotifications = useMemo(() => {
    const start =
      (Math.min(pagination.currentPage, Math.max(1, totalPages)) - 1) *
      pagination.itemsPerPage;
    return filteredNotifications.slice(start, start + pagination.itemsPerPage);
  }, [
    filteredNotifications,
    pagination.currentPage,
    pagination.itemsPerPage,
    totalPages,
  ]);

  const groupedNotifications = useMemo(() => {
    if (groupBy === "none")
      return [
        { date: "All Notifications", notifications: paginatedNotifications },
      ];
    const groups: Record<string, ProjectInviteNotification[]> = {};
    paginatedNotifications.forEach((n) => {
      const date = new Date(n.timestamps.created);
      const today = new Date();
      const yesterday = new Date(today.getTime() - 86400000);
      let key =
        date.toDateString() === today.toDateString()
          ? "Today"
          : date.toDateString() === yesterday.toDateString()
            ? "Yesterday"
            : format(date, "MMMM d, yyyy");
      if (!groups[key]) groups[key] = [];
      groups[key].push(n);
    });
    return Object.entries(groups).map(([date, notifications]) => ({
      date,
      notifications,
    }));
  }, [paginatedNotifications, groupBy]);

  useEffect(() => {
    if (showFilters && filterButtonRef.current) {
      const rect = filterButtonRef.current.getBoundingClientRect();
      setFilterDropdownPosition({ top: rect.bottom + 8, left: rect.left });
    }
  }, [showFilters]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showFilters &&
        filterDropdownRef.current &&
        filterButtonRef.current &&
        !filterDropdownRef.current.contains(event.target as Node) &&
        !filterButtonRef.current.contains(event.target as Node)
      ) {
        setShowFilters(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showFilters]);

  const handlePageChange = (page: number) =>
    setPagination((prev) => ({
      ...prev,
      currentPage: Math.max(1, Math.min(page, prev.totalPages)),
    }));
  const handleBulkMarkRead = () => {
    updateMultipleStoredStatuses(selectedNotifications, { read: true });
    setNotifications((prev) =>
      prev.map((n) =>
        selectedNotifications.includes(n.id)
          ? { ...n, status: { ...n.status, read: true } }
          : n,
      ),
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };
  const handleBulkMarkUnread = () => {
    updateMultipleStoredStatuses(selectedNotifications, { read: false });
    setNotifications((prev) =>
      prev.map((n) =>
        selectedNotifications.includes(n.id)
          ? { ...n, status: { ...n.status, read: false } }
          : n,
      ),
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };
  const handleBulkPin = () => {
    updateMultipleStoredStatuses(selectedNotifications, { pinned: true });
    setNotifications((prev) =>
      prev.map((n) =>
        selectedNotifications.includes(n.id)
          ? { ...n, status: { ...n.status, pinned: true } }
          : n,
      ),
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };
  const handleBulkArchive = () => {
    setNotifications((prev) =>
      prev.map((n) =>
        selectedNotifications.includes(n.id)
          ? { ...n, status: { ...n.status, archived: true } }
          : n,
      ),
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };
  const handleBulkDelete = () => {
    setNotifications((prev) =>
      prev.filter((n) => !selectedNotifications.includes(n.id)),
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };
  const handleMarkRead = (id: string, read: boolean) => {
    updateStoredNotificationStatus(id, { read });
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, status: { ...n.status, read } } : n,
      ),
    );
  };
  const handleTogglePin = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => {
        if (n.id === id) {
          const newPinned = !n.status.pinned;
          updateStoredNotificationStatus(id, { pinned: newPinned });
          return { ...n, status: { ...n.status, pinned: newPinned } };
        }
        return n;
      }),
    );
  };
  const handleArchive = (id: string) =>
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, status: { ...n.status, archived: true } } : n,
      ),
    );
  const handleDelete = (id: string) =>
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  const showProfileWarning = localStorage.getItem("profileCompleteStatus") === "incomplete";
  const unreadCount = notifications.filter((n) => !n.status.read).length + (showProfileWarning ? 1 : 0);
  const pinnedCount = notifications.filter((n) => n.status.pinned).length + (showProfileWarning ? 1 : 0);

  return (
    <div className="w-full" style={{ backgroundColor: colors.background }}>
      <div className="px-3 pt-3 pb-4">
        {/* Action Bar with "Notifications" text on left */}
        <div
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: "12px",
            padding: "12px 16px",
            marginBottom: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          {/* Left side - Notifications text */}
          <div>
            <h1
              style={{
                fontSize: "20px",
                fontWeight: "600",
                color: colors.textPrimary,
                margin: 0,
              }}
            >
              Notifications
            </h1>
          </div>

          {/* Right side - Action Buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => {
                setBulkActionMode(!bulkActionMode);
                setSelectedNotifications([]);
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "8px",
                fontSize: "13px",
                backgroundColor: bulkActionMode
                  ? colors.primaryBg
                  : "transparent",
                border: `1px solid ${colors.border}`,
                color: bulkActionMode ? colors.primary : colors.textSecondary,
              }}
            >
              {bulkActionMode ? "Cancel" : "Select"}
            </button>
            <button
              ref={filterButtonRef}
              onClick={() => setShowFilters(!showFilters)}
              style={{
                padding: "6px 10px",
                borderRadius: "8px",
                backgroundColor: showFilters ? colors.primaryBg : "transparent",
                border: `1px solid ${colors.border}`,
              }}
            >
              <Filter size={16} style={{ color: colors.textSecondary }} />
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              style={{
                padding: "6px 10px",
                borderRadius: "8px",
                fontSize: "13px",
                backgroundColor: "transparent",
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
                cursor: "pointer",
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
            <div
              style={{
                display: "flex",
                borderRadius: "8px",
                border: `1px solid ${colors.border}`,
                overflow: "hidden",
              }}
            >
              <button
                onClick={() => setViewMode("list")}
                style={{
                  padding: "6px 10px",
                  backgroundColor:
                    viewMode === "list" ? colors.primaryBg : "transparent",
                }}
              >
                <Eye
                  size={14}
                  style={{
                    color:
                      viewMode === "list"
                        ? colors.primary
                        : colors.textSecondary,
                  }}
                />
              </button>
              <button
                onClick={() => setViewMode("compact")}
                style={{
                  padding: "6px 10px",
                  backgroundColor:
                    viewMode === "compact" ? colors.primaryBg : "transparent",
                  borderLeft: `1px solid ${colors.border}`,
                }}
              >
                <EyeOff
                  size={14}
                  style={{
                    color:
                      viewMode === "compact"
                        ? colors.primary
                        : colors.textSecondary,
                  }}
                />
              </button>
            </div>
            <button
              onClick={() => setShowSettings(true)}
              style={{
                padding: "6px 10px",
                borderRadius: "8px",
                backgroundColor: colors.primaryBg,
                border: `1px solid ${colors.border}`,
              }}
            >
              <Settings size={16} style={{ color: colors.primary }} />
            </button>
          </div>
        </div>

        {/* Filter Dropdown */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              ref={filterDropdownRef}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              style={{
                position: "fixed",
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: "12px",
                padding: "16px",
                width: "280px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                top: filterDropdownPosition.top,
                left: filterDropdownPosition.left,
                zIndex: 50,
              }}
            >
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  marginBottom: "12px",
                  color: colors.textPrimary,
                }}
              >
                Filter Notifications
              </h3>
              <div style={{ marginBottom: "12px" }}>
                <label
                  style={{
                    fontSize: "12px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    display: "block",
                    color: colors.textTertiary,
                  }}
                >
                  Read Status
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  {(["all", "read", "unread"] as ReadStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() =>
                        setFilters((prev) => ({ ...prev, readStatus: s }))
                      }
                      style={{
                        flex: 1,
                        padding: "6px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        backgroundColor:
                          filters.readStatus === s
                            ? colors.primaryBg
                            : "transparent",
                        border: `1px solid ${colors.border}`,
                        color:
                          filters.readStatus === s
                            ? colors.primary
                            : colors.textSecondary,
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: "12px" }}>
                <label
                  style={{
                    fontSize: "12px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    display: "block",
                    color: colors.textTertiary,
                  }}
                >
                  Date Range
                </label>
                <select
                  value={filters.dateRange}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      dateRange: e.target.value as DateRange,
                    }))
                  }
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                </select>
              </div>
              <button
                onClick={() =>
                  setFilters({ readStatus: "all", dateRange: "all" })
                }
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  backgroundColor: colors.primaryBg,
                  color: colors.primary,
                  border: "none",
                }}
              >
                Clear All Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content - Two Column Layout without Overview */}
        <div style={{ display: "flex", gap: "24px" }}>
          {/* Left Sidebar - Only Tabs */}
          <div style={{ width: "200px", flexShrink: 0 }}>
            <div
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: "12px",
                padding: "8px",
              }}
            >
              {[
                {
                  id: "all" as ActiveTab,
                  label: "All",
                  count: notifications.length,
                  icon: Inbox,
                },
                {
                  id: "unread" as ActiveTab,
                  label: "Unread",
                  count: unreadCount,
                  icon: Eye,
                },
                {
                  id: "pinned" as ActiveTab,
                  label: "Pinned",
                  count: pinnedCount,
                  icon: Pin,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      marginBottom: "4px",
                      backgroundColor:
                        activeTab === tab.id ? colors.primaryBg : "transparent",
                      color:
                        activeTab === tab.id
                          ? colors.primary
                          : colors.textSecondary,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <Icon size={16} />
                      <span style={{ fontSize: "13px", fontWeight: "500" }}>
                        {tab.label}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: "11px",
                        padding: "2px 6px",
                        borderRadius: "12px",
                        backgroundColor:
                          activeTab === tab.id
                            ? colors.primaryBg
                            : colors.divider,
                        color:
                          activeTab === tab.id
                            ? colors.primary
                            : colors.textTertiary,
                      }}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Content - Notifications List */}
          <div style={{ flex: 1 }}>
            {bulkActionMode && selectedNotifications.length > 0 && (
              <div
                style={{
                  backgroundColor: colors.primaryBg,
                  border: `1px solid ${colors.primary}`,
                  borderRadius: "10px",
                  padding: "12px 16px",
                  marginBottom: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontSize: "13px", color: colors.primary }}>
                  {selectedNotifications.length} selected
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={handleBulkMarkRead}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      backgroundColor: colors.surface,
                      color: colors.primary,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <Check
                      size={12}
                      style={{ display: "inline", marginRight: "4px" }}
                    />
                    Mark Read
                  </button>
                  <button
                    onClick={handleBulkMarkUnread}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      backgroundColor: colors.surface,
                      color: colors.primary,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <EyeOff
                      size={12}
                      style={{ display: "inline", marginRight: "4px" }}
                    />
                    Mark Unread
                  </button>
                  <button
                    onClick={handleBulkPin}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      backgroundColor: colors.surface,
                      color: colors.primary,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <Pin
                      size={12}
                      style={{ display: "inline", marginRight: "4px" }}
                    />
                    Pin
                  </button>
                  <button
                    onClick={handleBulkArchive}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      backgroundColor: colors.surface,
                      color: colors.primary,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <Archive
                      size={12}
                      style={{ display: "inline", marginRight: "4px" }}
                    />
                    Archive
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      backgroundColor: `${colors.danger}20`,
                      color: colors.danger,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2
                      size={12}
                      style={{ display: "inline", marginRight: "4px" }}
                    />
                    Delete
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div style={{ textAlign: "center", padding: "60px" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    border: `2px solid ${colors.border}`,
                    borderTopColor: colors.primary,
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                    margin: "0 auto 16px",
                  }}
                ></div>
                <p style={{ color: colors.textSecondary }}>
                  Loading notifications...
                </p>
              </div>
            ) : paginatedNotifications.length === 0 ? (
              <div
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: "12px",
                  padding: "60px",
                  textAlign: "center",
                }}
              >
                <h3
                  style={{
                    fontSize: "16px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    color: colors.textPrimary,
                  }}
                >
                  No notifications
                </h3>
                <p style={{ fontSize: "13px", color: colors.textTertiary }}>
                  {searchQuery
                    ? "Try adjusting your search"
                    : "You have no project invites"}
                </p>
              </div>
            ) : (
              <>
                {groupedNotifications.map((group) => (
                  <div key={group.date} style={{ marginBottom: "24px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "12px",
                      }}
                    >
                      <h3
                        style={{
                          fontSize: "12px",
                          fontWeight: "600",
                          color: colors.textTertiary,
                          margin: 0,
                        }}
                      >
                        {group.date}
                      </h3>
                      <div
                        style={{
                          flex: 1,
                          height: "1px",
                          backgroundColor: colors.divider,
                          marginLeft: "12px",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      {group.notifications.map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${notification.id === "profile_completion_warning" ? "#F59E0B" : (notification.status.pinned ? colors.primary : colors.border)}`,
                            borderRadius: "12px",
                            padding: viewMode === "compact" ? "12px" : "16px",
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                        >
                          <div style={{ display: "flex", gap: "12px" }}>
                            {bulkActionMode && notification.id !== "profile_completion_warning" && (
                              <input
                                type="checkbox"
                                checked={selectedNotifications.includes(
                                  notification.id,
                                )}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  e.target.checked
                                    ? setSelectedNotifications((prev) => [
                                        ...prev,
                                        notification.id,
                                      ])
                                    : setSelectedNotifications((prev) =>
                                        prev.filter(
                                          (id) => id !== notification.id,
                                        ),
                                      );
                                }}
                                style={{ marginTop: "8px" }}
                              />
                            )}
                            <NotificationIcon type={notification.type} />
                            <div style={{ flex: 1 }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "flex-start",
                                  marginBottom: "4px",
                                }}
                              >
                                <h4
                                  style={{
                                    fontSize: "14px",
                                    fontWeight: "600",
                                    margin: 0,
                                    color: colors.textPrimary,
                                  }}
                                >
                                  {notification.title}
                                </h4>
                                <span
                                  style={{
                                    fontSize: "11px",
                                    color: colors.textTertiary,
                                  }}
                                >
                                  {formatDistanceToNow(
                                    new Date(notification.timestamps.created),
                                    { addSuffix: true },
                                  )}
                                </span>
                              </div>
                              <p
                                style={{
                                  fontSize: "13px",
                                  color: colors.textSecondary,
                                  margin: "4px 0",
                                }}
                              >
                                {notification.message}
                              </p>
                              {viewMode === "list" && (
                                <div
                                  style={{
                                    display: "flex",
                                    gap: "16px",
                                    marginTop: "8px",
                                  }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "4px",
                                    }}
                                  >
                                    <FolderOpen
                                      size={12}
                                      style={{ color: colors.textTertiary }}
                                    />
                                    <span
                                      style={{
                                        fontSize: "11px",
                                        color: colors.textTertiary,
                                      }}
                                    >
                                      {notification.projectName}
                                    </span>
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "4px",
                                    }}
                                  >
                                    <UserPlus
                                      size={12}
                                      style={{ color: colors.textTertiary }}
                                    />
                                    <span
                                      style={{
                                        fontSize: "11px",
                                        color: colors.textTertiary,
                                      }}
                                    >
                                      by {notification.invitedBy.name}
                                    </span>
                                  </div>
                                </div>
                              )}
                              {viewMode === "compact" && (
                                <div
                                  style={{
                                    display: "flex",
                                    gap: "12px",
                                    marginTop: "8px",
                                    fontSize: "11px",
                                    color: colors.textTertiary,
                                  }}
                                >
                                  <span>
                                    {formatDistanceToNow(
                                      new Date(notification.timestamps.created),
                                      { addSuffix: true },
                                    )}
                                  </span>
                                  <span>•</span>
                                  <span>{notification.projectName}</span>
                                  <span>•</span>
                                  <span>by {notification.invitedBy.name}</span>
                                </div>
                              )}
                            </div>
                            {!bulkActionMode && notification.id !== "profile_completion_warning" && (
                              <div style={{ display: "flex", gap: "4px" }}>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMarkRead(
                                      notification.id,
                                      !notification.status.read,
                                    );
                                  }}
                                  style={{
                                    padding: "6px",
                                    borderRadius: "6px",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: notification.status.read
                                      ? colors.textTertiary
                                      : colors.primary,
                                  }}
                                >
                                  {notification.status.read ? (
                                    <EyeOff size={14} />
                                  ) : (
                                    <Eye size={14} />
                                  )}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleTogglePin(notification.id);
                                  }}
                                  style={{
                                    padding: "6px",
                                    borderRadius: "6px",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: notification.status.pinned
                                      ? colors.primary
                                      : colors.textTertiary,
                                  }}
                                >
                                  <Pin size={14} />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleArchive(notification.id);
                                  }}
                                  style={{
                                    padding: "6px",
                                    borderRadius: "6px",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: colors.textTertiary,
                                  }}
                                >
                                  <Archive size={14} />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(notification.id);
                                  }}
                                  style={{
                                    padding: "6px",
                                    borderRadius: "6px",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: colors.danger,
                                  }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {totalPages > 1 && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: "24px",
                      paddingTop: "16px",
                      borderTop: `1px solid ${colors.divider}`,
                    }}
                  >
                    <span
                      style={{ fontSize: "12px", color: colors.textTertiary }}
                    >
                      Showing{" "}
                      {(pagination.currentPage - 1) * pagination.itemsPerPage +
                        1}{" "}
                      to{" "}
                      {Math.min(
                        pagination.currentPage * pagination.itemsPerPage,
                        totalItems,
                      )}{" "}
                      of {totalItems}
                    </span>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        onClick={() => handlePageChange(1)}
                        disabled={pagination.currentPage === 1}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "6px",
                          backgroundColor: colors.divider,
                          border: "none",
                          cursor: "pointer",
                          opacity: pagination.currentPage === 1 ? 0.5 : 1,
                        }}
                      >
                        <ChevronsLeft size={14} />
                      </button>
                      <button
                        onClick={() =>
                          handlePageChange(pagination.currentPage - 1)
                        }
                        disabled={pagination.currentPage === 1}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "6px",
                          backgroundColor: colors.divider,
                          border: "none",
                          cursor: "pointer",
                          opacity: pagination.currentPage === 1 ? 0.5 : 1,
                        }}
                      >
                        <ChevronLeft size={14} />
                      </button>
                      {Array.from(
                        { length: Math.min(5, totalPages) },
                        (_, i) => {
                          let page =
                            pagination.currentPage <= 3
                              ? i + 1
                              : pagination.currentPage >= totalPages - 2
                                ? totalPages - 4 + i
                                : pagination.currentPage - 2 + i;
                          return (
                            <button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "6px",
                                backgroundColor:
                                  pagination.currentPage === page
                                    ? colors.primary
                                    : colors.divider,
                                color:
                                  pagination.currentPage === page
                                    ? "white"
                                    : colors.textSecondary,
                                border: "none",
                                cursor: "pointer",
                              }}
                            >
                              {page}
                            </button>
                          );
                        },
                      )}
                      <button
                        onClick={() =>
                          handlePageChange(pagination.currentPage + 1)
                        }
                        disabled={pagination.currentPage === totalPages}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "6px",
                          backgroundColor: colors.divider,
                          border: "none",
                          cursor: "pointer",
                          opacity:
                            pagination.currentPage === totalPages ? 0.5 : 1,
                        }}
                      >
                        <ChevronRight size={14} />
                      </button>
                      <button
                        onClick={() => handlePageChange(totalPages)}
                        disabled={pagination.currentPage === totalPages}
                        style={{
                          padding: "6px 10px",
                          borderRadius: "6px",
                          backgroundColor: colors.divider,
                          border: "none",
                          cursor: "pointer",
                          opacity:
                            pagination.currentPage === totalPages ? 0.5 : 1,
                        }}
                      >
                        <ChevronsRight size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
            }}
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{
                backgroundColor: colors.surface,
                borderRadius: "16px",
                padding: "24px",
                width: "400px",
                maxWidth: "90%",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: "600",
                  marginBottom: "20px",
                  color: colors.textPrimary,
                }}
              >
                Notification Settings
              </h2>
              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{
                    fontSize: "13px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    display: "block",
                    color: colors.textPrimary,
                  }}
                >
                  Group By
                </label>
                <select
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as GroupBy)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
                >
                  <option value="date">Date</option>
                  <option value="none">No Grouping</option>
                </select>
              </div>
              <div style={{ marginBottom: "24px" }}>
                <label
                  style={{
                    fontSize: "13px",
                    fontWeight: "500",
                    marginBottom: "8px",
                    display: "block",
                    color: colors.textPrimary,
                  }}
                >
                  Items Per Page
                </label>
                <select
                  value={pagination.itemsPerPage}
                  onChange={(e) =>
                    setPagination((prev) => ({
                      ...prev,
                      itemsPerPage: parseInt(e.target.value),
                      currentPage: 1,
                    }))
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
                >
                  <option value="10">10 per page</option>
                  <option value="20">20 per page</option>
                  <option value="50">50 per page</option>
                </select>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
              >
                <button
                  onClick={() => setShowSettings(false)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    backgroundColor: "transparent",
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowSettings(false)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    background: colors.gradientPrimary,
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProjectRequestsNotificationsModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        notification={selectedInvite}
        projectDetails={projectDetails}
        loading={modalLoading}
        onRespond={handleRespondToInvite}
      />
    </div>
  );
};

export default NotificationsPage;
