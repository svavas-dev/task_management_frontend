import React, { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { getMemberPerformanceUrl } from "@/config/routes";
import {
  getReceivedProjectRequests,
  respondToProjectRequest,
  getSentProjectInvites,
  getProjectTeamMembers,
} from "@/services/pis.service";
import { getAllProjectTasks, getMemberPerformance } from "@/services/tms.service";
import { Briefcase, CheckCircle2, Calendar } from "lucide-react";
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
              email: member.email || `member${index + 1}@example.com`,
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
        const formattedRole = formatRoleDisplay(rawRole);

        return {
          id: inv.id,
          name: fullName,
          email: inviteEmail,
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

    const getVibrantAvatarStyle = (name: string) => {
      const palettes = [
        { bg: '#00CC99', text: '#FFFFFF' }, // Neon Mint Green
        { bg: '#9933FF', text: '#FFFFFF' }, // Bright Orchid Purple
        { bg: '#2ECC71', text: '#FFFFFF' }, // Vibrant Emerald Green
        { bg: '#8E44AD', text: '#FFFFFF' }, // Plum/Royal Purple
        { bg: '#10B981', text: '#FFFFFF' }, // Jade/Mint Green
        { bg: '#A78BFA', text: '#FFFFFF' }, // Soft Lavender/Orchid
        { bg: '#059669', text: '#FFFFFF' }, // Matte Forest Green
        { bg: '#7C3AED', text: '#FFFFFF' }, // Matte Royal Violet
      ];
      let hash = 0;
      for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
      }
      return palettes[Math.abs(hash) % palettes.length];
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

    const coreMembers = teamMembers.filter(m => !isMentor(m));
    const mentorMembers = teamMembers.filter(m => isMentor(m));

    const renderMemberCard = (member: TeamMember) => {
      const department = departments.find(d => d.members.some(m => m.id === member.id));
      const isMentorMember = isMentor(member);
      
      // Use polished, high-contrast dynamic workload colors using ONLY green and purple tones
      let workloadColor = "#2ECC71"; // Default emerald green
      let animClass = "border-pulse-emerald";
      let themeColor = "green"; // To toggle badge/skill card themes

      if (member.workload.status === "available") {
        workloadColor = "#00CC99"; // Neon Mint green
        animClass = "border-pulse-mint";
        themeColor = "green";
      } else if (member.workload.status === "manageable") {
        workloadColor = "#2ECC71"; // Emerald green
        animClass = "border-pulse-emerald";
        themeColor = "green";
      } else if (member.workload.status === "at-limit" || member.workload.status === "near-limit") {
        workloadColor = "#A78BFA"; // Orchid/Lavender purple
        animClass = "border-pulse-lavender";
        themeColor = "purple";
      } else if (member.workload.status === "overloaded") {
        workloadColor = "#9933FF"; // Vibrant purple
        animClass = "border-pulse-purple";
        themeColor = "purple";
      }

      if (isMentorMember) {
        workloadColor = colors.secondary; // Warm neutral taupe
        animClass = ""; // No pulse animation for advisors
        themeColor = "purple"; // Use violet theme
      }

      const avatarStyle = getVibrantAvatarStyle(member.name);

      const isGreenTheme = themeColor === "green";
      const badgeBg = isGreenTheme ? "rgba(16, 185, 129, 0.08)" : "rgba(139, 92, 246, 0.08)";
      const badgeText = isGreenTheme ? "#059669" : "#7c3aed";
      const badgeBorder = isGreenTheme ? "1px solid rgba(16, 185, 129, 0.15)" : "1px solid rgba(139, 92, 246, 0.15)";

      const skillBg = isGreenTheme ? "rgba(16, 185, 129, 0.04)" : "rgba(139, 92, 246, 0.04)";
      const skillText = isGreenTheme ? "#065f46" : "#5b21b6";
      const skillBorder = isGreenTheme ? "rgba(16, 185, 129, 0.08)" : "rgba(139, 92, 246, 0.08)";

      const dividerColor = isGreenTheme ? "rgba(16, 185, 129, 0.08)" : "rgba(139, 92, 246, 0.08)";
      const hoverBorderColor = isGreenTheme ? "rgba(16, 185, 129, 0.25)" : "rgba(139, 92, 246, 0.25)";

      return (
        <motion.div
          key={member.id}
          onClick={() => handleOpenPerformanceDashboard(member, department || departments[0])}
          className={`rounded-xl overflow-hidden cursor-pointer border ${animClass}`}
          whileHover={{ 
            y: -2, 
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)",
            borderColor: hoverBorderColor
          }}
          transition={{ duration: 0.2 }}
          style={{
            backgroundColor: colors.surface,
            borderLeftWidth: "4px",
            borderLeftColor: workloadColor,
          }}
        >
          {/* Card Header - Avatar and Basic Info */}
          <div className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {/* Avatar with glass effect */}
                <div
                  className="relative w-12 h-12 rounded-full flex-shrink-0 overflow-hidden shadow-sm flex items-center justify-center"
                  style={{ backgroundColor: avatarStyle.bg }}
                >
                  {/* Glossy reflection overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20 pointer-events-none" />
                  <div className="absolute inset-[1px] rounded-full border border-white/25 backdrop-blur-[1px] bg-white/10" />
                  <span className="relative z-10 text-white font-bold text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)]">
                    {member.name.charAt(0).toUpperCase()}
                  </span>
                </div>

                {/* Member Info */}
                <div>
                  <h3 className="font-semibold text-base" style={{ color: colors.textPrimary }}>
                    {member.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: badgeBg,
                        color: badgeText,
                        border: badgeBorder,
                      }}
                    >
                      {member.roleDisplay}
                    </span>
                    <span className="text-xs font-medium text-stone-500 font-mono">
                      {member.email}
                    </span>
                  </div>
                </div>
              </div>

              {/* Efficiency Percentage */}
              {!isMentorMember && (
                <div className="text-right">
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider">Efficiency</p>
                  <p className="text-lg font-bold" style={{ color: workloadColor }}>
                    {member.workload.percentage}%
                  </p>
                </div>
              )}
            </div>

            {/* Efficiency Bar */}
            {!isMentorMember && (
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1" style={{ color: colors.textSecondary }}>
                  <span>Efficiency Index</span>
                  <span>Target: 85%</span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden bg-stone-100/80">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(member.workload.percentage, 100)}%`,
                      backgroundColor: workloadColor,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Skills Tags */}
            {member.skills && member.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {member.skills.slice(0, 4).map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-lg text-xs font-medium border"
                    style={{
                      backgroundColor: skillBg,
                      color: skillText,
                      borderColor: skillBorder,
                    }}
                  >
                    {skill}
                  </span>
                ))}
                {member.skills.length > 4 && (
                  <span className="px-2 py-0.5 rounded text-xs font-bold text-stone-400">
                    +{member.skills.length - 4}
                  </span>
                )}
              </div>
            )}

            {/* Department and Stats */}
            <div className="mt-3 pt-3 flex items-center justify-between text-xs border-t" style={{ borderColor: dividerColor }}>
              <div className="flex items-center gap-4">
                {member.department && (
                  <span className="flex items-center gap-1 text-stone-500 font-medium">
                    <Briefcase size={12} className="text-stone-400" />
                    {member.department}
                  </span>
                )}
                {!isMentorMember && (
                  <span className="flex items-center gap-1 text-stone-500 font-medium">
                    <CheckCircle2 size={12} className={isGreenTheme ? "text-emerald-500" : "text-purple-500"} />
                    {member.completedTasks} completed
                  </span>
                )}
              </div>
              <span className="flex items-center gap-1 text-stone-400 font-medium">
                <Calendar size={12} />
                Joined: {member.joinDate ? displayDate(member.joinDate) : 'N/A'}
              </span>
            </div>
          </div>
        </motion.div>
      );
    };

    return (
      <div className="space-y-8">
        <style>{`
          @keyframes border-pulse-mint {
            0% { border-left-color: #00CC99; }
            50% { border-left-color: #E8F8F5; }
            100% { border-left-color: #00CC99; }
          }
          @keyframes border-pulse-emerald {
            0% { border-left-color: #2ECC71; }
            50% { border-left-color: #E8F8F5; }
            100% { border-left-color: #2ECC71; }
          }
          @keyframes border-pulse-lavender {
            0% { border-left-color: #A78BFA; }
            50% { border-left-color: #F3E8FF; }
            100% { border-left-color: #A78BFA; }
          }
          @keyframes border-pulse-purple {
            0% { border-left-color: #9933FF; }
            50% { border-left-color: #F3E8FF; }
            100% { border-left-color: #9933FF; }
          }
          .border-pulse-mint {
            animation: border-pulse-mint 4s infinite ease-in-out;
          }
          .border-pulse-emerald {
            animation: border-pulse-emerald 4s infinite ease-in-out;
          }
          .border-pulse-lavender {
            animation: border-pulse-lavender 4s infinite ease-in-out;
          }
          .border-pulse-purple {
            animation: border-pulse-purple 4s infinite ease-in-out;
          }
        `}</style>

        {/* Core Team Section */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-2 pb-2 border-b" style={{ borderColor: colors.divider }}>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Core Team ({coreMembers.length})
          </h3>
          {coreMembers.length > 0 ? (
            <div className="space-y-4">
              {coreMembers.map((member) => renderMemberCard(member))}
            </div>
          ) : (
            <p className="text-xs text-stone-400 italic py-2">No core team members assigned yet.</p>
          )}
        </div>

        {/* Mentors & Advisors Section */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-2 pb-2 border-b" style={{ borderColor: colors.divider }}>
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            Mentors & Advisors ({mentorMembers.length})
          </h3>
          {mentorMembers.length > 0 ? (
            <div className="space-y-4">
              {mentorMembers.map((member) => renderMemberCard(member))}
            </div>
          ) : (
            <p className="text-xs text-stone-400 italic py-2">No mentors or advisors assigned yet.</p>
          )}
        </div>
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