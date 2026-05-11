import React, { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getMemberPerformanceUrl } from "@/config/routes";
import {
  getReceivedProjectRequests,
  respondToProjectRequest,
  getSentProjectInvites,
  getProjectTeamMembers,
} from "@/services/pis.service";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import {
  TeamMember,
  Department,
  JoinRequest,
  Invitation,
  ApiJoinRequest,
  ApiInvitation,
  MemberRole,
  WorkloadStatus,
  TeamTabProps,
  JoinRequestStatus,
  InvitationStatus,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import {
  generateAvatarColor,
  formatRoleDisplay,
  handleApiError,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";
import { InviteModal } from "@/pages/ProjectLeader/Dashboard/TeamTab/inviteModal";
import { JoinRequestModal } from "@/pages/ProjectLeader/Dashboard/TeamTab/joinRequestModal";
import { JoinRequestsSection } from "@/pages/ProjectLeader/Dashboard/TeamTab/joinRequestsSection";

// ==================== MAIN TEAM TAB COMPONENT ====================
const TeamTab: React.FC<TeamTabProps> = ({ projectId }) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingMembers, setLoadingMembers] = useState<boolean>(true);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loadingRequests, setLoadingRequests] = useState<boolean>(true);
  const [requestsError, setRequestsError] = useState<string | null>(null);
  const [activeRequestTab, setActiveRequestTab] = useState<
    "requests" | "invitations"
  >("requests");
  const [selectedRequest, setSelectedRequest] = useState<JoinRequest | null>(
    null,
  );
  const [showRequestModal, setShowRequestModal] = useState<boolean>(false);
  const [isRespondingToRequest, setIsRespondingToRequest] =
    useState<boolean>(false);
  const [showInviteModal, setShowInviteModal] = useState<boolean>(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchTeamMembers = async () => {
      if (!projectId) {
        setMembersError("Project ID is missing");
        setLoadingMembers(false);
        return;
      }

      setLoadingMembers(true);
      setMembersError(null);

      try {
        const response = await getProjectTeamMembers(projectId);

        let apiMembers: any[] = [];

        if (response?.data?.data && Array.isArray(response.data.data)) {
          apiMembers = response.data.data;
        } else if (response?.data && Array.isArray(response.data)) {
          apiMembers = response.data;
        } else if (
          response?.data?.data &&
          typeof response.data.data === "object" &&
          !Array.isArray(response.data.data)
        ) {
          apiMembers = response.data.data.members || [];
        } else if (Array.isArray(response)) {
          apiMembers = response;
        } else {
          console.warn("Unexpected API response structure:", response);
          apiMembers = [];
        }

        if (!Array.isArray(apiMembers)) {
          throw new Error("Invalid response format: expected array of members");
        }

        const formatted: TeamMember[] = apiMembers.map(
          (member: any, index: number) => {
            const roles: MemberRole[] = [
              "frontend",
              "backend",
              "fullstack",
              "ux",
              "qa",
              "devops",
              "senior",
              "product",
              "design",
              "engineering",
            ];

            const randomWorkload = Math.floor(Math.random() * 10) + 5;

            let workloadStatus: WorkloadStatus = "manageable";
            if (randomWorkload >= 14) workloadStatus = "at-limit";
            if (randomWorkload >= 16) workloadStatus = "overloaded";
            if (randomWorkload <= 8) workloadStatus = "available";

            const department =
              member.department ||
              (index % 3 === 0
                ? "Engineering"
                : index % 3 === 1
                  ? "Design"
                  : "Product");

            const rawRole =
              (member.role as MemberRole) || roles[index % roles.length];
            const roleDisplay = formatRoleDisplay(rawRole);

            const memberName =
              member.name ||
              (member.Firstname && member.lastname
                ? `${member.Firstname} ${member.lastname}`.trim()
                : member.fullName || `Team Member ${index + 1}`);

            return {
              id: member.userId || member.id || `member-${Date.now()}-${index}`,
              name: memberName,
              email: member.email || `member${index + 1}@example.com`,
              role: rawRole,
              roleDisplay: roleDisplay,
              workload: {
                current: member.currentTasks || randomWorkload,
                capacity: 15,
                percentage: Math.round(
                  ((member.currentTasks || randomWorkload) / 15) * 100,
                ),
                status: workloadStatus,
              },
              skills:
                member.skills ||
                [
                  "React",
                  "TypeScript",
                  "Node.js",
                  "Python",
                  "Figma",
                  "UI/UX",
                ].slice(0, Math.floor(Math.random() * 3) + 1),
              avatarColor: generateAvatarColor(memberName),
              department: department,
              joinDate:
                member.joinedAt || member.joinDate || new Date().toISOString(),
              lastActive:
                member.lastActive ||
                new Date(Date.now() - Math.random() * 3600000).toISOString(),
              availability:
                member.availability ?? Math.floor(Math.random() * 30) + 70,
              currentTasks: member.currentTasks ?? randomWorkload,
              completedTasks:
                member.completedTasks ?? Math.floor(Math.random() * 30) + 10,
              performance:
                member.performance ?? Math.floor(Math.random() * 20) + 80,
              status: member.status || "active",
            };
          },
        );

        setTeamMembers(formatted);

        const deptMap = new Map<string, TeamMember[]>();
        formatted.forEach((member) => {
          const dept = member.department;
          if (!deptMap.has(dept)) {
            deptMap.set(dept, []);
          }
          deptMap.get(dept)?.push(member);
        });

        const deptList: Department[] = Array.from(deptMap.entries()).map(
          ([name, members], index) => {
            const hodNames = [
              "Dr. Sarah Chen",
              "Prof. Michael Roberts",
              "Alex Thompson",
              "Dr. Emily Parker",
              "James Wilson",
            ];
            const hodIndex = index % hodNames.length;

            return {
              id: `dept-${Date.now()}-${index}`,
              name,
              hodName: hodNames[hodIndex],
              hodRole:
                name === "Engineering"
                  ? "Engineering Director"
                  : name === "Design"
                    ? "Creative Director"
                    : "Product Lead",
              hodAvatar: generateAvatarColor(hodNames[hodIndex]),
              memberCount: members.length,
              description: `The ${name} department leads our technical innovation and development efforts.`,
              color: [
                colors.primary,
                colors.accentWarm,
                colors.success,
                colors.accentCool,
              ][index % 4],
              members,
            };
          },
        );

        setDepartments(deptList);
        setMembersError(null);
      } catch (error) {
        console.error("Failed to fetch team members:", error);
        setMembersError(handleApiError(error, "Failed to load team members"));
        setTeamMembers([]);
        setDepartments([]);
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchTeamMembers();
  }, [projectId]);

  // Route-based navigation - opens performance dashboard in a new page
  const handleOpenPerformanceDashboard = useCallback(
    (member: TeamMember, _department: Department) => {
      navigate(getMemberPerformanceUrl(projectId, member.id));
    },
    [navigate, projectId],
  );

  const fetchReceivedRequests = useCallback(async () => {
    if (!projectId) {
      setRequestsError("Project ID is missing");
      setLoadingRequests(false);
      return;
    }

    setLoadingRequests(true);
    setRequestsError(null);

    try {
      const response = await getReceivedProjectRequests();
      const requestsData = (response.data?.requests ||
        response.data?.data ||
        []) as ApiJoinRequest[];

      if (!Array.isArray(requestsData)) {
        throw new Error("Invalid response format");
      }

      const filtered = requestsData.filter(
        (request: ApiJoinRequest) =>
          request.projectId === projectId || request.project_id === projectId,
      );

      const transformed: JoinRequest[] = filtered.map(
        (request: ApiJoinRequest) => {
          const profile = request.senderProfile || request.profile || {};

          let skillsArray: string[] = [];
          if (Array.isArray(profile.skills)) skillsArray = profile.skills;
          else if (typeof profile.skills === "string")
            skillsArray = [profile.skills];
          else if (Array.isArray(request.skills)) skillsArray = request.skills;

          const rawRole = request.role || profile.role || "Team Member";
          const formattedRole = formatRoleDisplay(rawRole);

          return {
            id:
              request.id ||
              request.requestId ||
              `req-${Date.now()}-${Math.random()}`,
        name:
  profile.fullName ||
  profile.username ||
  request.senderName ||
  request.senderIdName ||
  "Unknown User",
            email: profile.email || request.senderEmail || "",
            role: formattedRole,
            skills: skillsArray,
            requestedAt: request.createdAt
              ? new Date(request.createdAt).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
            status: "pending" as JoinRequestStatus,
            avatarColor: generateAvatarColor(
              profile.fullName || profile.username || "",
            ),
            phone: profile.phone || profile.phoneNumber || "",
            location: profile.location || profile.city || profile.country || "",
            experience: profile.experience || profile.yearsOfExperience || "",
            education: profile.education || profile.qualification || "",
            bio: profile.bio || profile.about || profile.description || "",
            portfolio: profile.portfolio || profile.website || "",
            github: profile.github || profile.githubUrl || "",
            linkedin: profile.linkedin || profile.linkedinUrl || "",
            projectId: request.projectId || projectId,
            userId: request.senderId || profile.id,
          };
        },
      );

      setJoinRequests(transformed);
      setRequestsError(null);
    } catch (error) {
      console.error("Error fetching join requests:", error);
      setRequestsError(handleApiError(error, "Failed to load join requests"));
      setJoinRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  }, [projectId]);

  const fetchSentInvites = useCallback(async () => {
    if (!projectId) return;

    try {
      const res = await getSentProjectInvites();
      const invites = (res.data?.requests || []) as ApiInvitation[];

      if (!Array.isArray(invites)) {
        throw new Error("Invalid response format");
      }

      const filtered = invites.filter(
        (inv: ApiInvitation) => inv.projectId === projectId,
      );

      const formatted: Invitation[] = filtered.map((inv: ApiInvitation) => {
        const profile = inv.profile || {};
        const fullName =
          profile.Firstname && profile.lastname
            ? `${profile.Firstname} ${profile.lastname}`
            : profile.username || "Unknown User";

        const normalizeStatus = (status?: string): InvitationStatus => {
          if (!status) return "pending";
          const s = status.toUpperCase();
          if (s === "PENDING") return "pending";
          if (s === "ACCEPTED") return "accepted";
          if (s === "REJECTED") return "declined";
          if (s === "EXPIRED") return "expired";
          return "pending";
        };

        const rawRole = inv.roleData?.role || inv.role || "Team Member";
        const formattedRole = formatRoleDisplay(rawRole);

        return {
          id: inv.id,
          name: fullName,
          email: profile.email || "Not Available",
          role: formattedRole,
          invitedAt: inv.createdAt ? inv.createdAt.split("T")[0] : "",
          status: normalizeStatus(inv.status),
          avatarColor: generateAvatarColor(fullName),
          invitedBy: "You",
          expiresAt: "",
        };
      });

      setInvitations(formatted);
    } catch (error) {
      console.error("Failed to fetch sent invites:", error);
      setInvitations([]);
    }
  }, [projectId]);

  useEffect(() => {
    fetchReceivedRequests();
    fetchSentInvites();
  }, [fetchReceivedRequests, fetchSentInvites]);

  const handleViewRequest = (request: JoinRequest) => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  };

  // UPDATED: Removed category parameter - now only accepts id and role
  const handleAcceptRequest = async (
    requestId: string,
    role: string,
  ) => {
    setIsRespondingToRequest(true);
    try {
      // Determine category based on role (same logic as backend)
      const mentorshipRoles = ["Industry Mentor", "Functional Mentor"];
      const category = mentorshipRoles.includes(role) 
        ? "MENTORSHIP_AND_ADVISORY" 
        : "TEAM";
      
      const payload = {
        requestId,
        action: "ACCEPTED" as const,
        role,
        category, // Still sending category to backend since backend expects it
      };
      await respondToProjectRequest(payload);
      setJoinRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "accepted" } : req,
        ),
      );
      setShowRequestModal(false);
      setSelectedRequest(null);
    } catch (error) {
      console.error("Error accepting request:", error);
      alert(handleApiError(error, "Failed to accept request"));
    } finally {
      setIsRespondingToRequest(false);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    setIsRespondingToRequest(true);
    try {
      const payload = { requestId, action: "REJECTED" as const };
      await respondToProjectRequest(payload);
      setJoinRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "rejected" } : req,
        ),
      );
      setShowRequestModal(false);
      setSelectedRequest(null);
    } catch (error) {
      alert(handleApiError(error, "Failed to reject request"));
    } finally {
      setIsRespondingToRequest(false);
    }
  };

  const handleRefreshRequests = async () => {
    await fetchReceivedRequests();
    await fetchSentInvites();
  };

  // Render team members with the old card design
  const renderTeamMembersList = () => {
    if (loadingMembers) {
      return (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-2 rounded-full animate-spin" style={{ borderTopColor: colors.primary, borderRightColor: colors.border }}></div>
          <p className="text-sm mt-3" style={{ color: colors.textSecondary }}>Loading team members...</p>
        </div>
      );
    }

    if (membersError) {
      return (
        <div className="text-center py-12">
          <p className="text-sm" style={{ color: colors.danger }}>{membersError}</p>
        </div>
      );
    }

    if (teamMembers.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-sm" style={{ color: colors.textSecondary }}>No team members found</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {teamMembers.map((member) => {
          const department = departments.find(d => d.members.some(m => m.id === member.id));
          const workloadColor = 
            member.workload.status === "overloaded" ? colors.danger :
            member.workload.status === "at-limit" ? colors.warning :
            colors.success;

          return (
            <div
              key={member.id}
              onClick={() => handleOpenPerformanceDashboard(member, department || departments[0])}
              className="rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderLeft: `4px solid ${workloadColor}`,
              }}
            >
              {/* Card Header - Avatar and Basic Info */}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg flex-shrink-0"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    
                    {/* Member Info */}
                    <div>
                      <h3 className="font-semibold text-base" style={{ color: colors.textPrimary }}>
                        {member.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span
                          className="px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: `${colors.primary}10`,
                            color: colors.primary,
                          }}
                        >
                          {member.roleDisplay}
                        </span>
                        <span className="text-xs" style={{ color: colors.textTertiary }}>
                          {member.email}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Workload Percentage */}
                  <div className="text-right">
                    <p className="text-xs" style={{ color: colors.textTertiary }}>Workload</p>
                    <p className="text-lg font-bold" style={{ color: workloadColor }}>
                      {member.workload.percentage}%
                    </p>
                  </div>
                </div>

                {/* Workload Bar */}
                <div className="mt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: colors.textSecondary }}>Current: {member.workload.current}/15 tasks</span>
                    <span style={{ color: colors.textSecondary }}>Capacity: 15 tasks</span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${member.workload.percentage}%`,
                        backgroundColor: workloadColor,
                      }}
                    />
                  </div>
                </div>

                {/* Skills Tags */}
                {member.skills && member.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {member.skills.slice(0, 4).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-xs"
                        style={{
                          backgroundColor: `${colors.primary}8`,
                          color: colors.textSecondary,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                    {member.skills.length > 4 && (
                      <span className="px-2 py-0.5 rounded text-xs" style={{ color: colors.textTertiary }}>
                        +{member.skills.length - 4}
                      </span>
                    )}
                  </div>
                )}

                {/* Department and Stats */}
                <div className="mt-3 pt-3 flex items-center justify-between text-xs" style={{ borderTop: `1px solid ${colors.divider}` }}>
                  <div className="flex items-center gap-4">
                    {member.department && (
                      <span style={{ color: colors.textSecondary }}>
                        📁 {member.department}
                      </span>
                    )}
                    <span style={{ color: colors.textSecondary }}>
                      ✅ {member.completedTasks} completed
                    </span>
                  </div>
                  <span style={{ color: colors.textTertiary }}>
                    Joined: {member.joinDate ? new Date(member.joinDate).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header removed - Invite button moved to JoinRequestsSection */}

      {/* Main Content - Team Members and Join Requests side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Members List - Takes 2/3 of the space */}
        <div className="lg:col-span-2">
          <div
            className="rounded-xl p-6"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h2
              className="text-lg font-semibold mb-4"
              style={{ color: colors.textPrimary }}
            >
              Team Members ({teamMembers.length})
            </h2>
            {renderTeamMembersList()}
          </div>
        </div>

        {/* Join Requests Section - Takes 1/3 of the space */}
        <div className="space-y-6">
          <JoinRequestsSection
            loadingRequests={loadingRequests}
            joinRequests={joinRequests}
            invitations={invitations}
            requestsError={requestsError}
            activeRequestTab={activeRequestTab}
            setActiveRequestTab={setActiveRequestTab}
            handleViewRequest={handleViewRequest}
            handleRefreshRequests={handleRefreshRequests}
            setShowInviteModal={setShowInviteModal}
          />
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showRequestModal && selectedRequest && (
          <JoinRequestModal
            request={selectedRequest}
            onClose={() => setShowRequestModal(false)}
            onAccept={handleAcceptRequest}
            onReject={handleRejectRequest}
            isResponding={isRespondingToRequest}
               projectId={projectId}
          />
        )}
      </AnimatePresence>

      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        projectId={projectId}
      />
    </div>
  );
};

export default TeamTab; // End of TeamTab component