// @/components/acceptInvite.tsx

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  validateInvite,
  acceptExternalInvite,
} from "@/services/pis.service";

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
];

function AcceptInvite() {

  const { token } = useParams<{ token: string }>();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  const [inviteData, setInviteData] =
    useState<InviteData | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const isMentorRole = (role: string) =>
    MENTOR_ROLES.includes(role);

  const getRedirectPath = (
    role: string,
    projectId: string
  ) => {

    if (isMentorRole(role)) {
      return `/mentor-dashboard?projectId=${projectId}`;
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

      const response =
        await validateInvite(token!);

      if (!response.data.valid) {

        setError(
          response.data.message ||
          "Invalid invitation"
        );

        setLoading(false);

        return;
      }

      setInviteData(response.data);

      // ✅ CORRECT TOKEN KEY
      const authToken =
        localStorage.getItem("accessToken");

      console.log(
        "ACCESS TOKEN FOUND:",
        authToken
      );

      // ==============================
      // USER ALREADY LOGGED IN
      // ==============================

      if (authToken) {

        await handleAcceptAndRedirect(
          response.data
        );

        return;
      }

      // ==============================
      // NOT LOGGED IN
      // ==============================

      sessionStorage.setItem(
        "pendingInvite",
        JSON.stringify({
          token,
          inviteData: response.data,
        })
      );

      navigate("/register", {
        replace: true,
        state: {
          from: `/accept-invite/${token}`,
          inviteToken: token,
          inviteData: response.data,
          email: response.data.invite.email,
        },
      });

    } catch (err: any) {

      console.error(
        "Verification error:",
        err
      );

      setError(
        err?.response?.data?.message ||
        "Failed to verify invitation"
      );

      setLoading(false);
    }
  };

  const handleAcceptAndRedirect = async (
    invite: InviteData
  ) => {

    try {

      setLoading(true);

      await acceptExternalInvite(token!);

      // clear invite cache
      sessionStorage.removeItem(
        "pendingInvite"
      );

      const redirectPath =
        getRedirectPath(
          invite.invite.role,
          invite.invite.project.id
        );

      navigate(redirectPath, {
        replace: true,
        state: {
          message:
            `Welcome! You've joined as ${invite.invite.role}`,
        },
      });

    } catch (err: any) {

      console.error(
        "Accept error:",
        err
      );

      setError(
        err?.response?.data?.message ||
        "Failed to accept invitation"
      );

      setLoading(false);
    }
  };

  // ==============================
  // LOADING
  // ==============================

  if (loading) {

    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">

          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>

          <p className="mt-4 text-gray-600">
            Verifying your invitation...
          </p>

        </div>
      </div>
    );
  }

  // ==============================
  // ERROR
  // ==============================

  if (error) {

    return (
      <div className="max-w-md mx-auto mt-10 p-6 bg-red-50 rounded-lg shadow">

        <h2 className="text-red-600 text-xl mb-2 font-semibold">
          Error
        </h2>

        <p className="text-gray-700">
          {error}
        </p>

        <button
          onClick={() => navigate("/")}
          className="mt-4 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition"
        >
          Go to Home
        </button>

      </div>
    );
  }

  // ==============================
  // FALLBACK
  // ==============================

  if (!inviteData) {
    return (
      <div className="text-center p-8">
        Loading...
      </div>
    );
  }

  // ==============================
  // INVITE DISPLAY
  // ==============================

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow">

      <h2 className="text-2xl font-bold mb-4">
        Project Invitation
      </h2>

      <div className="mb-6">

        <div className="mb-3 inline-block">

          <span
            className={`text-sm font-semibold px-3 py-1 rounded-full ${
              isMentorRole(inviteData.invite.role)
                ? "bg-purple-100 text-purple-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            {isMentorRole(
              inviteData.invite.role
            )
              ? "🎓 Mentor Position"
              : "👥 Team Member"}
          </span>

        </div>

        <p className="text-gray-600">
          You're invited to join:
        </p>

        <h3 className="text-xl font-semibold mt-1">
          {inviteData.invite.project.title}
        </h3>

        <div className="mt-4 p-3 bg-gray-50 rounded-lg">

          <p>
            <strong>Role:</strong>{" "}
            {inviteData.invite.role}
          </p>

          <p>
            <strong>Invited by:</strong>{" "}
            {inviteData.invite.inviter.name}
          </p>

        </div>

        {inviteData.invite.message && (

          <div className="mt-4 p-3 bg-gray-50 rounded-lg">

            <p className="text-sm text-gray-600 italic">
              "{inviteData.invite.message}"
            </p>

          </div>

        )}

      </div>

      <div className="flex gap-3">

        <button
          onClick={() =>
            handleAcceptAndRedirect(
              inviteData
            )
          }
          className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition font-semibold"
        >
          Accept Invitation
        </button>

        <button
          onClick={() => navigate("/")}
          className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition font-semibold"
        >
          Decline
        </button>

      </div>

    </div>
  );
}

export default AcceptInvite;