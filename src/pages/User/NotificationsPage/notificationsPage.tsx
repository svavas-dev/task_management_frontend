// @/pages/User/NotificationsPage/notificationsPage.tsx

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Bell,
  Filter,
  Pin,
  Archive,
  Trash2,
  FolderOpen,
  UserPlus,
  Settings,
  Search,
  X,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  Inbox,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow, format } from "date-fns";
import {
  getReceivedProjectInvites,
  respondToProjectInvite,
} from "@/services/pis.service";
import { ProjectRequestsNotificationsModal } from "@/pages/User/NotificationsPage/projectRequestsNotifcationsModal";

// Elegant color palette matching your platform
const colors = {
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
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.05)",
  highlight: "rgba(139, 105, 73, 0.08)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
};

// Types
type NotificationType = "project_invite";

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
  owner: {
    id: string;
    name: string;
    email: string;
  };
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
  invitedBy: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  status: {
    read: boolean;
    pinned: boolean;
    archived: boolean;
    starred: boolean;
  };
  timestamps: {
    created: string;
    expires?: string;
  };
}

interface NotificationGroup {
  date: string;
  notifications: ProjectInviteNotification[];
}

interface FilterOptions {
  readStatus: ReadStatus;
  dateRange: DateRange;
}

// Notification Icon Component
const NotificationIcon: React.FC<{ type: NotificationType }> = ({}) => {
  return (
    <div
      className="relative w-10 h-10 rounded-xl flex items-center justify-center"
      style={{
        background: `linear-gradient(135deg, ${colors.primary}20, ${colors.primary}10)`,
        color: colors.primary,
      }}
    >
      <UserPlus className="w-5 h-5" />
    </div>
  );
};

// Main Notifications Page Component
const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<
    ProjectInviteNotification[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>(
    [],
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("all");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filters, setFilters] = useState<FilterOptions>({
    readStatus: "all",
    dateRange: "all",
  });
  const [bulkActionMode, setBulkActionMode] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [groupBy, setGroupBy] = useState<GroupBy>("date");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  // Modal state
  const [selectedInvite, setSelectedInvite] =
    useState<ProjectInviteNotification | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalLoading, setModalLoading] = useState<boolean>(false);
  const [projectDetails, setProjectDetails] = useState<ProjectDetails | null>(
    null,
  );

  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  });

  // Refs for dropdowns
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const [filterDropdownPosition, setFilterDropdownPosition] = useState({
    top: 0,
    left: 0,
  });

  // Load project invites from API
  const loadProjectInvites = async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await getReceivedProjectInvites();
      // Fix: Access the data property from AxiosResponse
      const invites = response.data?.invites || [];

      // Transform invites to notification format
      const inviteNotifications: ProjectInviteNotification[] = invites.map(
        (invite: any) => ({
          id: invite.id,
          type: "project_invite",
          title: "Project Invitation",
          message: `${invite.invitedBy?.name || "Someone"} invited you to join project "${invite.projectName}"`,
          inviteId: invite.id,
          projectId: invite.projectId,
          projectName: invite.projectName,
          invitedBy: {
            id: invite.invitedBy?.id || "unknown",
            name: invite.invitedBy?.name || "Unknown User",
            email: invite.invitedBy?.email || "",
            avatar: invite.invitedBy?.avatar,
          },
          status: {
            read: false, // You can add read status to your backend if needed
            pinned: false,
            archived: false,
            starred: false,
          },
          timestamps: {
            created: invite.createdAt,
            expires: invite.expiresAt,
          },
        }),
      );

      setNotifications(inviteNotifications);
    } catch (error) {
      console.error("Failed to load project invites:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load notifications on mount
  useEffect(() => {
    loadProjectInvites();
  }, []);

  // Fetch project details when modal opens
  const fetchProjectDetails = async (
    projectId: string,
  ): Promise<ProjectDetails | null> => {
    try {
      // Replace with your actual API call to fetch project details
      // const response = await getProjectDetails(projectId);
      // return response.data;

      // Mock project details for now - replace with actual API call
      return {
        id: projectId,
        name:
          notifications.find((n) => n.projectId === projectId)?.projectName ||
          "Project",
        description:
          "This is a project where you can collaborate with team members, track tasks, and achieve milestones together.",
        owner: {
          id: "1",
          name: "John Doe",
          email: "john@example.com",
        },
        createdAt: new Date().toISOString(),
        membersCount: 5,
        tasksCount: 12,
        status: "active",
      };
    } catch (error) {
      console.error("Failed to fetch project details:", error);
      return null;
    }
  };

  // Handle notification click to open modal
  const handleNotificationClick = async (
    notification: ProjectInviteNotification,
  ): Promise<void> => {
    setSelectedInvite(notification);
    setModalLoading(true);
    setShowModal(true);

    // Mark as read when clicked
    if (!notification.status.read) {
      handleMarkRead(notification.id, true);
    }

    // Fetch project details
    const details = await fetchProjectDetails(notification.projectId);
    setProjectDetails(details);
    setModalLoading(false);
  };

  // Handle accept/reject from modal
  const handleRespondToInvite = async (
    action: "ACCEPTED" | "REJECTED",
  ): Promise<void> => {
    if (!selectedInvite) return;

    try {
      await respondToProjectInvite({
        inviteId: selectedInvite.inviteId,
        action: action,
      });

      // Remove the notification from the list after responding
      setNotifications((prev) =>
        prev.filter((n) => n.id !== selectedInvite.id),
      );
      setShowModal(false);
      setSelectedInvite(null);
      setProjectDetails(null);

      // You can show a success toast here
      console.log(`Invite ${action.toLowerCase()} successfully`);
    } catch (error) {
      console.error(`Failed to ${action.toLowerCase()} invite:`, error);
      // Show error toast here
    }
  };

  // Apply filters and search
  const filteredNotifications = useMemo((): ProjectInviteNotification[] => {
    let filtered = [...notifications];

    // Apply tab filter
    if (activeTab === "unread") {
      filtered = filtered.filter((n) => !n.status.read);
    } else if (activeTab === "pinned") {
      filtered = filtered.filter((n) => n.status.pinned);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.message.toLowerCase().includes(query) ||
          n.projectName.toLowerCase().includes(query) ||
          n.invitedBy.name.toLowerCase().includes(query),
      );
    }

    // Apply read status filter
    if (filters.readStatus === "read") {
      filtered = filtered.filter((n) => n.status.read);
    } else if (filters.readStatus === "unread") {
      filtered = filtered.filter((n) => !n.status.read);
    }

    // Apply date range filter
    if (filters.dateRange !== "all") {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      filtered = filtered.filter((n) => {
        const created = new Date(n.timestamps.created);
        if (filters.dateRange === "today") {
          return created >= today;
        } else if (filters.dateRange === "week") {
          const weekAgo = new Date(now.getTime() - 7 * 86400000);
          return created >= weekAgo;
        } else if (filters.dateRange === "month") {
          const monthAgo = new Date(now.getTime() - 30 * 86400000);
          return created >= monthAgo;
        }
        return true;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (sortBy === "newest") {
        return (
          new Date(b.timestamps.created).getTime() -
          new Date(a.timestamps.created).getTime()
        );
      } else {
        return (
          new Date(a.timestamps.created).getTime() -
          new Date(b.timestamps.created).getTime()
        );
      }
    });

    return filtered;
  }, [notifications, activeTab, searchQuery, filters, sortBy]);

  // Calculate pagination values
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

  // Get paginated notifications
  const paginatedNotifications = useMemo((): ProjectInviteNotification[] => {
    const validCurrentPage = Math.min(
      pagination.currentPage,
      Math.max(1, totalPages),
    );
    const startIndex = (validCurrentPage - 1) * pagination.itemsPerPage;
    const endIndex = startIndex + pagination.itemsPerPage;
    return filteredNotifications.slice(startIndex, endIndex);
  }, [
    filteredNotifications,
    pagination.currentPage,
    pagination.itemsPerPage,
    totalPages,
  ]);

  // Group notifications
  const groupedNotifications = useMemo((): NotificationGroup[] => {
    if (groupBy === "none") {
      return [
        { date: "All Notifications", notifications: paginatedNotifications },
      ];
    }

    const groups: Record<string, ProjectInviteNotification[]> = {};

    paginatedNotifications.forEach((notification) => {
      const date = new Date(notification.timestamps.created);
      const today = new Date();
      const yesterday = new Date(today.getTime() - 86400000);

      let groupKey: string;
      if (date.toDateString() === today.toDateString()) {
        groupKey = "Today";
      } else if (date.toDateString() === yesterday.toDateString()) {
        groupKey = "Yesterday";
      } else {
        groupKey = format(date, "MMMM d, yyyy");
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(notification);
    });

    return Object.entries(groups).map(([date, notifications]) => ({
      date,
      notifications,
    }));
  }, [paginatedNotifications, groupBy]);

  // Update filter dropdown position
  useEffect(() => {
    if (showFilters && filterButtonRef.current) {
      const rect = filterButtonRef.current.getBoundingClientRect();
      setFilterDropdownPosition({
        top: rect.bottom + 8,
        left: rect.left,
      });
    }
  }, [showFilters]);

  // Handle click outside for filter dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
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

  // Pagination handlers
  const handlePageChange = (page: number): void => {
    setPagination((prev) => ({
      ...prev,
      currentPage: Math.max(1, Math.min(page, prev.totalPages)),
    }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFirstPage = (): void => handlePageChange(1);
  const handleLastPage = (): void => handlePageChange(pagination.totalPages);
  const handlePrevPage = (): void =>
    handlePageChange(pagination.currentPage - 1);
  const handleNextPage = (): void =>
    handlePageChange(pagination.currentPage + 1);

  // Bulk actions
  const handleBulkMarkRead = (): void => {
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

  const handleBulkMarkUnread = (): void => {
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

  const handleBulkPin = (): void => {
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

  const handleBulkArchive = (): void => {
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

  const handleBulkDelete = (): void => {
    setNotifications((prev) =>
      prev.filter((n) => !selectedNotifications.includes(n.id)),
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };

  // Individual actions
  const handleMarkRead = (id: string, read: boolean): void => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, status: { ...n.status, read } } : n,
      ),
    );
  };

  const handleTogglePin = (id: string): void => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, status: { ...n.status, pinned: !n.status.pinned } }
          : n,
      ),
    );
  };

  const handleArchive = (id: string): void => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, status: { ...n.status, archived: true } } : n,
      ),
    );
  };

  const handleDelete = (id: string): void => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Stats
  const unreadCount: number = notifications.filter(
    (n) => !n.status.read,
  ).length;
  const pinnedCount: number = notifications.filter(
    (n) => n.status.pinned,
  ).length;

  // Handle tab change
  const handleTabChange = (tab: ActiveTab): void => {
    setActiveTab(tab);
  };

  // Handle sort change
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setSortBy(e.target.value as SortBy);
  };

  // Handle read status change
  const handleReadStatusChange = (status: ReadStatus): void => {
    setFilters((prev) => ({ ...prev, readStatus: status }));
  };

  // Handle date range change
  const handleDateRangeChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
  ): void => {
    setFilters((prev) => ({ ...prev, dateRange: e.target.value as DateRange }));
  };

  // Handle clear filters
  const handleClearFilters = (): void => {
    setFilters({
      readStatus: "all",
      dateRange: "all",
    });
  };

  // Refresh notifications
  const handleRefresh = (): void => {
    loadProjectInvites();
  };

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: colors.background }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Actions Bar */}
        <div
          className="rounded-xl p-4 mb-8 flex items-center justify-between w-full"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}
        >
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
              style={{ color: colors.textTertiary }}
            />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchQuery(e.target.value)
              }
              className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
              style={{
                backgroundColor: colors.background,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                <X className="w-4 h-4" style={{ color: colors.textTertiary }} />
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setBulkActionMode(!bulkActionMode);
                setSelectedNotifications([]);
              }}
              className="px-3 py-2 rounded-lg text-sm transition-all duration-200"
              style={{
                backgroundColor: bulkActionMode
                  ? colors.highlight
                  : "transparent",
                color: bulkActionMode
                  ? colors.primaryDark
                  : colors.textSecondary,
                border: `1px solid ${bulkActionMode ? colors.primary : colors.border}`,
              }}
            >
              {bulkActionMode ? "Cancel" : "Select"}
            </button>

            <button
              ref={filterButtonRef}
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 rounded-lg transition-all duration-200 relative"
              style={{
                backgroundColor: showFilters ? colors.highlight : "transparent",
                border: `1px solid ${colors.border}`,
              }}
            >
              <Filter
                className="w-4 h-4"
                style={{ color: colors.textSecondary }}
              />
            </button>

            <select
              value={sortBy}
              onChange={handleSortChange}
              className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
              style={{
                backgroundColor: "transparent",
                color: colors.textSecondary,
                border: `1px solid ${colors.border}`,
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            <div
              className="flex rounded-lg border"
              style={{ borderColor: colors.border }}
            >
              <button
                onClick={() => setViewMode("list")}
                className="p-2"
                style={{
                  backgroundColor:
                    viewMode === "list" ? colors.highlight : "transparent",
                  borderTopLeftRadius: "0.5rem",
                  borderBottomLeftRadius: "0.5rem",
                }}
              >
                <Eye
                  className="w-4 h-4"
                  style={{ color: colors.textSecondary }}
                />
              </button>
              <button
                onClick={() => setViewMode("compact")}
                className="p-2"
                style={{
                  backgroundColor:
                    viewMode === "compact" ? colors.highlight : "transparent",
                  borderTopRightRadius: "0.5rem",
                  borderBottomRightRadius: "0.5rem",
                  borderLeft: `1px solid ${colors.border}`,
                }}
              >
                <EyeOff
                  className="w-4 h-4"
                  style={{ color: colors.textSecondary }}
                />
              </button>
            </div>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-lg transition-all duration-200 hover:bg-opacity-20"
              style={{ backgroundColor: colors.highlight }}
            >
              <Settings
                className="w-5 h-5"
                style={{ color: colors.textSecondary }}
              />
            </button>

            <button
              onClick={handleRefresh}
              className="p-2 rounded-lg transition-all duration-200 hover:bg-opacity-20"
              style={{ backgroundColor: colors.highlight }}
            >
              <RefreshCw
                className="w-5 h-5"
                style={{ color: colors.textSecondary }}
              />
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
              className="fixed rounded-xl shadow-lg p-4 z-50"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                top: filterDropdownPosition.top,
                left: filterDropdownPosition.left,
                width: "300px",
              }}
            >
              <h3
                className="text-sm font-semibold mb-3"
                style={{ color: colors.textPrimary }}
              >
                Filter Notifications
              </h3>

              <div className="mb-4">
                <label
                  className="text-xs font-medium mb-2 block"
                  style={{ color: colors.textTertiary }}
                >
                  Read Status
                </label>
                <div className="flex gap-2">
                  {(["all", "read", "unread"] as ReadStatus[]).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleReadStatusChange(status)}
                      className="flex-1 px-2 py-1.5 rounded-lg text-xs capitalize transition-all duration-200"
                      style={{
                        backgroundColor:
                          filters.readStatus === status
                            ? colors.highlight
                            : "transparent",
                        color:
                          filters.readStatus === status
                            ? colors.primaryDark
                            : colors.textSecondary,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label
                  className="text-xs font-medium mb-2 block"
                  style={{ color: colors.textTertiary }}
                >
                  Date Range
                </label>
                <select
                  value={filters.dateRange}
                  onChange={handleDateRangeChange}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.textPrimary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                </select>
              </div>

              <button
                onClick={handleClearFilters}
                className="w-full px-3 py-2 rounded-lg text-sm transition-all duration-200"
                style={{
                  backgroundColor: colors.highlight,
                  color: colors.primaryDark,
                }}
              >
                Clear All Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex gap-6">
          {/* Left Sidebar */}
          <div className="w-64 flex-shrink-0 mt-4">
            <div
              className="rounded-xl p-4 mb-4"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
            >
              <h3
                className="text-xs font-semibold uppercase tracking-wider mb-3"
                style={{ color: colors.textTertiary }}
              >
                Overview
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    Unread
                  </span>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    {unreadCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    Pinned
                  </span>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    {pinnedCount}
                  </span>
                </div>
              </div>
            </div>

            <div
              className="rounded-xl p-2 mb-4"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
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
                    onClick={() => handleTabChange(tab.id)}
                    className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg transition-all duration-200 mb-1 last:mb-0"
                    style={{
                      backgroundColor:
                        activeTab === tab.id ? colors.highlight : "transparent",
                      color:
                        activeTab === tab.id
                          ? colors.primaryDark
                          : colors.textSecondary,
                    }}
                  >
                    <div className="flex items-center">
                      <Icon className="w-4 h-4 mr-3" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </div>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor:
                          activeTab === tab.id
                            ? colors.primary + "20"
                            : colors.highlight,
                        color:
                          activeTab === tab.id
                            ? colors.primaryDark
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

          {/* Main Content Area */}
          <div className="flex-1 mt-4">
            {/* Bulk Actions Bar */}
            <AnimatePresence>
              {bulkActionMode && selectedNotifications.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-4 p-3 rounded-lg flex items-center justify-between"
                  style={{
                    backgroundColor: colors.highlight,
                    border: `1px solid ${colors.primary}`,
                  }}
                >
                  <span
                    className="text-sm"
                    style={{ color: colors.primaryDark }}
                  >
                    {selectedNotifications.length} notification
                    {selectedNotifications.length !== 1 ? "s" : ""} selected
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleBulkMarkRead}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.primaryDark,
                      }}
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Mark Read
                    </button>
                    <button
                      onClick={handleBulkMarkUnread}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.primaryDark,
                      }}
                    >
                      <EyeOff className="w-4 h-4 mr-1" />
                      Mark Unread
                    </button>
                    <button
                      onClick={handleBulkPin}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.primaryDark,
                      }}
                    >
                      <Pin className="w-4 h-4 mr-1" />
                      Pin
                    </button>
                    <button
                      onClick={handleBulkArchive}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.primaryDark,
                      }}
                    >
                      <Archive className="w-4 h-4 mr-1" />
                      Archive
                    </button>
                    <button
                      onClick={handleBulkDelete}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.danger + "20",
                        color: colors.danger,
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Notifications List */}
            <div className="space-y-6">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="rounded-xl p-4 animate-pulse"
                      style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="w-10 h-10 rounded-xl"
                          style={{ backgroundColor: colors.highlight }}
                        />
                        <div className="flex-1">
                          <div
                            className="h-4 w-1/3 rounded mb-2"
                            style={{ backgroundColor: colors.highlight }}
                          />
                          <div
                            className="h-3 w-2/3 rounded"
                            style={{ backgroundColor: colors.highlight }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : paginatedNotifications.length === 0 ? (
                <div
                  className="rounded-xl p-12 text-center"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <Bell
                    className="w-12 h-12 mx-auto mb-4"
                    style={{ color: colors.textTertiary }}
                  />
                  <h3
                    className="text-lg font-medium mb-2"
                    style={{ color: colors.textPrimary }}
                  >
                    No notifications found
                  </h3>
                  <p className="text-sm" style={{ color: colors.textTertiary }}>
                    {searchQuery
                      ? "Try adjusting your search query"
                      : "You have no project invites at the moment"}
                  </p>
                </div>
              ) : (
                <>
                  {groupedNotifications.map((group) => (
                    <div key={group.date}>
                      <div className="mb-3 flex items-center">
                        <h3
                          className="text-sm font-medium"
                          style={{ color: colors.textTertiary }}
                        >
                          {group.date}
                        </h3>
                        <div
                          className="flex-1 ml-4 h-px"
                          style={{ backgroundColor: colors.divider }}
                        />
                      </div>

                      <div className="space-y-3">
                        {group.notifications.map((notification) => (
                          <motion.div
                            key={notification.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className={`rounded-xl transition-all duration-200 cursor-pointer ${
                              viewMode === "compact" ? "p-3" : "p-4"
                            }`}
                            style={{
                              backgroundColor: colors.surface,
                              border: `1px solid ${
                                notification.status.pinned
                                  ? colors.accentWarm + "40"
                                  : notification.status.read
                                    ? colors.border
                                    : colors.primary + "20"
                              }`,
                              boxShadow: notification.status.pinned
                                ? `0 4px 12px ${colors.accentWarm}20`
                                : "none",
                            }}
                            onClick={() =>
                              handleNotificationClick(notification)
                            }
                          >
                            <div className="flex items-start gap-4">
                              {bulkActionMode && (
                                <input
                                  type="checkbox"
                                  checked={selectedNotifications.includes(
                                    notification.id,
                                  )}
                                  onChange={(
                                    e: React.ChangeEvent<HTMLInputElement>,
                                  ) => {
                                    e.stopPropagation();
                                    if (e.target.checked) {
                                      setSelectedNotifications((prev) => [
                                        ...prev,
                                        notification.id,
                                      ]);
                                    } else {
                                      setSelectedNotifications((prev) =>
                                        prev.filter(
                                          (id) => id !== notification.id,
                                        ),
                                      );
                                    }
                                  }}
                                  className="mt-2 rounded"
                                  style={{ accentColor: colors.primary }}
                                />
                              )}

                              <NotificationIcon type={notification.type} />

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-1">
                                  <div>
                                    <h4
                                      className="text-sm font-semibold"
                                      style={{ color: colors.textPrimary }}
                                    >
                                      {notification.title}
                                    </h4>
                                    <p
                                      className={`text-sm mt-1 ${viewMode === "compact" ? "line-clamp-1" : ""}`}
                                      style={{ color: colors.textSecondary }}
                                    >
                                      {notification.message}
                                    </p>
                                  </div>

                                  <span
                                    className="text-xs whitespace-nowrap ml-4"
                                    style={{ color: colors.textTertiary }}
                                  >
                                    {formatDistanceToNow(
                                      new Date(notification.timestamps.created),
                                      { addSuffix: true },
                                    )}
                                  </span>
                                </div>

                                {viewMode === "list" && (
                                  <>
                                    <div className="mt-2 flex items-center">
                                      <FolderOpen
                                        className="w-3 h-3 mr-1"
                                        style={{ color: colors.textTertiary }}
                                      />
                                      <span
                                        className="text-xs"
                                        style={{ color: colors.textTertiary }}
                                      >
                                        {notification.projectName}
                                      </span>
                                    </div>
                                    <div className="mt-2 flex items-center">
                                      <UserPlus
                                        className="w-3 h-3 mr-1"
                                        style={{ color: colors.textTertiary }}
                                      />
                                      <span
                                        className="text-xs"
                                        style={{ color: colors.textTertiary }}
                                      >
                                        Invited by:{" "}
                                        {notification.invitedBy.name}
                                      </span>
                                    </div>
                                  </>
                                )}
                              </div>

                              {!bulkActionMode && (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMarkRead(
                                        notification.id,
                                        !notification.status.read,
                                      );
                                    }}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{
                                      color: notification.status.read
                                        ? colors.textTertiary
                                        : colors.primary,
                                    }}
                                    title={
                                      notification.status.read
                                        ? "Mark as unread"
                                        : "Mark as read"
                                    }
                                  >
                                    {notification.status.read ? (
                                      <EyeOff className="w-4 h-4" />
                                    ) : (
                                      <Eye className="w-4 h-4" />
                                    )}
                                  </button>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTogglePin(notification.id);
                                    }}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{
                                      color: notification.status.pinned
                                        ? colors.accentWarm
                                        : colors.textTertiary,
                                    }}
                                    title={
                                      notification.status.pinned
                                        ? "Unpin"
                                        : "Pin"
                                    }
                                  >
                                    <Pin className="w-4 h-4" />
                                  </button>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleArchive(notification.id);
                                    }}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{ color: colors.textTertiary }}
                                    title="Archive"
                                  >
                                    <Archive className="w-4 h-4" />
                                  </button>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDelete(notification.id);
                                    }}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{ color: colors.danger }}
                                    title="Delete"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </div>

                            {viewMode === "compact" && (
                              <div
                                className="mt-2 flex items-center gap-3 text-xs"
                                style={{ color: colors.textTertiary }}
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
                                <span>
                                  Invited by: {notification.invitedBy.name}
                                </span>
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Pagination Controls */}
                  {pagination.totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-between">
                      <div
                        className="text-sm"
                        style={{ color: colors.textTertiary }}
                      >
                        Showing{" "}
                        {(pagination.currentPage - 1) *
                          pagination.itemsPerPage +
                          1}{" "}
                        to{" "}
                        {Math.min(
                          pagination.currentPage * pagination.itemsPerPage,
                          pagination.totalItems,
                        )}{" "}
                        of {pagination.totalItems} notifications
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleFirstPage}
                          disabled={pagination.currentPage === 1}
                          className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          <ChevronsLeft className="w-4 h-4" />
                        </button>

                        <button
                          onClick={handlePrevPage}
                          disabled={pagination.currentPage === 1}
                          className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-1">
                          {Array.from(
                            { length: Math.min(5, pagination.totalPages) },
                            (_, i) => {
                              let pageNum: number;
                              if (pagination.totalPages <= 5) {
                                pageNum = i + 1;
                              } else if (pagination.currentPage <= 3) {
                                pageNum = i + 1;
                              } else if (
                                pagination.currentPage >=
                                pagination.totalPages - 2
                              ) {
                                pageNum = pagination.totalPages - 4 + i;
                              } else {
                                pageNum = pagination.currentPage - 2 + i;
                              }

                              return (
                                <button
                                  key={pageNum}
                                  onClick={() => handlePageChange(pageNum)}
                                  className="w-8 h-8 rounded-lg text-sm transition-all duration-200"
                                  style={{
                                    backgroundColor:
                                      pagination.currentPage === pageNum
                                        ? colors.primary
                                        : colors.highlight,
                                    color:
                                      pagination.currentPage === pageNum
                                        ? "white"
                                        : colors.textSecondary,
                                  }}
                                >
                                  {pageNum}
                                </button>
                              );
                            },
                          )}
                        </div>

                        <button
                          onClick={handleNextPage}
                          disabled={
                            pagination.currentPage === pagination.totalPages
                          }
                          className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>

                        <button
                          onClick={handleLastPage}
                          disabled={
                            pagination.currentPage === pagination.totalPages
                          }
                          className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          <ChevronsRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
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
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.3)" }}
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="rounded-xl p-6 max-w-md w-full mx-4"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                className="text-lg font-semibold mb-4"
                style={{ color: colors.textPrimary }}
              >
                Notification Settings
              </h2>

              <div className="space-y-4">
                {/* Group By Preference */}
                <div>
                  <h3
                    className="text-sm font-medium mb-2"
                    style={{ color: colors.textPrimary }}
                  >
                    Group Notifications By
                  </h3>
                  <select
                    value={groupBy}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      setGroupBy(e.target.value as GroupBy)
                    }
                    className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                    style={{
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <option value="date">Date</option>
                    <option value="none">No Grouping</option>
                  </select>
                </div>

                {/* Items Per Page */}
                <div>
                  <h3
                    className="text-sm font-medium mb-2"
                    style={{ color: colors.textPrimary }}
                  >
                    Items Per Page
                  </h3>
                  <select
                    value={pagination.itemsPerPage}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                      setPagination((prev) => ({
                        ...prev,
                        itemsPerPage: parseInt(e.target.value),
                        currentPage: 1,
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                    style={{
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <option value="10">10 per page</option>
                    <option value="20">20 per page</option>
                    <option value="50">50 per page</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 rounded-lg text-sm transition-all duration-200"
                  style={{
                    backgroundColor: "transparent",
                    color: colors.textSecondary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 rounded-lg text-sm transition-all duration-200"
                  style={{
                    background: colors.gradientPrimary,
                    color: "white",
                  }}
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project Requests Notifications Modal */}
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
