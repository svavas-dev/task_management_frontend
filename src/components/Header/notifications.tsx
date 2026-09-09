// @/components/Header/notifications.tsx

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  UserPlus,
  FolderOpen,
  Clock,
  CheckCircle,
  XCircle,
  User,
  Pin,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { NotificationsProps, Notification } from "@/components/Header/types";
import { routes } from "@/config/routes";
import {
  getReceivedProjectInvites,
  getMyProjectRequests,
  getReceivedProjectRequests,
} from "@/services/pis.service";

// Extended notification type for project invites
interface ProjectInviteNotification extends Omit<Notification, "type" | "id"> {
  id: string | number;
  type:
    | Notification["type"]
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
  inviteId: string;
  projectId: string;
  projectName: string;
  invitedByName: string;
  status?: string; // PENDING, ACCEPTED, REJECTED
  response?: string;
  pinned?: boolean;
  createdAt?: string;
}

// Event type colors
const getEventTypeColors = (
  colors: NotificationsProps["colors"],
): Record<string, string> => ({
  project_invite_pending: colors.primary,
  project_invite_accepted: colors.success,
  project_invite_rejected: colors.danger,
  join_request_sent_pending: colors.warning || "#F59E0B",
  join_request_sent_accepted: colors.success,
  join_request_sent_rejected: colors.danger,
  leader_request_received_pending: colors.primary,
  leader_request_received_accepted: colors.success,
  leader_request_received_rejected: colors.danger,
  task: colors.primary,
  feedback: colors.info,
  progress: colors.success,
  meeting: colors.warning,
  document: colors.secondary,
  profile_warning: colors.warning || "#F59E0B",
});

// Local storage helpers for shared notification statuses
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

const Notifications: React.FC<NotificationsProps> = ({
  showNotifications,
  setShowNotifications,
  setShowEvents,
  colors,
  buttonRef,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  let userRole = "";
  try {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
    userRole = storedUser.role || "";
  } catch {}

  const isEventParticipant =
    location.pathname.startsWith("/events") ||
    location.pathname.startsWith("/participant-dashboard") ||
    location.pathname.startsWith("/candidate") ||
    location.pathname.startsWith("/mentor") ||
    userRole === "participant" ||
    Boolean(localStorage.getItem("current_event_id"));

  const [notifications, setNotifications] = useState<
    ProjectInviteNotification[]
  >([]);
  const [loading, setLoading] = useState(false);

  // Load project invites and requests from APIs
  const loadProjectInvites = async () => {
    if (isEventParticipant) {
      setNotifications([]);
      return;
    }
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
          const isResponded =
            invite.status === "ACCEPTED" || invite.status === "REJECTED";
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
            title: title,
            description: description,
            time: formatTimeAgo(invite.updatedAt || invite.createdAt),
            createdAt: invite.updatedAt || invite.createdAt,
            read: isRead,
            pinned: stored.pinned,
            type: notificationType as any,
            inviteId: invite.id,
            projectId: invite.projectId,
            projectName: invite.projectName,
            invitedByName: invite.invitedBy?.name || "Someone",
            status: invite.status,
            response: invite.status,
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
            title: title,
            description: description,
            time: formatTimeAgo(req.updatedAt || req.createdAt || new Date().toISOString()),
            createdAt: req.updatedAt || req.createdAt || new Date().toISOString(),
            read: isRead,
            pinned: stored.pinned,
            type: notificationType as any,
            inviteId: "",
            projectId: req.projectId,
            projectName: req.projectName || req.projectTitle || "Project",
            invitedByName: "",
            status: req.status,
            response: req.status,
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
            title: title,
            description: description,
            time: formatTimeAgo(req.updatedAt || req.createdAt || new Date().toISOString()),
            createdAt: req.updatedAt || req.createdAt || new Date().toISOString(),
            read: isRead,
            pinned: stored.pinned,
            type: notificationType as any,
            inviteId: "",
            projectId: req.projectId,
            projectName: projName,
            invitedByName: senderName,
            status: req.status,
            response: req.status,
          };
        },
      );

      // Combine all notifications
      const combinedNotifications = [
        ...inviteNotifications,
        ...myRequestsNotifications,
        ...receivedRequestsNotifications,
      ];

      // Sort by most recent first
      combinedNotifications.sort((a, b) => {
        const timeA = new Date(a.createdAt || "").getTime();
        const timeB = new Date(b.createdAt || "").getTime();
        return timeB - timeA;
      });

      // Keep only the top latest pinned notification as pinned (if there are multiple)
      let foundPinned = false;
      const processedNotifications = combinedNotifications.map((n) => {
        if (n.pinned && !foundPinned) {
          foundPinned = true;
          return { ...n, pinned: true };
        }
        return { ...n, pinned: false };
      });

      // Sort again putting the single pinned one (if any) at the very top
      processedNotifications.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;

        const timeA = new Date(a.createdAt || "").getTime();
        const timeB = new Date(b.createdAt || "").getTime();
        return timeB - timeA;
      });

      setNotifications(processedNotifications);
    } catch (error) {
      console.error("Failed to load project notifications:", error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  // Format time ago
  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };

  // Load notifications when component mounts and periodically
  useEffect(() => {
    if (isEventParticipant) {
      setNotifications([]);
      return;
    }
    loadProjectInvites();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadProjectInvites();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Refresh notifications every 45 seconds only when active
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadProjectInvites();
      }
    }, 45000);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isEventParticipant]);

  const showProfileWarning = !isEventParticipant && localStorage.getItem("profileCompleteStatus") === "incomplete";

  // Count pending received invites and leader requests as unread
  const unreadCount = isEventParticipant
    ? 0
    : notifications.filter(
        (n) =>
          (n.type === "project_invite_pending" ||
            n.type === "leader_request_received_pending") &&
          !n.read,
      ).length + (showProfileWarning ? 1 : 0);

  const eventTypeColors = getEventTypeColors(colors);

  const displayNotifications: ProjectInviteNotification[] = isEventParticipant ? [] : [...notifications];
  if (showProfileWarning) {
    displayNotifications.unshift({
      id: "profile_completion_warning",
      title: "Complete Your Profile",
      description: "Please complete your profile details to access all platform features.",
      time: "Pinned",
      read: false,
      type: "profile_warning" as any,
      inviteId: "",
      projectId: "",
      projectName: "System",
      invitedByName: "System",
    });
  }

  // Handle view all notifications click
  const handleViewAllClick = () => {
    setShowNotifications(false);
    navigate(routes.notifications);
  };

  // Handle individual notification click
  const handleNotificationClick = (
    notification: ProjectInviteNotification,
  ) => {
    setShowNotifications(false);
    if (notification.id === "profile_completion_warning") {
      navigate(routes.profile);
    } else {
      navigate(routes.notifications);
    }
  };

  // Handle button click
  const handleButtonClick = () => {
    setShowNotifications(!showNotifications);
    setShowEvents(false);
    // Refresh notifications when opening the dropdown
    if (!showNotifications) {
      loadProjectInvites();
    }
  };

  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "project_invite_pending":
      case "join_request_sent_pending":
      case "leader_request_received_pending":
        return <UserPlus className="w-4 h-4" />;
      case "project_invite_accepted":
      case "join_request_sent_accepted":
      case "leader_request_received_accepted":
        return <CheckCircle className="w-4 h-4" />;
      case "project_invite_rejected":
      case "join_request_sent_rejected":
      case "leader_request_received_rejected":
        return <XCircle className="w-4 h-4" />;
      case "profile_warning":
        return <User className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <div className="relative">
      <motion.button
        ref={buttonRef}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleButtonClick}
        className="group flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 relative"
        style={{
          backgroundColor: showNotifications
            ? `${colors.primary}10`
            : "transparent",
        }}
      >
        <div
          className="p-2 rounded-lg transition-colors"
          style={{
            color: showNotifications ? colors.primaryDark : colors.primary,
            backgroundColor: showNotifications
              ? colors.highlight
              : "transparent",
          }}
        >
          <Bell className="w-4.5 h-4.5" />
        </div>
        {/* Notification badge with count - only for pending invites */}
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1"
            style={{
              backgroundColor: colors.danger,
              boxShadow: `0 0 0 2px ${colors.background}`,
              fontSize: "10px",
              fontWeight: "bold",
              color: "white",
            }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </motion.div>
        )}
      </motion.button>

      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-96 rounded-xl z-50 overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 20px 40px ${colors.shadowStrong}`,
            }}
          >
            {/* Notifications Header */}
            <div
              className="px-4 py-3.5 border-b"
              style={{ borderColor: colors.divider }}
            >
              <div className="flex items-center justify-between">
                <h3
                  className="text-lg font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <div
                    className="px-2.5 py-1 text-xs font-semibold rounded-full"
                    style={{
                      background: colors.gradientSuccess,
                      color: "white",
                    }}
                  >
                    {unreadCount} new
                  </div>
                )}
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {loading ? (
                // Loading skeletons
                [1, 2, 3].map((i) => (
                  <div key={i} className="px-4 py-3.5 animate-pulse">
                    <div className="flex items-start gap-3">
                      <div
                        className="w-8 h-8 rounded-lg"
                        style={{ backgroundColor: colors.divider }}
                      />
                      <div className="flex-1">
                        <div
                          className="h-4 w-3/4 rounded mb-2"
                          style={{ backgroundColor: colors.divider }}
                        />
                        <div
                          className="h-3 w-1/2 rounded mb-2"
                          style={{ backgroundColor: colors.divider }}
                        />
                        <div
                          className="h-3 w-1/4 rounded"
                          style={{ backgroundColor: colors.divider }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              ) : displayNotifications.length === 0 ? (
                // Empty state
                <div className="px-4 py-8 text-center">
                  <Bell
                    className="w-12 h-12 mx-auto mb-3 opacity-50"
                    style={{ color: colors.textTertiary }}
                  />
                  <p className="text-sm" style={{ color: colors.textTertiary }}>
                    {isEventParticipant ? "No notifications for this event workspace" : "No notifications"}
                  </p>
                </div>
              ) : (
                // Show only top 3 most recent notifications (including responded ones)
                displayNotifications.slice(0, 3).map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`px-4 py-3.5 transition-all duration-200 border-l-3 hover:bg-opacity-30 cursor-pointer ${
                      notification.read && !notification.pinned ? "opacity-80" : ""
                    }`}
                    style={{
                      borderLeftColor: notification.pinned
                        ? colors.primary
                        : (notification.read ? "transparent" : eventTypeColors[notification.type]),
                      backgroundColor: notification.pinned
                        ? `${colors.primary}08`
                        : (!notification.read ? `${colors.primary}05` : "transparent"),
                    }}
                  >
                    <div className="flex items-start gap-3">
                      {/* Icon */}
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: `${eventTypeColors[notification.type]}15`,
                          color: eventTypeColors[notification.type],
                        }}
                      >
                        {getNotificationIcon(notification.type)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4
                            className="text-sm font-semibold truncate pr-2 flex items-center gap-1.5"
                            style={{ color: colors.textPrimary }}
                          >
                            {notification.title}
                            {notification.pinned && (
                              <Pin className="w-3 h-3 text-[#993300]" />
                            )}
                          </h4>
                          {!notification.read && !notification.pinned && (
                            <div
                              className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
                              style={{ backgroundColor: colors.success }}
                            />
                          )}
                        </div>
                        <p
                          className="text-xs mb-2 line-clamp-2"
                          style={{ color: colors.textSecondary }}
                        >
                          {notification.description}
                        </p>
                        <div className="flex items-center gap-3">
                          <p
                            className="text-xs font-medium flex items-center gap-1"
                            style={{ color: colors.textTertiary }}
                          >
                            <Clock className="w-3 h-3" />
                            {notification.time}
                          </p>
                          <div className="flex items-center gap-1">
                            <FolderOpen
                              className="w-3 h-3"
                              style={{ color: colors.textTertiary }}
                            />
                            <p
                              className="text-xs truncate max-w-[150px]"
                              style={{ color: colors.textTertiary }}
                            >
                              {notification.projectName}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Notifications Footer */}
            {!isEventParticipant && (
              <div
                className="px-4 py-3 border-t"
                style={{ borderColor: colors.divider }}
              >
                <button
                  className="text-sm font-medium transition-colors hover:opacity-80"
                  style={{ color: colors.success }}
                  onClick={handleViewAllClick}
                >
                  View all notifications
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Notifications;
