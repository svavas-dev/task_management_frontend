// @/pages/User/NotificationsPage/projectRequestsNotificationsModal.tsx

import React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Users,
  Calendar,
  FolderOpen,
  UserPlus,
  CheckCircle2,
  XCircle,
  Briefcase,
  Clock,
  Mail,
  User,
  Loader2,
} from "lucide-react";
import { ProjectInviteNotification, ProjectDetails } from "@/pages/User/NotificationsPage/notificationsPage";

const colors = {
  primary: "#E25822",                     // Bright terracotta orange
  primaryDark: "#B83C0C",                 // Darker terracotta
  background: "#FAF9F6",                  // Clean warm ivory (parchment)
  surface: "#FFFFFF",                     // Crisp white modal surface
  textPrimary: "#4F3C2A",                 // Charcoal espresso dark text
  textSecondary: "#7C5E42",               // Weathered saddle secondary text
  textTertiary: "#9E7A5A",                // Light tan tertiary text
  success: "#5E9C76",                     // Sage success green
  danger: "#E15241",                      // Bright error red
  border: "rgba(226, 88, 34, 0.2)",       // Terracotta accent border
  divider: "rgba(226, 88, 34, 0.08)",
  gradientPrimary: "linear-gradient(135deg, #E25822 0%, #FF7F32 100%)", // Terracotta bright main gradient
  gradientSuccess: "linear-gradient(135deg, #5E9C76 0%, #7CB692 100%)", // Sage green gradient
  gradientDanger: "linear-gradient(135deg, #E15241 0%, #F07E71 100%)",
};

interface ProjectRequestsNotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notification: ProjectInviteNotification | null;
  projectDetails: ProjectDetails | null;
  loading: boolean;
  onRespond: (action: "ACCEPTED" | "REJECTED") => Promise<void>;
}

export const ProjectRequestsNotificationsModal: React.FC<ProjectRequestsNotificationsModalProps> = ({
  isOpen,
  onClose,
  notification,
  projectDetails,
  loading,
  onRespond,
}) => {
  const [responding, setResponding] = React.useState<"ACCEPTED" | "REJECTED" | null>(null);

  const handleRespond = async (action: "ACCEPTED" | "REJECTED") => {
    setResponding(action);
    await onRespond(action);
    setResponding(null);
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative rounded-2xl w-full max-w-2xl overflow-hidden border border-gray-300 shadow-2xl"
            style={{ backgroundColor: colors.surface }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="relative px-6 py-5"
              style={{
                background: colors.gradientPrimary,
              }}
            >
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1 rounded-lg transition-all duration-200 hover:bg-white/20"
              >
                <X className="w-5 h-5 text-white" />
              </button>
              {(() => {
                const isLeaderRequest = notification?.type?.startsWith("leader_request");
                const isSentRequest = notification?.type?.startsWith("join_request_sent");

                let headerTitle = "Project Invitation";
                let headerSubtitle = "You've been invited to join a project";
                if (isLeaderRequest) {
                  headerTitle = "Project Join Request";
                  headerSubtitle = "A user has requested to join your project";
                } else if (isSentRequest) {
                  headerTitle = "Join Request Status";
                  headerSubtitle = "Status of your request to join this project";
                }

                return (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                      <UserPlus className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-white">{headerTitle}</h2>
                      <p className="text-sm text-white/80 mt-1">
                        {headerSubtitle}
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Content */}
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.primary }} />
                </div>
              ) : (
                <>
                  {/* Project Info */}
                  <div className="mb-6">
                    <h3
                      className="text-lg font-semibold mb-2"
                      style={{ color: colors.textPrimary }}
                    >
                      {notification?.projectName || "Project"}
                    </h3>
                    <p className="text-sm" style={{ color: colors.textSecondary }}>
                      {projectDetails?.description ||
                        "Join this project to collaborate with team members and track progress."}
                    </p>
                  </div>

                  {/* Project Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div
                      className="rounded-xl p-3 border border-gray-300"
                      style={{ backgroundColor: colors.background }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Briefcase className="w-4 h-4" style={{ color: colors.primary }} />
                        <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                          Status
                        </span>
                      </div>
                      <p className="text-sm font-medium capitalize" style={{ color: colors.textPrimary }}>
                        {projectDetails?.status || "Active"}
                      </p>
                    </div>

                    <div
                      className="rounded-xl p-3 border border-gray-300"
                      style={{ backgroundColor: colors.background }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Users className="w-4 h-4" style={{ color: colors.primary }} />
                        <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                          Members
                        </span>
                      </div>
                      <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                        {projectDetails?.membersCount || 0} members
                      </p>
                    </div>

                    <div
                      className="rounded-xl p-3 border border-gray-300"
                      style={{ backgroundColor: colors.background }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <FolderOpen className="w-4 h-4" style={{ color: colors.primary }} />
                        <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                          Tasks
                        </span>
                      </div>
                      <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                        {projectDetails?.tasksCount || 0} tasks
                      </p>
                    </div>

                    <div
                      className="rounded-xl p-3 border border-gray-300"
                      style={{ backgroundColor: colors.background }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-4 h-4" style={{ color: colors.primary }} />
                        <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                          Created
                        </span>
                      </div>
                      <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                        {formatDate(projectDetails?.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Invited By / Requested By Section */}
                  {(() => {
                    const isLeaderRequest = notification?.type?.startsWith("leader_request");
                    const isSentRequest = notification?.type?.startsWith("join_request_sent");
                    const label = isLeaderRequest ? "Requested By" : isSentRequest ? "Project Owner" : "Invited By";
                    return (
                      <div
                        className="rounded-xl p-4 mb-6 border border-gray-300"
                        style={{
                          backgroundColor: colors.background,
                        }}
                      >
                        <h4 className="text-sm font-semibold mb-3" style={{ color: colors.textPrimary }}>
                          {label}
                        </h4>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: colors.primary + "20", color: colors.primary }}
                          >
                            {notification?.invitedBy?.avatar ? (
                              <img
                                src={notification.invitedBy.avatar}
                                alt={notification.invitedBy.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <User className="w-5 h-5" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                              {notification?.invitedBy?.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Mail className="w-3 h-3" style={{ color: colors.textTertiary }} />
                              <p className="text-xs" style={{ color: colors.textTertiary }}>
                                {notification?.invitedBy?.email || "No email available"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Invite Expiry Notice */}
                  {notification?.timestamps.expires && (
                    <div
                      className="rounded-xl p-3 mb-6 flex items-center gap-2"
                      style={{
                        backgroundColor: "#FEF3C7",
                        border: "1px solid #F59E0B",
                      }}
                    >
                      <Clock className="w-4 h-4" style={{ color: "#D97706" }} />
                      <p className="text-xs" style={{ color: "#92400E" }}>
                        This invitation expires on {formatDate(notification.timestamps.expires)}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {(() => {
                    const isLeaderRequest = notification?.type?.startsWith("leader_request");
                    const isSentRequest = notification?.type?.startsWith("join_request_sent");
                    const apiStatus = notification?.apiStatus?.toUpperCase() || "PENDING";
                    const isPending = apiStatus === "PENDING";

                    if (isSentRequest) {
                      return (
                        <div
                          className="rounded-xl p-3 text-center text-xs font-bold border border-gray-300"
                          style={{
                            backgroundColor: apiStatus === "ACCEPTED"
                              ? "rgba(94, 156, 118, 0.12)"
                              : apiStatus === "REJECTED" || apiStatus === "DECLINED"
                              ? "rgba(225, 82, 65, 0.12)"
                              : "rgba(204, 160, 85, 0.12)",
                            color: apiStatus === "ACCEPTED"
                              ? colors.success
                              : apiStatus === "REJECTED" || apiStatus === "DECLINED"
                              ? colors.danger
                              : "#CCA055",
                          }}
                        >
                          Request Status: {apiStatus}
                        </div>
                      );
                    }

                    if (!isPending) {
                      return (
                        <div
                          className="rounded-xl p-3 text-center text-xs font-bold border border-gray-300"
                          style={{
                            backgroundColor: apiStatus === "ACCEPTED"
                              ? "rgba(94, 156, 118, 0.12)"
                              : "rgba(225, 82, 65, 0.12)",
                            color: apiStatus === "ACCEPTED"
                              ? colors.success
                              : colors.danger,
                          }}
                        >
                          Invitation/Request Status: {apiStatus === "ACCEPTED" ? "ACCEPTED" : "DECLINED"}
                        </div>
                      );
                    }

                    return (
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleRespond("REJECTED")}
                          disabled={responding !== null}
                          className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed border-2"
                          style={{
                            backgroundColor: "transparent",
                            color: colors.danger,
                            borderColor: colors.danger,
                          }}
                        >
                          {responding === "REJECTED" ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          {isLeaderRequest ? "Decline Request" : "Decline Invitation"}
                        </button>

                        <button
                          onClick={() => handleRespond("ACCEPTED")}
                          disabled={responding !== null}
                          className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            background: colors.gradientSuccess,
                            color: "white",
                          }}
                        >
                          {responding === "ACCEPTED" ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                          {isLeaderRequest ? "Accept Request" : "Accept Invitation"}
                        </button>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};