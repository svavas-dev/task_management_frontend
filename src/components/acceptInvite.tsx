// @/components/acceptInvite.tsx

import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { getInvitationByToken, getMyMemberships, acceptInvitation, claimQRCodeToken } from "@/services/program.service";
import { EventService } from "@/services/event.service";
import { getMyProfile } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";
import { useEnterprise } from "@/context/EnterpriseContext";
import MentorAdvisorProfileCompletion from "@/components/MentorAdvisorProfile/mentorAdvisorProfileCompletion";
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Briefcase,
  Mail,
  Calendar,
  MessageSquare,
  Home,
} from "lucide-react";

interface InviteData {
  valid: boolean;
  invite: {
    id: string;
    email: string;
    role: string;
    recipientName?: string;
    category: string;
    message: string;
    expiresAt: string;
    isExternal: boolean;
    isEvent?: boolean;
    rawRole?: string;
    project: {
      id: string;
      title: string;
    };
    inviter: {
      id: string;
      name: string;
    };
    existingUser: boolean;
  };
  message?: string;
}

const MENTOR_ROLES = [
  "Industry Mentor",
  "Functional Mentor",
  "Technical Mentor",
  "Advisor",
];

// Format date for display
const formatDate = (dateString: string) => {
  if (!dateString) return "Not specified";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// Check if invitation is expired
const isInviteExpired = (expiresAt: string) => {
  return new Date(expiresAt) < new Date();
};

function decodeJwtPayload(token?: string | null): any {
  if (!token || typeof token !== "string") return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4 !== 0) {
      base64 += "=";
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoded = new TextDecoder().decode(bytes);
    return JSON.parse(decoded);
  } catch (e) {
    return null;
  }
}

function AcceptInvite() {
  const { token } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const queryEventId = searchParams.get("eventId");
  const queryRole = searchParams.get("role");
  const navigate = useNavigate();
  const auth = useAuth();
  const { setMemberships, setActiveMembership } = useEnterprise();
  const [loading, setLoading] = useState(true);
  const [inviteData, setInviteData] = useState<InviteData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAccepting, setIsAccepting] = useState(false);
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [pendingRedirectPath, setPendingRedirectPath] = useState<string | null>(null);

  const [isEventInvite, setIsEventInvite] = useState(false);
  const [eventInviteMeta, setEventInviteMeta] = useState<any>(null);

  const isMentorRole = (role?: string) => {
    if (!role) return false;
    const lower = role.toLowerCase();
    return MENTOR_ROLES.includes(role) || 
      lower.includes("mentor") || 
      lower.includes("advisor");
  };

  useEffect(() => {
    if (token) {
      checkInviteAndUser();
    } else {
      setError("Invalid invitation link");
      setLoading(false);
    }
  }, [token]);

  const checkInviteAndUser = async () => {
    try {
      console.log("=== ACCEPT INVITE FLOW: checkInviteAndUser ===");
      console.log("1. Fetching invite details for token:", token);
      
      let pmData: any = null;
      let isInstQr = false;
      let isEvent = false;

      if (token && token.startsWith("ey")) {
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          if (payload && (payload.type === "institution_qr" || payload.event_id)) {
            isInstQr = true;
            isEvent = true;
            pmData = {
              invitationId: payload.event_id || "inst_qr",
              email: auth.user?.email || "",
              role: payload.role || "participant",
              expiresAt: payload.exp ? new Date(payload.exp * 1000).toISOString() : new Date(Date.now() + 864000000).toISOString(),
              programId: payload.event_id,
              name: `Sthitih Event (${payload.role === 'mentor' || payload.role === 'faculty' ? 'Faculty Advisor / Mentor' : 'Participant'})`,
            };
            console.log("📌 Institution QR Token parsed successfully:", pmData);
          }
        } catch (e) {
          console.warn("Token decoding fallback to backend API:", e);
        }
      }

      // Check if it's an Event invitation token (database UUID or token string)
      if (!isInstQr && token) {
        try {
          const eventVerifyRes = await EventService.verifyInvitation(token, {
            eventId: queryEventId,
            role: queryRole,
          });
          if (eventVerifyRes && (eventVerifyRes.eventId || eventVerifyRes.eventName)) {
            isEvent = true;
            setEventInviteMeta(eventVerifyRes);
            const resolvedRole = eventVerifyRes.role || queryRole || "participant";
            const roleName = (resolvedRole === 'mentor' || resolvedRole === 'faculty') ? 'Faculty Advisor / Mentor' : 'Student Participant';
            const eventTitle = eventVerifyRes.eventName || "Sthitih Event";
            pmData = {
              invitationId: eventVerifyRes.invitationId || token,
              email: eventVerifyRes.email || auth.user?.email || "",
              recipientName: eventVerifyRes.name || "",
              role: resolvedRole,
              roleLabel: roleName,
              expiresAt: new Date(Date.now() + 864000000).toISOString(),
              programId: eventVerifyRes.eventId || queryEventId,
              name: eventTitle,
              existingUser: eventVerifyRes.existingUser,
            };
            console.log("📌 Event Invitation verified successfully:", pmData);
          }
        } catch (eventErr) {
          console.log("Event verification notice:", eventErr);
        }
      }

      // If backend lookup did not find it, but URL query params indicate an event invite:
      if (!isInstQr && !isEvent && (queryEventId || queryRole)) {
        isEvent = true;
        const resolvedRole = queryRole || "participant";
        const roleName = (resolvedRole === 'mentor' || resolvedRole === 'faculty') ? 'Faculty Advisor / Mentor' : 'Participant';
        pmData = {
          invitationId: token || "event_invitation",
          email: auth.user?.email || "",
          role: resolvedRole,
          expiresAt: new Date(Date.now() + 864000000).toISOString(),
          programId: queryEventId || "event",
          name: `Sthitih Event Platform (${roleName})`,
          existingUser: false,
        };
        console.log("📌 Event Invitation resolved from URL params:", pmData);
      }

      setIsEventInvite(isEvent);

      if (!pmData && !isEvent && !queryEventId) {
        // Fallback: Fetch from Program Manager ONLY if definitely not an event
        const rawData = await getInvitationByToken(token!);
        pmData = rawData.data || rawData; // Extract if wrapped in { success, data }
      }
      
      console.log("2. Received invite data:", pmData);
      const mappedInviteData: InviteData = {
        valid: true,
        invite: {
          id: pmData.invitationId || pmData.programId || "inst_qr",
          email: pmData.email || "",
          recipientName: pmData.recipientName || "",
          role: pmData.roleLabel || pmData.role || "participant",
          category: "",
          message: `You've been invited as a ${pmData.roleLabel || pmData.role || "participant"}`,
          expiresAt: pmData.expiresAt || new Date(Date.now() + 864000000).toISOString(),
          isExternal: true,
          isEvent: isEvent,
          rawRole: pmData.role || "participant",
          project: {
            id: pmData.programId || pmData.enterpriseId || "enterprise",
            title: pmData.name || "Sthitih Event Access",
          },
          inviter: {
            id: "",
            name: "Event Admin",
          },
          existingUser: pmData.existingUser !== undefined ? pmData.existingUser : true,
        },
      };

      setInviteData(mappedInviteData);

      const authToken = localStorage.getItem("accessToken");
      console.log("3. Checking authToken:", !!authToken);

      let isTokenValid = false;
      let hasValidUser = Boolean(auth.user?.id);

      if (authToken) {
        const payload = decodeJwtPayload(authToken);
        if (payload && (!payload.exp || Date.now() < payload.exp * 1000)) {
          isTokenValid = true;
          if (payload.id || payload.userId || payload.sub || payload.user_id || payload.email) {
            hasValidUser = true;
          }
        } else {
          console.warn("Stale/expired accessToken detected in acceptInvite. Cleaning up.");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
          hasValidUser = false;
        }
      }

      if (authToken && isTokenValid && hasValidUser) {
        console.log("4. User is authenticated, showing accept UI");
        setLoading(false);
        return;
      }

      console.log("4. User is NOT authenticated, redirecting to login/signup with returnTo param");
      const currentQuery = window.location.search || "";
      const returnUrl = `/accept-invite/${token}${currentQuery}`;
      const inviteEmail = mappedInviteData.invite.email || "";
      const inviteRole = mappedInviteData.invite.role || "";
      const recipientName = mappedInviteData.invite.recipientName || "";

      if (mappedInviteData.invite.existingUser === false) {
        console.log("5. User does not exist, routing to signup with invite context");
        const pendingInvitePayload = {
          token: token,
          inviteData: mappedInviteData,
        };
        try {
          sessionStorage.setItem("pendingInvite", JSON.stringify(pendingInvitePayload));
        } catch (e) {
          console.warn("Could not save pendingInvite to sessionStorage:", e);
        }

        navigate(
          `/signup?returnTo=${encodeURIComponent(returnUrl)}&email=${encodeURIComponent(inviteEmail)}&role=${encodeURIComponent(inviteRole)}&token=${encodeURIComponent(token || "")}&name=${encodeURIComponent(recipientName)}`,
          {
            replace: true,
            state: {
              inviteToken: token,
              inviteData: mappedInviteData,
              email: inviteEmail,
              name: recipientName,
            }
          }
        );
      } else {
        console.log("5. User exists or pending, routing to login");
        navigate(`/login?returnTo=${encodeURIComponent(returnUrl)}&email=${encodeURIComponent(inviteEmail)}`, {
          replace: true
        });
      }
      
    } catch (err: any) {
      console.error("Verification error:", err);
      setError(err?.response?.data?.message || err?.message || "Failed to verify invitation");
      setLoading(false);
    }
  };

  const handleAcceptAndRedirect = async () => {
    try {
      console.log("=== ACCEPT INVITE FLOW: handleAcceptAndRedirect ===");
      setIsAccepting(true);
      
      console.log("1. Resolving IAM User ID from context, storage, or token");
      let iamUserId = auth.user?.id;
      if (!iamUserId) {
        try {
          const stored = localStorage.getItem("user");
          if (stored) {
            const parsed = JSON.parse(stored);
            iamUserId = parsed.id || parsed._id;
          }
        } catch (e) {}
      }

      if (!iamUserId) {
        const storedToken = localStorage.getItem("accessToken");
        if (storedToken) {
          try {
            const base64Url = storedToken.split(".")[1];
            if (base64Url) {
              const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
              const jsonPayload = decodeURIComponent(
                atob(base64)
                  .split("")
                  .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                  .join("")
              );
              const payload = JSON.parse(jsonPayload);
              iamUserId = payload.id || payload.userId || payload.sub;
            }
          } catch (e) {}
        }
      }

      console.log("Resolved IAM User ID for invite acceptance:", iamUserId);

      if (!iamUserId) {
        console.warn("⚠️ No user ID resolvable from session. Redirecting to login.");
        const currentQuery = window.location.search || "";
        const returnUrl = `/accept-invite/${token}${currentQuery}`;
        navigate(`/login?returnTo=${encodeURIComponent(returnUrl)}`, {
          replace: true
        });
        return;
      }

      const role = inviteData?.invite.role || queryRole || "";
      let redirectPath = "/user-dashboard";

      if (isEventInvite || (token && token.startsWith("ey")) || queryEventId) {
        console.log("2. Claiming Event invitation token on backend...");
        let res: any = null;

        if (token && token.startsWith("ey")) {
          res = await claimQRCodeToken(token).catch(() => null);
        } else if (token) {
          res = await EventService.acceptInvitation(token, iamUserId, queryEventId, role).catch((e: any) => {
            console.error("EventService.acceptInvitation error:", e);
            return null;
          });
        }

        if (!res) {
          toast.error("Could not claim invitation. The server may be busy, please try again.");
          return;
        }

        const claimedEventId = res?.membership?.eventId || res?.data?.membership?.eventId || eventInviteMeta?.eventId || (inviteData as any)?.programId;
        const newAccessToken = res?.accessToken || res?.data?.accessToken;

        if (newAccessToken) {
          console.log("🔑 Storing updated access token with claimed role:", role);
          localStorage.setItem("accessToken", newAccessToken);
          try {
            const base64Url = newAccessToken.split(".")[1];
            if (base64Url) {
              const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
              const jsonPayload = decodeURIComponent(
                atob(base64)
                  .split("")
                  .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                  .join("")
              );
              const payload = JSON.parse(jsonPayload);
              const updatedUser = {
                id: payload.id || payload.userId || payload.sub || iamUserId,
                email: payload.email || "",
                name: payload.name || payload.username || payload.display_name || null,
                role: payload.role || role || null,
                category: payload.category || null,
              };
              localStorage.setItem("user", JSON.stringify(updatedUser));
            }
          } catch (e) {}
        }

        // Fetch events to ensure local state is updated
        await EventService.getEvents().catch(() => []);

        const isMentor = isMentorRole(role);
        redirectPath = claimedEventId 
          ? `/events/${claimedEventId}` 
          : (isMentor ? "/mentor-dashboard" : "/user-dashboard");
        if (isMentor) {
          localStorage.setItem("activeView", "mentor");
        } else {
          localStorage.setItem("activeView", "student");
        }
        console.log(`🎯 [ACCEPT-EVENT-INVITE-SUCCESS] Claimed ${role} registration for event ${claimedEventId || ''}. Routing to ${redirectPath}.`);
        
        setTimeout(() => {
          navigate(redirectPath, {
            replace: true,
            state: {
              message: `Welcome! You've joined as ${role}`,
            },
          });
        }, 0);
        return;
      } else {
        if (token) {
          console.log("2. Calling acceptInvitation API with token and iamUserId:", iamUserId);
          await acceptInvitation(token!, iamUserId);
          console.log("3. Successfully accepted invite");
        }

        // 1. Fetch updated memberships from backend
        try {
          console.log("4. Fetching updated memberships");
          const membershipsData = await getMyMemberships();
          
          let membershipsArray = [];
          if (Array.isArray(membershipsData)) {
            membershipsArray = membershipsData;
          } else if (membershipsData?.memberships && Array.isArray(membershipsData.memberships)) {
            membershipsArray = membershipsData.memberships;
          } else if (membershipsData?.data?.memberships && Array.isArray(membershipsData.data.memberships)) {
            membershipsArray = membershipsData.data.memberships;
          } else if (membershipsData?.data && Array.isArray(membershipsData.data)) {
            membershipsArray = membershipsData.data;
          }
          
          console.log("5. Received memberships array:", membershipsArray);
          
          // 2. Set them in global context
          setMemberships(membershipsArray);

          // 3. Determine redirect path
          if (membershipsArray.length === 1) {
            console.log("6a. Exactly 1 membership. Setting active and redirecting to /enterprise");
            setActiveMembership(membershipsArray[0]);
            redirectPath = "/enterprise";
          } else if (membershipsArray.length > 1) {
            console.log("6b. Multiple memberships. Redirecting to /select-enterprise");
            redirectPath = "/select-enterprise";
          } else {
            console.log("6c. 0 memberships returned. Fallback to /user-dashboard");
            redirectPath = "/user-dashboard";
          }
        } catch (err) {
          console.error("Failed to fetch memberships post-accept", err);
          redirectPath = "/user-dashboard"; // fallback
        }
      }

      console.log("7. Final redirect path resolved to:", redirectPath);

      // Check profile completeness if they are a mentor/advisor
      const inviteRole = inviteData?.invite?.role || "";
      const inviteCategory = inviteData?.invite?.category || "";
      const isMentorOrAdvisor = 
        inviteCategory.toUpperCase().trim() === "MENTORSHIP_AND_ADVISORY" || 
        isMentorRole(inviteRole);

      if (isMentorOrAdvisor) {
        try {
          const profile = await getMyProfile();
          const isComplete = !!(
            profile &&
            profile.Firstname &&
            profile.lastname &&
            profile.country &&
            profile.pincode &&
            profile.gender &&
            profile.institute && // represents organization
            profile.course // represents position
          );
          
          if (!isComplete) {
            console.log("8. Mentor profile incomplete. Redirecting to completion form.");
            setPendingRedirectPath(redirectPath);
            setShowCompletionForm(true);
            setIsAccepting(false);
            return;
          }
        } catch (profileErr) {
          console.error("Failed to check profile completeness post-accept, showing completion form:", profileErr);
          setPendingRedirectPath(redirectPath);
          setShowCompletionForm(true);
          setIsAccepting(false);
          return;
        }
      }

      // Delay navigation to let React context flush before EnterpriseLayout mounts
      setTimeout(() => {
        console.log(`7. Final redirect path resolved to: ${redirectPath}`);
        navigate(redirectPath, {
          replace: true,
          state: {
            message: `Welcome! You've joined as ${role}`,
          },
        });
      }, 0);
      
    } catch (err: any) {
      console.error("INVITE ACCEPT FAILED:", err);
      setError(err?.response?.data?.message || "Failed to accept invitation");
      setIsAccepting(false);
    }
  };

  const handleProfileComplete = () => {
    if (pendingRedirectPath) {
      navigate(pendingRedirectPath, {
        replace: true,
        state: {
          message: "Profile completed and invitation accepted successfully!",
        },
      });
    } else {
      navigate("/");
    }
  };

  // Loading State
  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#F8F9FA" }}
      >
        <div className="text-center">
          <div className="relative">
            <div
              className="w-16 h-16 rounded-full border-3 animate-spin mx-auto"
              style={{
                borderColor: "rgba(139, 105, 73, 0.2)",
                borderTopColor: "#993300",
              }}
            />
          </div>
          <p className="mt-4 text-base" style={{ color: "#6B7280" }}>
            Verifying your invitation...
          </p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: "#F8F9FA" }}
      >
        <div
          className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden"
          style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
        >
          <div className="p-6 text-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: "#FEE2E2" }}
            >
              <XCircle size={40} style={{ color: "#EF4444" }} />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "#111827" }}>
              Invitation Error
            </h2>
            <p className="text-base mb-6" style={{ color: "#4B5563" }}>
              {error}
            </p>
            <button
              onClick={() => navigate("/")}
              className="w-full px-6 py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-md"
              style={{
                background: "linear-gradient(135deg, #993300, #CC4400)",
                color: "white",
              }}
            >
              <Home size={18} />
              Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback
  if (!inviteData) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#F8F9FA" }}
      >
        <p style={{ color: "#6B7280" }}>Loading...</p>
      </div>
    );
  }

  const isExpired = isInviteExpired(inviteData.invite.expiresAt);
  const roleType = isMentorRole(inviteData.invite.role) ? "mentor" : "member";

  // Expired Invitation State
  if (isExpired) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: "#F8F9FA" }}
      >
        <div
          className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden"
          style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
        >
          <div className="p-6 text-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: "#FEF3C7" }}
            >
              <Clock size={40} style={{ color: "#F59E0B" }} />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "#111827" }}>
              Invitation Expired
            </h2>
            <p className="text-base mb-6" style={{ color: "#4B5563" }}>
              This invitation expired on{" "}
              {formatDate(inviteData.invite.expiresAt)}. Please contact the
              project owner for a new invitation.
            </p>
            <button
              onClick={() => navigate("/")}
              className="w-full px-6 py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-md"
              style={{
                background: "linear-gradient(135deg, #993300, #CC4400)",
                color: "white",
              }}
            >
              <Home size={18} />
              Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Intercept flow if we need to complete the profile after accepting the invite
  if (showCompletionForm) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: "#F8F9FA" }}
      >
        <MentorAdvisorProfileCompletion
          userEmail={inviteData.invite.email}
          onComplete={handleProfileComplete}
        />
      </div>
    );
  }

  // Main Invite Display
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: "#F8F9FA" }}
    >
      <div
        className="max-w-lg w-full bg-white rounded-xl shadow-lg overflow-hidden"
        style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
      >
        {/* Header with gradient */}
        <div
          className="relative px-6 py-8 text-center"
          style={{
            background: "linear-gradient(135deg, #F9FAFB 0%, #FFFFFF 100%)",
            borderBottom: `1px solid rgba(139, 105, 73, 0.15)`,
          }}
        >
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
            style={{
              background: "linear-gradient(135deg, #993300, #CC4400)",
            }}
          >
            {roleType === "mentor" ? (
              <Briefcase size={40} style={{ color: "white" }} />
            ) : (
              <User size={40} style={{ color: "white" }} />
            )}
          </div>
          <h1 className="text-2xl font-bold" style={{ color: "#111827" }}>
            Project Invitation
          </h1>
          <p className="text-sm mt-1" style={{ color: "#6B7280" }}>
            You've been invited to join a project
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Role Badge */}
          <div className="flex justify-center">
            <span
              className="text-sm font-semibold px-4 py-1.5 rounded-full"
              style={{
                backgroundColor:
                  roleType === "mentor" ? "#FEF3E8" : "#99330015",
                color: roleType === "mentor" ? "#CC4400" : "#993300",
                border: `1px solid ${roleType === "mentor" ? "rgba(204, 68, 0, 0.2)" : "rgba(139, 105, 73, 0.2)"}`,
              }}
            >
              {roleType === "mentor" ? "🎓 Mentor Position" : "👥 Team Member"}
            </span>
          </div>

          {/* Project Info */}
          <div
            className="p-4 rounded-lg"
            style={{
              backgroundColor: "#F9FAFB",
              border: `1px solid rgba(139, 105, 73, 0.2)`,
            }}
          >
            <p
              className="text-sm font-medium mb-1"
              style={{ color: "#6B7280" }}
            >
              Project
            </p>
            <p className="text-lg font-bold" style={{ color: "#111827" }}>
              {inviteData.invite.project.title}
            </p>
          </div>

          {/* Details Grid */}
          <div className="space-y-3">
            {/* Role */}
            <div
              className="flex items-start gap-3 p-3 rounded-lg"
              style={{
                backgroundColor: "#F9FAFB",
                border: `1px solid rgba(139, 105, 73, 0.15)`,
              }}
            >
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: "#99330015" }}
              >
                <Briefcase size={18} style={{ color: "#993300" }} />
              </div>
              <div className="flex-1">
                <p
                  className="text-xs font-semibold uppercase mb-0.5"
                  style={{ color: "#6B7280" }}
                >
                  Role
                </p>
                <p
                  className="text-base font-semibold"
                  style={{ color: "#111827" }}
                >
                  {inviteData.invite.role}
                </p>
              </div>
            </div>

            {/* Invited By */}
            <div
              className="flex items-start gap-3 p-3 rounded-lg"
              style={{
                backgroundColor: "#F9FAFB",
                border: `1px solid rgba(139, 105, 73, 0.15)`,
              }}
            >
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: "#CC440015" }}
              >
                <User size={18} style={{ color: "#CC4400" }} />
              </div>
              <div className="flex-1">
                <p
                  className="text-xs font-semibold uppercase mb-0.5"
                  style={{ color: "#6B7280" }}
                >
                  Invited By
                </p>
                <p
                  className="text-base font-semibold"
                  style={{ color: "#111827" }}
                >
                  {inviteData.invite.inviter.name}
                </p>
              </div>
            </div>

            {/* Email */}
            <div
              className="flex items-start gap-3 p-3 rounded-lg"
              style={{
                backgroundColor: "#F9FAFB",
                border: `1px solid rgba(139, 105, 73, 0.15)`,
              }}
            >
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: "#10B98115" }}
              >
                <Mail size={18} style={{ color: "#10B981" }} />
              </div>
              <div className="flex-1">
                <p
                  className="text-xs font-semibold uppercase mb-0.5"
                  style={{ color: "#6B7280" }}
                >
                  Email
                </p>
                <p className="text-base" style={{ color: "#4B5563" }}>
                  {inviteData.invite.email}
                </p>
              </div>
            </div>

            {/* Expires At */}
            <div
              className="flex items-start gap-3 p-3 rounded-lg"
              style={{
                backgroundColor: "#F9FAFB",
                border: `1px solid rgba(139, 105, 73, 0.15)`,
              }}
            >
              <div
                className="p-2 rounded-lg"
                style={{ backgroundColor: "#F59E0B15" }}
              >
                <Calendar size={18} style={{ color: "#F59E0B" }} />
              </div>
              <div className="flex-1">
                <p
                  className="text-xs font-semibold uppercase mb-0.5"
                  style={{ color: "#6B7280" }}
                >
                  Expires On
                </p>
                <p className="text-base" style={{ color: "#4B5563" }}>
                  {formatDate(inviteData.invite.expiresAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Personal Message */}
          {inviteData.invite.message && (
            <div
              className="p-4 rounded-lg"
              style={{
                backgroundColor: "#F5F0E9",
                border: `1px solid rgba(139, 105, 73, 0.2)`,
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare size={16} style={{ color: "#993300" }} />
                <p
                  className="text-sm font-semibold"
                  style={{ color: "#4B5563" }}
                >
                  Personal Message
                </p>
              </div>
              <p className="text-base italic" style={{ color: "#6B7280" }}>
                "{inviteData.invite.message}"
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleAcceptAndRedirect}
              disabled={isAccepting}
              className="flex-1 px-6 py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: "linear-gradient(135deg, #993300, #CC4400)",
                color: "white",
              }}
            >
              {isAccepting ? (
                <>
                  <div
                    className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"
                    style={{
                      borderColor: "white",
                      borderTopColor: "transparent",
                    }}
                  />
                  Accepting...
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  Accept Invitation
                </>
              )}
            </button>

            <button
              onClick={() => navigate("/")}
              className="flex-1 px-6 py-3 rounded-lg text-base font-semibold flex items-center justify-center gap-2 transition-all hover:bg-gray-50"
              style={{
                border: `1px solid rgba(139, 105, 73, 0.3)`,
                color: "#4B5563",
                backgroundColor: "white",
              }}
            >
              <XCircle size={18} />
              Decline
            </button>
          </div>

          {/* Footer Note */}
          <p className="text-xs text-center pt-2" style={{ color: "#9CA3AF" }}>
            By accepting, you agree to join this project and collaborate with
            the team.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AcceptInvite;

