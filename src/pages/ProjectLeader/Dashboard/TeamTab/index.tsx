import React, { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { getMemberPerformanceUrl } from "@/config/routes";
import {
  getReceivedProjectRequests,
  respondToProjectRequest,
  getSentProjectInvites,
  getProjectTeamMembers,
  sendInvite,
  revokeSentInvite,
} from "@/services/pis.service";
import { getAllProjectTasks, getMemberPerformance } from "@/services/tms.service";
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
import { TeamMemberSkeleton } from "@/components/skeleton";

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
  const [refreshTrigger, setRefreshTrigger] = useState(0);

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
        const [response, tasksResponse] = await Promise.all([
          getProjectTeamMembers(projectId),
          getAllProjectTasks(projectId),
        ]);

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

        let apiTasks: any[] = [];
        if (tasksResponse?.data && typeof tasksResponse.data === "object") {
          const responseData = tasksResponse.data as any;
          if (Array.isArray(responseData.data)) {
            apiTasks = responseData.data;
          } else if (Array.isArray(responseData.tasks)) {
            apiTasks = responseData.tasks;
          } else if (Array.isArray(responseData.items)) {
            apiTasks = responseData.items;
          } else if (Array.isArray(tasksResponse.data)) {
            apiTasks = tasksResponse.data;
          }
        }

        const formatted: TeamMember[] = await Promise.all(
          apiMembers.map(async (member: any, index: number) => {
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

            const memberId = member.userId || member.id || `member-${Date.now()}-${index}`;

            // Aggregate real task counts for this member
            const memberTasks = apiTasks.filter(task => {
              const assignees = task.assigneeIds || task.assignee?.id || [];
              return assignees.some((id: string) => id && id.toLowerCase() === memberId.toString().toLowerCase());
            });

            const completedTasksCount = memberTasks.filter(t => t.status === "completed").length;
            const currentTasksCount = memberTasks.filter(t => t.status !== "completed").length;

            const department = member.department || "General";

            const rawRole =
              (member.role as MemberRole) || roles[index % roles.length];
            const roleDisplay = formatRoleDisplay(rawRole);

            const memberName =
              member.name ||
              (member.Firstname && member.lastname
                ? `${member.Firstname} ${member.lastname}`.trim()
                : member.fullName || `Team Member ${index + 1}`);

            // Fetch efficiency from user analytics
            let efficiency = 0;
            const isMentorOrAdvisor =
              member.category?.toUpperCase() === "MENTORSHIP_AND_ADVISORY" ||
              rawRole.toLowerCase().includes("mentor") ||
              rawRole.toLowerCase().includes("advisor");

            if (!isMentorOrAdvisor) {
              try {
                const perfResponse = await getMemberPerformance(projectId, memberId);
                const perfData = perfResponse.data?.data || perfResponse.data;
                if (perfData?.metrics) {
                  const {
                    qualityScore = 0,
                    completionRate = 0,
                    onTimeRate = 0,
                    reliabilityScore = 0
                  } = perfData.metrics;

                  const collaborationScore = Math.min(100, Math.max(0,
                    (completionRate * 0.4 + onTimeRate * 0.3 + reliabilityScore * 0.3)
                  ));

                  const communicationScore = Math.min(100, Math.max(0,
                    (reliabilityScore * 0.5 + completionRate * 0.5)
                  ));

                  efficiency = Math.round(
                    (completionRate + onTimeRate + qualityScore + collaborationScore + communicationScore) / 5
                  );
                }
              } catch (err) {
                console.warn(`Failed to fetch performance for member ${memberId}:`, err);
                const totalTasks = completedTasksCount + currentTasksCount;
                efficiency = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;
              }
            }

            let workloadStatus: WorkloadStatus = "manageable";
            if (efficiency >= 85) workloadStatus = "available";
            else if (efficiency >= 70) workloadStatus = "manageable";
            else if (efficiency >= 50) workloadStatus = "at-limit";
            else workloadStatus = "overloaded";

            return {
              id: memberId,
              name: memberName,
              email: member.email || "",
              role: rawRole,
              roleDisplay: roleDisplay,
              category: member.category || (isMentorOrAdvisor ? "MENTORSHIP_AND_ADVISORY" : "TEAM"),
              workload: {
                current: currentTasksCount,
                capacity: 15,
                percentage: efficiency,
                status: workloadStatus,
              },
              skills: member.skills || [],
              avatarColor: generateAvatarColor(memberName),
              department: department,
              joinDate:
                member.joinedAt || member.joinDate || new Date().toISOString(),
              lastActive:
                member.lastActive ||
                new Date(Date.now() - Math.random() * 3600000).toISOString(),
              availability:
                member.availability ?? Math.floor(Math.random() * 30) + 70,
              currentTasks: currentTasksCount,
              completedTasks: completedTasksCount,
              performance: efficiency,
              status: member.status || "active",
            };
          })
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
  }, [projectId, refreshTrigger]);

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
          console.log("REQUEST OBJECT:", request);
          console.log("REQUEST NAME:", request.senderId);
          const profile = request.senderProfile || request.profile || {};

          const skillsArray = Array.isArray(profile.skills)
            ? profile.skills
            : typeof profile.skills === "string"
              ? [profile.skills]
              : [];

          const rawRole = request.role || profile.role || "Team Member";
          const formattedRole = formatRoleDisplay(rawRole);

          return {
            id:
              request.id ||
              request.requestId ||
              `req-${Date.now()}-${Math.random()}`,

            name:
              request.senderId ||
              profile.fullName ||
              "Unknown User",

            email: profile.email || request.email || "",

            role: formattedRole,

            skills: skillsArray,

            requestedAt: request.createdAt
              ? new Date(request.createdAt).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],

            status: "pending" as JoinRequestStatus,

            avatarColor: generateAvatarColor(
              request.senderId || profile.fullName || ""
            ),

            phone: profile.phone || "",

            location:
              [
                profile.city,
                profile.state,
                profile.country,
              ]
                .filter(Boolean)
                .join(", "),

            experience: profile.experience || "",

            education: profile.education || "",

            bio: profile.bio || "",

            portfolio: profile.portfolio || "",

            github: profile.github || "",

            linkedin: profile.linkedin || "",

            projectId: request.projectId || projectId,

            userId: request.senderId || request.senderId,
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
        const inviteEmail = inv.email || profile.email || "Not Available";
        const fullName =
          (profile.Firstname && profile.lastname
            ? `${profile.Firstname} ${profile.lastname}`
            : profile.username) || (inviteEmail !== "Not Available" ? inviteEmail : "Unknown User");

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
        const category = inv.roleData?.category || (
          ["Industry Mentor", "Functional Mentor"].some(r => rawRole.toLowerCase().includes(r.toLowerCase()))
            ? "MENTORSHIP_AND_ADVISORY"
            : "TEAM"
        );
        const formattedRole = formatRoleDisplay(rawRole);

        return {
          id: inv.id,
          name: fullName,
          email: inviteEmail,
          role: formattedRole,
          rawRole: rawRole,
          category: category,
          username: profile.username,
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

  // Resend invitation email
  const handleResendInvite = async (invitation: Invitation) => {
    try {
      const payload: any = {
        projectId,
        role: invitation.rawRole || invitation.role,
        category: invitation.category || (
          ["Industry Mentor", "Functional Mentor"].some(r => (invitation.rawRole || invitation.role).toLowerCase().includes(r.toLowerCase()))
            ? "MENTORSHIP_AND_ADVISORY"
            : "TEAM"
        ),
      };

      if (invitation.email && invitation.email !== "Not Available") {
        payload.email = invitation.email;
      } else if (invitation.username) {
        payload.username = invitation.username;
      } else if (invitation.name && !invitation.name.includes(" ")) {
        payload.username = invitation.name;
      } else {
        payload.email = invitation.name;
      }

      const response = await sendInvite(payload);
      if (response.status === 200 || response.status === 201) {
        toast.success(`Invitation resent to ${invitation.name || invitation.email}!`, {
          id: `resend-${invitation.id}`,
        });
        await fetchSentInvites();
      }
    } catch (error: any) {
      console.error("Failed to resend invite:", error);
      toast.error(handleApiError(error, "Failed to resend invitation"), {
        id: `resend-err-${invitation.id}`,
      });
      throw error;
    }
  };

  // Revoke / Cancel sent invitation
  const handleRevokeInvite = async (invitation: Invitation) => {
    try {
      await revokeSentInvite(invitation.id);
      toast.success(`Invitation for ${invitation.name || invitation.email} revoked`, {
        id: `revoke-${invitation.id}`,
      });
      setInvitations((prev) => prev.filter((i) => i.id !== invitation.id));
      await fetchSentInvites();
    } catch (error: any) {
      console.error("Failed to revoke invite:", error);
      toast.error(handleApiError(error, "Failed to revoke invitation"), {
        id: `revoke-err-${invitation.id}`,
      });
      throw error;
    }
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
      setRefreshTrigger((prev) => prev + 1);
      setShowRequestModal(false);
      setSelectedRequest(null);
    } catch (error) {
      console.error("Error accepting request:", error);
      toast.error(handleApiError(error, "Failed to accept request"));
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
      toast.error(handleApiError(error, "Failed to reject request"));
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
      return <TeamMemberSkeleton />;
    }

    if (membersError) {
      return (
        <div className="text-center py-16">
          <p className="text-sm" style={{ color: colors.danger }}>{membersError}</p>
        </div>
      );
    }

    if (teamMembers.length === 0) {
      return (
        <div className="text-center py-16">
          <p className="text-sm" style={{ color: colors.textSecondary }}>No team members found</p>
        </div>
      );
    }

    const displayDate = (dateString?: string) => {
      if (!dateString) return 'N/A';
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'N/A';
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    };

    const isMentor = (member: TeamMember) => {
      const role = (member.role || "").toLowerCase();
      const category = (member.category || "").toUpperCase();
      return (
        category === "MENTORSHIP_AND_ADVISORY" ||
        role.includes("mentor") ||
        role.includes("advisor")
      );
    };


    // Dynamic 4-color theme matching Quick Actions Desk cards — muted pastel tones
    const cardThemes = [
      {
        bg: '#FFFDF0',          // Soft vanilla cream yellow
        border: '#FBBF24',      // Amber Border
        badgeBg: '#FEF9C3',
        text: '#713F12',
        accent: '#CA8A04',
        secondaryText: '#854D0E',
        glow: 'rgba(234, 179, 8, 0.06)',
        badgeText: '#A16207',
        timelineNode: '#EAB308',
      },
      {
        bg: '#FFF8F0',          // Soft peach cream orange
        border: '#FB923C',      // Orange Border
        badgeBg: '#FFEDD5',
        text: '#7C2D12',
        accent: '#EA580C',
        secondaryText: '#9A3412',
        glow: 'rgba(234, 88, 12, 0.06)',
        badgeText: '#C2410C',
        timelineNode: '#F97316',
      },
      {
        bg: '#F4FAFF',          // Soft sky tint blue
        border: '#38BDF8',      // Sky Blue Border
        badgeBg: '#E0F2FE',
        text: '#0C4A6E',
        accent: '#0284C7',
        secondaryText: '#075985',
        glow: 'rgba(14, 165, 233, 0.06)',
        badgeText: '#0369A1',
        timelineNode: '#38BDF8',
      },
      {
        bg: '#F0FDF4',          // Soft mint green
        border: '#34D399',      // Mint Green Border
        badgeBg: '#D1FAE5',
        text: '#064E3B',
        accent: '#059669',
        secondaryText: '#065F46',
        glow: 'rgba(16, 185, 129, 0.06)',
        badgeText: '#047857',
        timelineNode: '#10B981',
      }
    ];

    const renderMemberCard = (member: TeamMember, overallIdx: number) => {
      const department = departments.find(d => d.members.some(m => m.id === member.id));
      const isMentorMember = isMentor(member);
      
      const theme = cardThemes[overallIdx % cardThemes.length];

      return (
        <div key={member.id} className="flip-card w-full">
          <div className="flip-card-inner">
            {/* FRONT OF THE CARD */}
            <div 
              className="flip-card-front shadow-sm cursor-pointer flex flex-col items-center justify-between p-5 text-center h-full"
              style={{
                backgroundColor: theme.bg,
                borderColor: theme.border,
                borderWidth: '1px',
              }}
            >
              {/* Avatar centered */}
              <div
                className="relative w-16 h-16 rounded-full flex-shrink-0 overflow-hidden shadow-md flex items-center justify-center border-2 mb-2"
                style={{ backgroundColor: theme.accent, borderColor: '#FFFFFF' }}
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20 pointer-events-none" />
                <span className="relative z-10 text-white font-black text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)]">
                  {member.name.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Name and Email */}
              <div className="w-full flex-1 flex flex-col items-center justify-center">
                <h4 className="font-extrabold text-base line-clamp-1 w-full" style={{ color: theme.text }}>
                  {member.name}
                </h4>
                <p className="text-xs font-semibold truncate opacity-85 mt-0.5 mb-3 w-full" style={{ color: theme.secondaryText }}>
                  {member.email}
                </p>

                {/* Role Badge */}
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold border inline-block"
                  style={{
                    backgroundColor: theme.badgeBg,
                    color: theme.badgeText,
                    borderColor: theme.border,
                  }}
                >
                  {member.roleDisplay}
                </span>
              </div>

              {/* Bottom: Department & Stats */}
              <div 
                className="w-full pt-3 mt-auto border-t flex justify-between items-center text-xs font-semibold"
                style={{ borderColor: `${theme.border}40` }}
              >
                <span style={{ color: theme.secondaryText }} className="truncate max-w-[60%]">
                  {member.department || "General"}
                </span>
                <span className="flex items-center gap-0.5 opacity-70 animate-pulse text-[11px]" style={{ color: theme.accent }}>
                  Stats ➜
                </span>
              </div>
            </div>

            {/* BACK OF THE CARD */}
            <div 
              className="flip-card-back shadow-sm cursor-pointer flex flex-col justify-between p-5 text-left h-full"
              style={{
                backgroundColor: theme.bg,
                borderColor: theme.border,
                borderWidth: '1px',
              }}
              onClick={() => handleOpenPerformanceDashboard(member, department || departments[0])}
            >
              {/* Back Header */}
              <div className="flex items-center justify-between border-b pb-2 mb-3" style={{ borderColor: `${theme.border}50` }}>
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.secondaryText }}>
                  Performance Stats
                </span>
                <span className="text-[10px] font-mono opacity-85" style={{ color: theme.secondaryText }}>
                  Joined: {member.joinDate ? displayDate(member.joinDate) : 'N/A'}
                </span>
              </div>

              {/* Efficiency Level */}
              {!isMentorMember && (
                <div className="space-y-1.5 mb-3">
                  <div className="flex justify-between text-xs font-bold" style={{ color: theme.text }}>
                    <span>Efficiency Index</span>
                    <span>{member.workload.percentage}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden bg-white/60 border border-white/20">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(member.workload.percentage, 100)}%`,
                        backgroundColor: theme.accent,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Task Counters */}
              {!isMentorMember && (
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-white/50 p-2 rounded-lg text-center border border-white/20">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Active</p>
                    <p className="text-sm font-black mt-0.5" style={{ color: theme.text }}>{member.currentTasks}</p>
                  </div>
                  <div className="bg-white/50 p-2 rounded-lg text-center border border-white/20">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Completed</p>
                    <p className="text-sm font-black mt-0.5" style={{ color: theme.text }}>{member.completedTasks}</p>
                  </div>
                </div>
              )}

              {/* Skills Area */}
              {member.skills && member.skills.length > 0 && (
                <div className="space-y-1 mb-2">
                  <p className="text-[9px] font-bold uppercase tracking-wider opacity-75" style={{ color: theme.secondaryText }}>Skills</p>
                  <div className="flex flex-wrap gap-1 max-h-[46px] overflow-hidden">
                    {member.skills.slice(0, 3).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[10px] font-bold border bg-white/60"
                        style={{
                          color: theme.badgeText,
                          borderColor: theme.border,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                    {member.skills.length > 3 && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/40 text-stone-500">
                        +{member.skills.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Action Link */}
              <div 
                className="mt-auto pt-2 border-t flex items-center justify-center font-bold text-xs hover:underline text-center w-full"
                style={{ borderColor: `${theme.border}50`, color: theme.accent }}
              >
                Go to Dashboard ➜
              </div>
            </div>
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-6">
        <style>{`
          .flip-card {
            background-color: transparent;
            perspective: 1000px;
            height: 250px;
          }
          .flip-card-inner {
            position: relative;
            width: 100%;
            height: 100%;
            text-align: center;
            transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
            transform-style: preserve-3d;
          }
          .flip-card:hover .flip-card-inner {
            transform: rotateY(180deg);
          }
          .flip-card-front, .flip-card-back {
            position: absolute;
            width: 100%;
            height: 100%;
            -webkit-backface-visibility: hidden;
            backface-visibility: hidden;
            border-radius: 1rem;
            display: flex;
            flex-direction: column;
            padding: 1.25rem;
          }
          .flip-card-back {
            transform: rotateY(180deg);
          }
        `}</style>

        {teamMembers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {teamMembers.map((member, idx) => renderMemberCard(member, idx))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-xs text-stone-400 italic">No team members or mentors assigned yet.</p>
          </div>
        )}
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
              Project Team & Mentors ({teamMembers.length})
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
            handleResendInvite={handleResendInvite}
            handleRevokeInvite={handleRevokeInvite}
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
        onSuccess={() => {
          fetchSentInvites();
          setRefreshTrigger((prev) => prev + 1);
          setActiveRequestTab("invitations");
        }}
      />
    </div>
  );
};

export default TeamTab; // End of TeamTab component