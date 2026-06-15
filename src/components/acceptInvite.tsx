// @/components/acceptInvite.tsx

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { validateInvite, acceptExternalInvite } from "@/services/pis.service";
import { getMyProfile } from "@/services/auth.service";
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
    category: string;
    message: string;
    expiresAt: string;
    isExternal: boolean;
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

function AcceptInvite() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [inviteData, setInviteData] = useState<InviteData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAccepting, setIsAccepting] = useState(false);
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [pendingRedirectPath, setPendingRedirectPath] = useState<string | null>(null);

  const isMentorRole = (role: string) => 
    MENTOR_ROLES.includes(role) || 
    role.toLowerCase().includes("mentor") || 
    role.toLowerCase().includes("advisor");

  const getRedirectPath = (role: string, projectId: string) => {
    const normalizedRole = role.toLowerCase().trim();
    if (normalizedRole === "functional mentor") {
      return `/mentor-dashboard?projectId=${projectId}`;
    } else if (normalizedRole === "industry mentor") {
      return `/industry-mentor-dashboard?projectId=${projectId}`;
    } else if (normalizedRole === "technical mentor") {
      return `/technical-mentor-dashboard?projectId=${projectId}`;
    } else if (normalizedRole === "advisor") {
      return `/advisor-dashboard?projectId=${projectId}`;
    }
    return `/projects/${projectId}`;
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
      const response = await validateInvite(token!);

      if (!response.data.valid) {
        setError(response.data.message || "Invalid invitation");
        setLoading(false);
        return;
      }

      setInviteData(response.data);

      const authToken = localStorage.getItem("accessToken");

      if (authToken) {
        setLoading(false);
        return;
      }

      // Unauthenticated user: store invitation state and redirect to sign up or log in
      sessionStorage.setItem(
        "pendingInvite",
        JSON.stringify({
          token,
          inviteData: response.data,
        }),
      );

      if (response.data.invite.existingUser) {
        navigate("/login", {
          replace: true,
          state: {
            from: `/accept-invite/${token}`,
            inviteToken: token,
            inviteData: response.data,
            email: response.data.invite.email,
          },
        });
      } else {
        navigate("/register", {
          replace: true,
          state: {
            inviteToken: token,
            inviteData: response.data,
          },
        });
      }
    } catch (err: any) {
      console.error("Verification error:", err);
      setError(err?.response?.data?.message || "Failed to verify invitation");
      setLoading(false);
    }
  };

  const handleAcceptAndRedirect = async () => {
    try {
      setIsAccepting(true);
      const response = await acceptExternalInvite(token!);
      sessionStorage.removeItem("pendingInvite");

      const projectId = response.data.project?.id;
      const role = response.data.role?.role || response.data.role || "";
      const redirectPath = getRedirectPath(role, projectId);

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

      navigate(redirectPath, {
        replace: true,
        state: {
          message: `Welcome! You've joined as ${role}`,
        },
      });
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

