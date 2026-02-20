// @/pages/User/Dashboard/InvitationSection.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Eye,
  Users as UsersIcon,
  UserPlus,
  CheckCircle,
  XSquare,
  Send,
  Inbox,
  ChevronRight,
  FileText,
  Folder,
  MessageSquare,
  AtSign,
  Briefcase,
} from "lucide-react";
import { InvitationsSectionProps, JoinRequest, Invitation } from "@/pages/User/Dashboard/types";

// Your elegant cream/beige color palette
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
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
  gradientSuccess: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientWarning: "linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))",
  gradientDanger: "linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))",
};

// Type guards
const isInvitation = (item: JoinRequest | Invitation): item is Invitation => {
  return 'invitedBy' in item || 'role' in item;
};

const isJoinRequest = (item: JoinRequest | Invitation): item is JoinRequest => {
  return 'userId' in item || 'requestedRole' in item;
};

const InvitationsSection: React.FC<InvitationsSectionProps> = ({
  sentInvitations,
  receivedInvitations,
  onProjectClick,
  onAcceptInvitation,
  onRejectInvitation,
  onCancelRequest,
}) => {
  const [activeTab, setActiveTab] = useState<"sent" | "received">("received");


  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return {
          bg: `${colors.warning}12`,
          text: colors.warning,
          border: `${colors.warning}30`,
          label: "Pending",
        };
      case "accepted":
        return {
          bg: `${colors.success}12`,
          text: colors.success,
          border: `${colors.success}30`,
          label: "Accepted",
        };
      case "rejected":
      case "declined":
        return {
          bg: `${colors.danger}12`,
          text: colors.danger,
          border: `${colors.danger}30`,
          label: status === "rejected" ? "Rejected" : "Declined",
        };
      default:
        return {
          bg: `${colors.textTertiary}12`,
          text: colors.textTertiary,
          border: `${colors.textTertiary}30`,
          label: status,
        };
    }
  };

  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return "Recently";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Recently";
    }
  };

  const currentInvitations =
    activeTab === "sent" ? sentInvitations : receivedInvitations;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mt-8"
    >
      <div 
        className="relative rounded-xl overflow-hidden"
        style={{ 
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: `0 4px 12px ${colors.shadow}`
        }}
      >
        {/* Top Accent Bar */}
        <div 
          className="absolute top-0 left-0 right-0 h-1"
          style={{ 
            background: activeTab === "sent" ? colors.gradientPrimary : colors.gradientSuccess,
            opacity: 0.8
          }}
        />

        {/* Header with Tabs */}
        <div className="p-5 pb-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div 
                className="p-2 rounded-lg"
                style={{ 
                  background: activeTab === "sent" 
                    ? `${colors.primary}12` 
                    : `${colors.success}12`,
                  color: activeTab === "sent" ? colors.primary : colors.success
                }}
              >
                {activeTab === "sent" ? (
                  <Send className="w-4 h-4" />
                ) : (
                  <Inbox className="w-4 h-4" />
                )}
              </div>
              <div>
                <h3 
                  className="text-base font-bold"
                  style={{ color: colors.textPrimary }}
                >
                  {activeTab === "sent" ? "Join Requests" : "Project Invitations"}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                  {activeTab === "sent" 
                    ? "Requests you've sent to join projects"
                    : "Invitations you received to join projects"}
                </p>
              </div>
            </div>

            {/* Compact Tab Toggle */}
            <div 
              className="flex rounded-lg p-1"
              style={{ backgroundColor: colors.highlight }}
            >
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab("received")}
                className="relative px-3 py-1.5 rounded-md transition-all"
                style={{ 
                  backgroundColor: activeTab === "received" ? colors.surface : 'transparent',
                  boxShadow: activeTab === "received" ? `0 2px 4px ${colors.shadow}` : 'none',
                }}
              >
                <div className="flex items-center gap-1.5">
                  <Inbox className="w-3.5 h-3.5" style={{ 
                    color: activeTab === "received" ? colors.success : colors.textSecondary 
                  }} />
                  <span 
                    className="text-xs font-medium"
                    style={{ 
                      color: activeTab === "received" ? colors.textPrimary : colors.textSecondary 
                    }}
                  >
                    Invitations
                  </span>
                  <span 
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                    style={{ 
                      backgroundColor: activeTab === "received" 
                        ? `${colors.success}12` 
                        : `${colors.textTertiary}12`,
                      color: activeTab === "received" ? colors.success : colors.textSecondary
                    }}
                  >
                    {receivedInvitations.length}
                  </span>
                </div>
              </motion.button>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab("sent")}
                className="relative px-3 py-1.5 rounded-md transition-all"
                style={{ 
                  backgroundColor: activeTab === "sent" ? colors.surface : 'transparent',
                  boxShadow: activeTab === "sent" ? `0 2px 4px ${colors.shadow}` : 'none',
                }}
              >
                <div className="flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5" style={{ 
                    color: activeTab === "sent" ? colors.primary : colors.textSecondary 
                  }} />
                  <span 
                    className="text-xs font-medium"
                    style={{ 
                      color: activeTab === "sent" ? colors.textPrimary : colors.textSecondary 
                    }}
                  >
                    Requests
                  </span>
                  <span 
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                    style={{ 
                      backgroundColor: activeTab === "sent" 
                        ? `${colors.primary}12` 
                        : `${colors.textTertiary}12`,
                      color: activeTab === "sent" ? colors.primary : colors.textSecondary
                    }}
                  >
                    {sentInvitations.length}
                  </span>
                </div>
              </motion.button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <AnimatePresence mode="wait">
            {currentInvitations.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-12 px-4"
              >
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${colors.primary}08` }}
                >
                  {activeTab === "sent" ? (
                    <Send className="w-8 h-8" style={{ color: colors.textTertiary }} />
                  ) : (
                    <Inbox className="w-8 h-8" style={{ color: colors.textTertiary }} />
                  )}
                </div>
                <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                  {activeTab === "sent" 
                    ? "No join requests sent" 
                    : "No invitations received"}
                </p>
                <p className="text-xs mt-1 text-center" style={{ color: colors.textTertiary }}>
                  {activeTab === "sent"
                    ? "You haven't requested to join any projects yet"
                    : "No one has invited you to join their projects yet"}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
              >
                {currentInvitations.map((invitation, index) => {
                  const statusConfig = getStatusConfig(invitation.status);
                  
                  return (
                    <motion.div
                      key={invitation.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ 
                        y: -2,
                        boxShadow: `0 8px 16px ${colors.shadowStrong}`,
                      }}
                      className="group relative rounded-lg p-4 transition-all cursor-pointer"
                      style={{ 
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                      }}
                      onClick={() => onProjectClick(invitation)}
                    >
                      {/* Status Indicator Dot */}
                      <div 
                        className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: statusConfig.text }}
                      />

                      {/* Header - Different for Sent vs Received */}
                      <div className="flex items-start gap-3 mb-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform"
                          style={{ 
                            background: invitation.status === "accepted" 
                              ? colors.gradientSuccess
                              : invitation.status === "rejected" || invitation.status === "declined"
                              ? colors.gradientDanger
                              : colors.gradientWarning,
                          }}
                        >
                          {activeTab === "sent" ? (
                            <FileText className="w-5 h-5 text-white" />
                          ) : (
                            <Folder className="w-5 h-5 text-white" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h4 
                            className="text-sm font-bold mb-1 line-clamp-1 group-hover:text-[colors.primary] transition-colors"
                            style={{ color: colors.textPrimary }}
                          >
                            {invitation.projectTitle || invitation.projectName || "Untitled Project"}
                          </h4>
                          
                          {/* Team/Creator Info - Different for Sent vs Received */}
                          {activeTab === "sent" ? (
                            <div className="flex items-center gap-1.5">
                              <Briefcase className="w-3 h-3" style={{ color: colors.textTertiary }} />
                              <span className="text-xs truncate" style={{ color: colors.textSecondary }}>
                                {invitation.teamName || invitation.Teamname || "Project Team"}
                              </span>
                            </div>
                          ) : (
                            /* Received - Only show invitedBy if it's an Invitation */
                            isInvitation(invitation) && (
                              <div className="flex items-center gap-1.5">
                                <UserPlus className="w-3 h-3" style={{ color: colors.textTertiary }} />
                                <span className="text-xs truncate" style={{ color: colors.textSecondary }}>
                                  Invited by: {invitation.invitedBy || invitation.senderName || "Unknown"}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>

                      {/* Project Category & Member Count */}
                      <div className="flex items-center gap-2 mb-3">
                        <span 
                          className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                          style={{ 
                            backgroundColor: `${colors.primary}12`,
                            color: colors.primary,
                            border: `1px solid ${colors.border}`
                          }}
                        >
                          {invitation.projectCategory || invitation.category || "Project"}
                        </span>
                        <div className="flex items-center gap-1">
                          <UsersIcon className="w-3 h-3" style={{ color: colors.textTertiary }} />
                          <span className="text-[10px]" style={{ color: colors.textSecondary }}>
                            {invitation.memberCount || invitation.teamSize || 0} members
                          </span>
                        </div>
                      </div>

                      {/* Message/Role Section - Different for Sent vs Received */}
                      {activeTab === "sent" ? (
                        /* JOIN REQUEST - Message from user */
                        invitation.message && (
                          <div 
                            className="mt-2 pt-2"
                            style={{ borderTop: `1px solid ${colors.divider}` }}
                          >
                            <div className="flex items-start gap-1.5">
                              <MessageSquare className="w-3 h-3 mt-0.5" style={{ color: colors.textTertiary }} />
                              <p className="text-xs line-clamp-2" style={{ color: colors.textSecondary }}>
                                "{invitation.message}"
                              </p>
                            </div>
                          </div>
                        )
                      ) : (
                        /* INVITATION - Role and optional message (only for Invitation type) */
                        isInvitation(invitation) && (
                          <div 
                            className="mt-2 pt-2 space-y-2"
                            style={{ borderTop: `1px solid ${colors.divider}` }}
                          >
                            {invitation.role && (
                              <div className="flex items-center gap-1.5">
                                <AtSign className="w-3 h-3" style={{ color: colors.textTertiary }} />
                                <span className="text-xs" style={{ color: colors.textSecondary }}>
                                  Role: <span style={{ color: colors.textPrimary, fontWeight: 500 }}>{invitation.role}</span>
                                </span>
                              </div>
                            )}
                            {invitation.message && (
                              <div className="flex items-start gap-1.5">
                                <MessageSquare className="w-3 h-3 mt-0.5" style={{ color: colors.textTertiary }} />
                                <p className="text-xs line-clamp-2" style={{ color: colors.textSecondary }}>
                                  {invitation.message}
                                </p>
                              </div>
                            )}
                          </div>
                        )
                      )}

                      {/* Footer */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3 h-3" style={{ color: colors.textTertiary }} />
                          <span className="text-[10px]" style={{ color: colors.textSecondary }}>
                            {formatDate(invitation.sentAt || invitation.invitedAt || invitation.createdAt)}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {/* Status Badge */}
                          <span 
                            className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                            style={{ 
                              backgroundColor: statusConfig.bg,
                              color: statusConfig.text,
                              border: `1px solid ${statusConfig.border}`
                            }}
                          >
                            {statusConfig.label}
                          </span>
                          
                          {/* Action Buttons for Pending Received Invitations */}
                          {activeTab === "received" && 
                           invitation.status === "pending" && 
                           isInvitation(invitation) && (
                            <div className="flex items-center gap-1">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAcceptInvitation?.(invitation.id);
                                }}
                                className="p-1 rounded"
                                style={{ color: colors.success }}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRejectInvitation?.(invitation.id);
                                }}
                                className="p-1 rounded"
                                style={{ color: colors.danger }}
                              >
                                <XSquare className="w-4 h-4" />
                              </motion.button>
                            </div>
                          )}

                          {/* Cancel button for Pending Sent Requests */}
                          {activeTab === "sent" && 
                           invitation.status === "pending" && 
                           isJoinRequest(invitation) && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onCancelRequest?.(invitation.id);
                              }}
                              className="p-1 rounded"
                              style={{ color: colors.danger }}
                            >
                              <XSquare className="w-4 h-4" />
                            </motion.button>
                          )}
                          
                          {/* View Details Button */}
                          <div 
                            className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ color: colors.primary }}
                          >
                            <Eye className="w-3 h-3" />
                            <ChevronRight className="w-3 h-3" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick Stats Footer - Only when there are invitations */}
        {currentInvitations.length > 0 && (
          <div 
            className="px-5 py-3 flex items-center justify-between text-xs"
            style={{ 
              backgroundColor: `${colors.primary}04`,
              borderTop: `1px solid ${colors.divider}`
            }}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.warning }} />
                <span style={{ color: colors.textSecondary }}>
                  Pending: {currentInvitations.filter(i => i.status === "pending").length}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.success }} />
                <span style={{ color: colors.textSecondary }}>
                  Accepted: {currentInvitations.filter(i => i.status === "accepted").length}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.danger }} />
                <span style={{ color: colors.textSecondary }}>
                  {activeTab === "sent" ? "Rejected" : "Declined"}: {
                    currentInvitations.filter(i => 
                      i.status === "rejected" || i.status === "declined"
                    ).length
                  }
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default InvitationsSection;