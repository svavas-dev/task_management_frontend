import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { UserPlus, Send, RefreshCw, RotateCw, XCircle } from "lucide-react";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import {
  JoinRequest,
  Invitation,
  JoinRequestStatus,
  InvitationStatus,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import { getInitials } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";

interface JoinRequestsSectionProps {
  loadingRequests: boolean;
  joinRequests: JoinRequest[];
  invitations: Invitation[];
  requestsError: string | null;
  activeRequestTab: "requests" | "invitations";
  setActiveRequestTab: (tab: "requests" | "invitations") => void;
  handleViewRequest: (request: JoinRequest) => void;
  handleRefreshRequests: () => Promise<void>;
  setShowInviteModal: (show: boolean) => void;
  handleResendInvite?: (invitation: Invitation) => Promise<void>;
  handleRevokeInvite?: (invitation: Invitation) => Promise<void>;
}

const getRequestStatusColor = (status: JoinRequestStatus): string => {
  switch (status) {
    case "pending":
      return "bg-amber-100 text-amber-800 border border-amber-200";
    case "accepted":
      return "bg-green-100 text-green-800 border border-green-200";
    case "rejected":
      return "bg-red-100 text-red-800 border border-red-200";
    default:
      return "bg-gray-100 text-gray-800 border border-gray-200";
  }
};

const getInvitationStatusColor = (status: InvitationStatus): string => {
  switch (status) {
    case "pending":
      return "bg-amber-100 text-amber-800 border border-amber-200";
    case "accepted":
      return "bg-green-100 text-green-800 border border-green-200";
    case "declined":
      return "bg-red-100 text-red-800 border border-red-200";
    case "expired":
      return "bg-gray-100 text-gray-800 border border-gray-200";
    default:
      return "bg-gray-100 text-gray-800 border border-gray-200";
  }
};

export const JoinRequestsSection: React.FC<JoinRequestsSectionProps> = ({
  loadingRequests,
  joinRequests,
  invitations,
  requestsError,
  activeRequestTab,
  setActiveRequestTab,
  handleViewRequest,
  handleRefreshRequests,
  setShowInviteModal,
  handleResendInvite,
  handleRevokeInvite,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const onResend = async (e: React.MouseEvent, inv: Invitation) => {
    e.stopPropagation();
    if (!handleResendInvite || resendingId || revokingId) return;
    setResendingId(inv.id);
    try {
      await handleResendInvite(inv);
    } catch {
      // Handled in toast
    } finally {
      setResendingId(null);
    }
  };

  const onRevoke = async (e: React.MouseEvent, inv: Invitation) => {
    e.stopPropagation();
    if (!handleRevokeInvite || resendingId || revokingId) return;
    setRevokingId(inv.id);
    try {
      await handleRevokeInvite(inv);
    } catch {
      // Handled in toast
    } finally {
      setRevokingId(null);
    }
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await handleRefreshRequests();
    setTimeout(() => setIsRefreshing(false), 1000);
  }, [handleRefreshRequests]);

  const renderRequests = () => {
    if (loadingRequests && joinRequests.length === 0) {
      return (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-3 rounded-lg flex items-start gap-2 animate-pulse"
              style={{
                backgroundColor: colors.background,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div className="w-8 h-8 rounded-lg bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-2 bg-gray-200 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (requestsError) {
      return (
        <div className="text-center py-6">
          <p className="text-xs" style={{ color: colors.danger }}>
            {requestsError}
          </p>
          <button
            onClick={handleRefresh}
            className="mt-2 text-xs underline"
            style={{ color: "#2D6A4F" }}
          >
            Try again
          </button>
        </div>
      );
    }

    if (joinRequests.length === 0) {
      return (
        <div className="text-center py-8">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3"
            style={{ backgroundColor: "rgba(45, 106, 79, 0.08)" }}
          >
            <UserPlus size={20} style={{ color: "#2D6A4F" }} />
          </div>
          <p
            className="text-sm font-medium"
            style={{ color: colors.textPrimary }}
          >
            No Join Requests
          </p>
          <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
            You don't have any pending requests
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {joinRequests.slice(0, 3).map((request) => (
          <motion.button
            key={request.id}
            onClick={() => handleViewRequest(request)}
            whileHover={{ x: 2 }}
            className="w-full p-3 rounded-lg text-left transition-all"
            style={{
              backgroundColor: colors.background,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="flex items-start gap-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
                style={{ backgroundColor: request.avatarColor || "#8B7E74" }}
              >
                {getInitials(request.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <p
                      className="text-xs font-medium truncate"
                      style={{ color: colors.textPrimary }}
                    >
                      {request.name}
                    </p>
                    <p
                      className="text-xs truncate"
                      style={{ color: colors.textTertiary }}
                    >
                      {request.role}
                    </p>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 text-[10px] rounded ${getRequestStatusColor(request.status)}`}
                  >
                    {request.status}
                  </span>
                </div>
                <p
                  className="text-[10px] mt-1"
                  style={{ color: colors.textTertiary }}
                >
                  {new Date(request.requestedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </motion.button>
        ))}
        {joinRequests.length > 3 && (
          <button
            className="w-full text-xs py-2 text-center rounded animate-pulse"
            style={{ color: "#2D6A4F", backgroundColor: "rgba(45, 106, 79, 0.08)" }}
          >
            View all {joinRequests.length} requests
          </button>
        )}
      </div>
    );
  };

  const renderInvitations = () => {
    if (invitations.length === 0) {
      return (
        <div className="text-center py-8">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3"
            style={{ backgroundColor: "rgba(45, 106, 79, 0.08)" }}
          >
            <Send size={20} style={{ color: "#2D6A4F" }} />
          </div>
          <p
            className="text-sm font-medium"
            style={{ color: colors.textPrimary }}
          >
            No Pending Invitations
          </p>
          <p
            className="text-xs mt-1 mb-3"
            style={{ color: colors.textTertiary }}
          >
            Invite members to join your project
          </p>
          <button
            onClick={() => setShowInviteModal(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-90 shadow-sm"
            style={{ background: "linear-gradient(135deg, #2D6A4F 0%, #1B4332 100%)", color: "white" }}
          >
            Send Invitation
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {invitations.map((invitation) => (
          <div
            key={invitation.id}
            className="p-3 rounded-lg transition-all"
            style={{
              backgroundColor: colors.background,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div className="flex items-start gap-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
                style={{ backgroundColor: invitation.avatarColor || "#8B7E74" }}
              >
                {getInitials(invitation.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <p
                      className="text-xs font-medium truncate"
                      style={{ color: colors.textPrimary }}
                    >
                      {invitation.name}
                    </p>
                    <p
                      className="text-xs truncate"
                      style={{ color: colors.textTertiary }}
                    >
                      {invitation.role}
                    </p>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 text-[10px] rounded ${getInvitationStatusColor(invitation.status)}`}
                  >
                    {invitation.status}
                  </span>
                </div>
                <p
                  className="text-[10px] mt-1"
                  style={{ color: colors.textTertiary }}
                >
                  Sent: {new Date(invitation.invitedAt).toLocaleDateString()}
                </p>

                {invitation.status === "pending" && (
                  <div
                    className="mt-2.5 pt-2 flex items-center justify-end gap-2 border-t"
                    style={{ borderColor: colors.divider }}
                  >
                    <button
                      onClick={(e) => onResend(e, invitation)}
                      disabled={resendingId === invitation.id || revokingId === invitation.id}
                      className="px-2 py-1 rounded text-[10px] font-medium flex items-center gap-1 transition-all hover:bg-emerald-50 active:scale-95 disabled:opacity-50"
                      style={{
                        color: "#2D6A4F",
                        border: "1px solid rgba(45, 106, 79, 0.25)",
                        backgroundColor: "rgba(45, 106, 79, 0.04)",
                      }}
                      title="Resend invitation email"
                    >
                      <RotateCw
                        size={10}
                        className={resendingId === invitation.id ? "animate-spin" : ""}
                      />
                      <span>{resendingId === invitation.id ? "Resending..." : "Resend"}</span>
                    </button>

                    <button
                      onClick={(e) => onRevoke(e, invitation)}
                      disabled={resendingId === invitation.id || revokingId === invitation.id}
                      className="px-2 py-1 rounded text-[10px] font-medium flex items-center gap-1 transition-all hover:bg-red-50 active:scale-95 disabled:opacity-50 text-red-600"
                      style={{
                        border: "1px solid rgba(239, 68, 68, 0.25)",
                        backgroundColor: "rgba(239, 68, 68, 0.04)",
                      }}
                      title="Revoke invitation"
                    >
                      <XCircle
                        size={10}
                        className={revokingId === invitation.id ? "animate-spin" : ""}
                      />
                      <span>{revokingId === invitation.id ? "Revoking..." : "Revoke"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className="rounded-xl p-5"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3
          className="text-sm font-semibold"
          style={{ color: colors.textPrimary }}
        >
          Requests & Invites
        </h3>
        <div className="flex items-center gap-2">
          {/* Invite Button with #993300 theme */}
          <button
            onClick={() => setShowInviteModal(true)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all hover:opacity-90 shadow-sm"
            style={{ background: "linear-gradient(135deg, #2D6A4F 0%, #1B4332 100%)", color: "white" }}
          >
            <UserPlus size={12} />
            <span>Invite</span>
          </button>
          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-1.5 rounded transition-colors hover:bg-gray-100"
            style={{ color: colors.textTertiary }}
          >
            <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
      <div
        className="flex gap-1 mb-4 p-1 rounded-lg"
        style={{ backgroundColor: colors.highlight }}
      >
        {(["requests", "invitations"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveRequestTab(tab)}
            className="flex-1 px-2 py-1.5 rounded-md text-xs font-medium transition-all flex items-center justify-center gap-1.5"
            style={{
              backgroundColor:
                activeRequestTab === tab ? colors.surface : "transparent",
              color:
                activeRequestTab === tab
                  ? "#2D6A4F"
                  : colors.textSecondary,
            }}
          >
            <span>{tab === "requests" ? "Join Requests" : "Invitations"}</span>
            {tab === "requests" && joinRequests.length > 0 && (
              <span
                className="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none"
                style={{ backgroundColor: "#2D6A4F", color: "white" }}
              >
                {joinRequests.length}
              </span>
            )}
            {tab === "invitations" && invitations.length > 0 && (
              <span
                className="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none"
                style={{ backgroundColor: "#2D6A4F", color: "white" }}
              >
                {invitations.length}
              </span>
            )}
          </button>
        ))}
      </div>
      {activeRequestTab === "requests" ? renderRequests() : renderInvitations()}
    </div>
  );
};