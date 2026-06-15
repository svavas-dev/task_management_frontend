// src/pages/FunctionalMentor/Dashboard/Notifications/mentorNotifications.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Clock,
  Filter,
  CheckCheck,
  User,
  UserPlus,
  Loader2,
  Check,
  X,
  Inbox,
  AlertTriangle,
  Pin,
  FileText
} from 'lucide-react';
import { 
  getReceivedProjectInvites, 
  respondToProjectInvite,
  getMyProjects,
  getProjectCharterVersions,
  getUserRoleInProject
} from '@/services/pis.service';
import { getMyProfile } from '@/services/auth.service';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-hot-toast';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

interface MentorNotification {
  id: string;
  type: "profile_warning" | "project_invite" | "charter_approval_pending";
  title: string;
  message: string;
  projectName?: string;
  projectId?: string;
  versionId?: string;
  invitedBy?: string;
  inviteId?: string;
  role?: string;
  isPinned?: boolean;
  createdAt: string;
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

const MentorNotifications: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  
  const [notifications, setNotifications] = useState<MentorNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProfileComplete, setIsProfileComplete] = useState<boolean>(true);
  const [showProfileBanner, setShowProfileBanner] = useState<boolean>(true);
  const [respondingInviteId, setRespondingInviteId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<"all" | "unread" | "pinned">("all");
  
  // Resolve base profile link dynamically based on role
  const userRole = auth.user?.role?.toLowerCase().trim() || "";
  let baseDashboard = "/mentor-dashboard";
  if (userRole === "industry mentor") {
    baseDashboard = "/industry-mentor-dashboard";
  } else if (userRole === "technical mentor") {
    baseDashboard = "/technical-mentor-dashboard";
  } else if (userRole === "advisor") {
    baseDashboard = "/advisor-dashboard";
  }
  const profileUrl = `${baseDashboard}/profile`;

  const fetchNotificationsData = useCallback(async () => {
    try {
      setLoading(true);
      
      const [profileRes, invitesRes, projectsRes] = await Promise.all([
        getMyProfile().catch(() => null),
        getReceivedProjectInvites().catch(() => ({ data: { invites: [] } })),
        getMyProjects().catch(() => ({ data: { data: [] } }))
      ]);

      // 1. Validate Profile completeness
      const isComplete = !!(
        profileRes &&
        profileRes.Firstname &&
        profileRes.lastname &&
        profileRes.username &&
        profileRes.country &&
        profileRes.institute &&
        profileRes.course
      );
      setIsProfileComplete(isComplete);
      localStorage.setItem("profileCompleteStatus", isComplete ? "complete" : "incomplete");

      const invitesListRaw = invitesRes.data?.invites || invitesRes.data?.data || invitesRes.data || [];
      const invitesList = Array.isArray(invitesListRaw) ? invitesListRaw : [];
      
      // 2. Transform into notifications array
      const items: MentorNotification[] = [];

      // Profile incompleteness warning (Pinned)
      if (!isComplete) {
        items.push({
          id: "profile_completion_alert",
          type: "profile_warning",
          title: "Complete Your Profile",
          message: "Please complete your profile details (first/last name, username, organization, position, country) to enable full platform access.",
          isPinned: true,
          createdAt: new Date().toISOString(),
        });
      }

      // Project invites notifications
      invitesList.forEach((invite: any) => {
        if (invite && invite.projectId && invite.projectName) {
          items.push({
            id: invite.id || invite._id,
            type: "project_invite",
            title: "Project Invitation",
            message: `${invite.invitedBy?.name || "Someone"} has invited you to join project "${invite.projectName}"`,
            projectName: invite.projectName,
            invitedBy: invite.invitedBy?.name || invite.invitedBy?.email || "Team Leader",
            inviteId: invite.id || invite._id,
            role: invite.role || "Mentor",
            isPinned: false,
            createdAt: invite.createdAt || new Date().toISOString(),
          });
        }
      });

      // 3. Resolve project charter approvals pending (submitted status)
      const rawProjects = projectsRes?.data?.data || projectsRes?.data || [];
      const projectsList = Array.isArray(rawProjects) ? rawProjects : [];

      // Fetch user role for each project
      const projectsWithRoles = await Promise.all(
        projectsList.map(async (project: any) => {
          try {
            const pid = project.id || project._id;
            const roleRes = await getUserRoleInProject(pid).catch(() => null);
            return { ...project, userRole: roleRes?.role || "" };
          } catch {
            return { ...project, userRole: "" };
          }
        })
      );

      // Filter only mentor/advisor projects
      const mentorProjects = projectsWithRoles.filter(p => {
        const roleStr = p.userRole?.toLowerCase() || "";
        return roleStr.includes("mentor") || roleStr.includes("advisor");
      });

      // Fetch charter versions for mentor projects
      const charterVersionsResults = await Promise.all(
        mentorProjects.map(async (p: any) => {
          try {
            const pid = p.id || p._id;
            const res = await getProjectCharterVersions(pid).catch(() => ({ data: { versions: [] } }));
            return { projectId: pid, versions: res.data?.versions || [] };
          } catch {
            return { projectId: p.id || p._id, versions: [] };
          }
        })
      );

      // Map pending versions to approval notifications
      charterVersionsResults.forEach((c: any) => {
        const project = mentorProjects.find(p => (p.id || p._id) === c.projectId);
        const submittedVersion = c.versions.find((v: any) => v.validationStatus === "SUBMITTED");
        if (submittedVersion && project) {
          items.push({
            id: `charter_review_${c.projectId}_${submittedVersion.id}`,
            type: "charter_approval_pending",
            title: "Charter Review Required",
            message: `A new version of the project charter (v${submittedVersion.versionNumber}) for "${project.projectTitle || project.projectName}" requires your review and approval.`,
            projectName: project.projectTitle || project.projectName,
            projectId: c.projectId,
            versionId: submittedVersion.id,
            isPinned: true,
            createdAt: submittedVersion.updatedAt || submittedVersion.createdAt || new Date().toISOString(),
          });
        }
      });

      setNotifications(items);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotificationsData();
  }, [fetchNotificationsData]);

  const handleRespond = async (inviteId: string, action: "ACCEPTED" | "REJECTED") => {
    try {
      setRespondingInviteId(inviteId);
      await respondToProjectInvite({ inviteId, action });
      toast.success(action === "ACCEPTED" ? "Invitation accepted successfully!" : "Invitation declined.");
      setNotifications(prev => prev.filter(item => item.inviteId !== inviteId));
    } catch (error) {
      console.error(`Failed to respond to invite:`, error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setRespondingInviteId(null);
    }
  };

  const handleMarkAsRead = (id: string) => {
    updateStoredNotificationStatus(id, { read: true });
    toast.success("Notification marked as read");
    fetchNotificationsData();
  };

  const handleMarkAllRead = () => {
    notifications.forEach(n => {
      updateStoredNotificationStatus(n.id, { read: true });
    });
    toast.success("All notifications marked as read");
    fetchNotificationsData();
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      const stored = getStoredNotificationStatus(n.id) || { read: false, pinned: false };
      if (filterType === "unread" && stored.read) return false;
      if (filterType === "pinned" && !n.isPinned && !stored.pinned) return false;
      return true;
    });
  }, [notifications, filterType]);

  const formatTimeAgo = (dateStr: string) => {
    try {
      const diffMs = Date.now() - new Date(dateStr).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      return `${diffDays}d ago`;
    } catch (e) {
      return "Recently";
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 text-left">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: colors.espresso }}>Activity Feed</h1>
          <p style={{ color: colors.weatheredSaddle }}>Stay updated with project invites and account alerts</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="appearance-none p-3 pr-8 rounded-xl border text-xs font-bold transition-all bg-white cursor-pointer focus:outline-none"
              style={{ color: colors.espresso, borderColor: `${colors.weatheredSaddle}20` }}
            >
              <option value="all">All Alerts</option>
              <option value="unread">Unread</option>
              <option value="pinned">Pinned</option>
            </select>
            <Filter className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: colors.weatheredSaddle }} />
          </div>
          <button 
            onClick={handleMarkAllRead}
            className="p-3 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all hover:bg-white active:scale-95" 
            style={{ color: colors.espresso, borderColor: `${colors.weatheredSaddle}20` }}
          >
            <CheckCheck className="w-4 h-4" /> Mark as Read
          </button>
        </div>
      </div>

      <div className="max-w-4xl space-y-6">
        {/* Profile Completion Linear Gradient Banner */}
        {showProfileBanner && !isProfileComplete && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest(".dismiss-btn")) {
                return;
              }
              navigate(profileUrl);
            }}
            className="p-5 rounded-3xl flex items-center justify-between shadow-md relative overflow-hidden cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #2C1810, #8B5A2B)",
              color: "white",
            }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-white/10 flex-shrink-0">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-base">Complete Your Profile</h4>
                <p className="text-xs text-white/90 mt-1">
                  Please complete your profile to enable full access to all mentor features.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(profileUrl)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-white/90 transition-colors shadow-sm"
                style={{ color: colors.espresso }}
              >
                Go to Profile
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowProfileBanner(false);
                }}
                className="p-2 rounded-xl hover:bg-white/10 transition-colors dismiss-btn"
                title="Dismiss"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Loading Spinner */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.desertSaddle }} />
          </div>
        ) : filteredNotifications.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-24 rounded-3xl border border-dashed"
            style={{ backgroundColor: colors.beige, borderColor: `${colors.weatheredSaddle}30` }}
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center bg-white shadow-sm">
              <Inbox className="w-6 h-6" style={{ color: colors.weatheredSaddle }} />
            </div>
            <h3 className="text-lg font-bold mb-1" style={{ color: colors.espresso }}>All caught up!</h3>
            <p className="text-xs max-w-xs mx-auto" style={{ color: colors.weatheredSaddle }}>
              You have no new notifications or alerts at this moment.
            </p>
          </motion.div>
        ) : (
          /* Notifications List */
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {filteredNotifications.map((notif) => {
                const stored = getStoredNotificationStatus(notif.id) || { read: false, pinned: false };
                const isRead = stored.read;
                
                return (
                  <motion.div 
                    key={notif.id}
                    initial={{ opacity: 0, x: -20 }} 
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="p-6 rounded-3xl border shadow-sm transition-all hover:shadow-md relative group"
                    style={{ 
                      backgroundColor: isRead ? 'rgba(250, 243, 229, 0.4)' : 'white', 
                      borderColor: `${colors.weatheredSaddle}10`,
                      opacity: isRead ? 0.75 : 1
                    }}
                  >
                    {/* Pin indicator */}
                    {(notif.isPinned || stored.pinned) && (
                      <div className="absolute top-4 right-4" title="Pinned notification">
                        <Pin className="w-3.5 h-3.5 rotate-45" style={{ color: colors.desertSaddle }} />
                      </div>
                    )}

                    <div className="flex gap-5">
                      {/* Icon Container */}
                      <div className="w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center bg-[#FDF6E9]">
                        {notif.type === "profile_warning" ? (
                          <AlertTriangle className="w-6 h-6" style={{ color: colors.desertSaddle }} />
                        ) : notif.type === "charter_approval_pending" ? (
                          <FileText className="w-6 h-6" style={{ color: colors.desertSaddle }} />
                        ) : (
                          <UserPlus className="w-6 h-6" style={{ color: colors.weatheredSaddle }} />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-lg" style={{ color: colors.espresso }}>{notif.title}</h4>
                            {!isRead && (
                              <span className="w-2 h-2 rounded-full bg-orange-600" />
                            )}
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1" style={{ color: colors.weatheredSaddle }}>
                            <Clock className="w-3.5 h-3.5" /> {formatTimeAgo(notif.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed mb-4" style={{ color: colors.weatheredSaddle }}>{notif.message}</p>

                        {/* Custom actions depending on type */}
                        {notif.type === "profile_warning" && (
                          <button
                            onClick={() => navigate(profileUrl)}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-sm hover:shadow"
                            style={{ backgroundColor: colors.espresso }}
                          >
                            Go to Profile
                          </button>
                        )}

                        {notif.type === "charter_approval_pending" && notif.projectId && (
                          <button
                            onClick={() => navigate(`/projects/${notif.projectId}?tab=charter`)}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-sm hover:shadow"
                            style={{ backgroundColor: colors.desertSaddle }}
                          >
                            Review Document
                          </button>
                        )}

                        {notif.type === "project_invite" && notif.inviteId && (
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleRespond(notif.inviteId!, "ACCEPTED")}
                              disabled={respondingInviteId !== null}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-sm hover:shadow"
                              style={{ backgroundColor: colors.desertSaddle }}
                            >
                              {respondingInviteId === notif.inviteId ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <>
                                  <Check className="w-3.5 h-3.5" /> Accept
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => handleRespond(notif.inviteId!, "REJECTED")}
                              disabled={respondingInviteId !== null}
                              className="px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all bg-transparent hover:bg-gray-50"
                              style={{ color: colors.espresso, borderColor: `${colors.weatheredSaddle}40` }}
                            >
                              <X className="w-3.5 h-3.5" /> Decline
                            </button>
                          </div>
                        )}

                        {/* Read/Unread Quick Toggle */}
                        {!isRead && notif.type !== "project_invite" && (
                          <button 
                            onClick={() => handleMarkAsRead(notif.id)}
                            className="mt-2 text-[10px] font-bold uppercase tracking-wider hover:underline flex items-center gap-1"
                            style={{ color: colors.weatheredSaddle }}
                          >
                            Mark as Read
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MentorNotifications;
