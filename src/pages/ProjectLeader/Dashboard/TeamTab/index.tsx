// index.tsx (Combined - replaces both File 14 and File 15)
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence } from "framer-motion";
import { UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getMemberPerformanceUrl } from "@/config/routes";
import {
  getReceivedProjectRequests,
  respondToProjectRequest,
  getSentProjectInvites,
  getProjectTeamMembers,
} from "@/services/pis.service";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import { STORAGE_KEYS } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import {
  TeamMember,
  Department,
  JoinRequest,
  Invitation,
  ApiJoinRequest,
  ApiInvitation,
  MemberRole,
  WorkloadStatus,
  ViewLevel,
  DisplayMode,
  ListSubMode,
  TeamTabProps,
  JoinRequestStatus,
  InvitationStatus,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import {
  generateAvatarColor,
  formatRoleDisplay,
  handleApiError,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";
import { ViewToggle } from "@/pages/ProjectLeader/Dashboard/TeamTab/viewToggles";
import { BreadcrumbNav } from "@/pages/ProjectLeader/Dashboard/TeamTab/breadCrumbNavigaton";
import { InviteModal } from "@/pages/ProjectLeader/Dashboard/TeamTab/inviteModal";
import { JoinRequestModal } from "@/pages/ProjectLeader/Dashboard/TeamTab/joinRequestModal";
import { JoinRequestsSection } from "@/pages/ProjectLeader/Dashboard/TeamTab/joinRequestsSection";
import { ListView } from "@/pages/ProjectLeader/Dashboard/TeamTab/listView";
import { TreeDepartmentsView } from "@/pages/ProjectLeader/Dashboard/TeamTab/treeDepartmentsView";
import { TreeDepartmentMembersView } from "@/pages/ProjectLeader/Dashboard/TeamTab/treeDepartmentMembersView";
import { TreeMemberDashboardView } from "@/pages/ProjectLeader/Dashboard/TeamTab/treeMemberDashboardView";
import { MemberPerformanceDashboard } from "@/pages/ProjectLeader/Dashboard/TeamTab/memberPerformanceDashboard";

// ==================== MAIN TEAM TAB COMPONENT ====================
const TeamTab: React.FC<TeamTabProps> = ({ projectId }) => {
  const loadSavedDisplayMode = (): DisplayMode => {
    const saved = localStorage.getItem(STORAGE_KEYS.DISPLAY_MODE);
    return saved === "list" || saved === "tree" ? saved : "list";
  };

  const loadSavedListSubMode = (): ListSubMode => {
    const saved = localStorage.getItem(STORAGE_KEYS.LIST_SUB_MODE);
    return saved === "grid" || saved === "table" ? saved : "grid";
  };

  const loadSavedTreeView = (): ViewLevel => {
    const saved = localStorage.getItem(STORAGE_KEYS.TREE_VIEW);
    return saved === "departments" ||
      saved === "department-members" ||
      saved === "member-dashboard"
      ? saved
      : "departments";
  };

  const [displayMode, setDisplayMode] =
    useState<DisplayMode>(loadSavedDisplayMode);
  const [listSubMode, setListSubMode] =
    useState<ListSubMode>(loadSavedListSubMode);
  const [currentView, setCurrentView] = useState<ViewLevel>(loadSavedTreeView);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<
    Array<{ label: string; onClick: () => void }>
  >([]);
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
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [showPerformanceDashboard, setShowPerformanceDashboard] =
    useState<boolean>(false);
  const [selectedMemberForDashboard, setSelectedMemberForDashboard] =
    useState<TeamMember | null>(null);
  const [selectedDepartmentForDashboard, setSelectedDepartmentForDashboard] =
    useState<Department | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISPLAY_MODE, displayMode);
  }, [displayMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LIST_SUB_MODE, listSubMode);
  }, [listSubMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TREE_VIEW, currentView);
  }, [currentView]);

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

  const navigateToDepartments = useCallback(() => {
    setCurrentView("departments");
    setSelectedDepartment(null);
    setSelectedMember(null);
    setBreadcrumbs([]);
  }, []);

  const navigateToDepartment = useCallback(
    (department: Department) => {
      setSelectedDepartment(department);
      setCurrentView("department-members");
      setSelectedMember(null);
      setBreadcrumbs([
        { label: "All Departments", onClick: navigateToDepartments },
        { label: department.name, onClick: () => {} },
      ]);
    },
    [navigateToDepartments],
  );

const handleOpenPerformanceDashboard = useCallback(
  (member: TeamMember, _department: Department) => {
    // Navigate to the performance page instead of opening modal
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

  const handleAcceptRequest = async (
    requestId: string,
    role: string,
    category: string,
  ) => {
    setIsRespondingToRequest(true);
    try {
      const payload = {
        requestId,
        action: "ACCEPTED" as const,
        role,
        category,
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

  const filteredMembers = useMemo(() => {
    return teamMembers.filter((member) => {
      const matchesSearch =
        searchQuery === "" ||
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.roleDisplay?.toLowerCase() || "").includes(
          searchQuery.toLowerCase(),
        );
      return matchesSearch;
    });
  }, [teamMembers, searchQuery]);

  const filteredDepartmentMembers = useMemo(() => {
    if (!selectedDepartment) return [];
    return selectedDepartment.members.filter((member) => {
      const matchesSearch =
        searchQuery === "" ||
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.roleDisplay?.toLowerCase() || "").includes(
          searchQuery.toLowerCase(),
        );
      return matchesSearch;
    });
  }, [selectedDepartment, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-semibold"
            style={{ color: colors.textPrimary }}
          >
            Team
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
            {displayMode === "list"
              ? "View and manage all team members"
              : "Explore your organization hierarchy"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ViewToggle
            displayMode={displayMode}
            setDisplayMode={setDisplayMode}
          />
          <button
            onClick={() => setShowInviteModal(true)}
            className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
            style={{ background: colors.gradientPrimary, color: "white" }}
          >
            <UserPlus size={18} />
            <span className="hidden sm:inline">Invite Member</span>
          </button>
        </div>
      </div>

      {displayMode === "tree" && <BreadcrumbNav breadcrumbs={breadcrumbs} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {displayMode === "list" ? (
            <ListView
              loadingMembers={loadingMembers}
              membersError={membersError}
              filteredMembers={filteredMembers}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              listSubMode={listSubMode}
              setListSubMode={setListSubMode}
              departments={departments}
              setDisplayMode={setDisplayMode}
              setSelectedDepartment={setSelectedDepartment}
              setSelectedMember={setSelectedMember}
              setCurrentView={setCurrentView}
              setBreadcrumbs={setBreadcrumbs}
              navigateToDepartments={navigateToDepartments}
              navigateToDepartment={navigateToDepartment}
              onOpenPerformanceDashboard={handleOpenPerformanceDashboard}
            />
          ) : (
            <>
              {currentView === "departments" && (
                <TreeDepartmentsView
                  loadingMembers={loadingMembers}
                  membersError={membersError}
                  departments={departments}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  setShowInviteModal={setShowInviteModal}
                  navigateToDepartment={navigateToDepartment}
                />
              )}
              {currentView === "department-members" && selectedDepartment && (
                <TreeDepartmentMembersView
                  loadingMembers={loadingMembers}
                  selectedDepartment={selectedDepartment}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filteredDepartmentMembers={filteredDepartmentMembers}
                  navigateToDepartments={navigateToDepartments}
                  navigateToMemberDashboard={() => {}}
                  onOpenPerformanceDashboard={handleOpenPerformanceDashboard}
                />
              )}
              {currentView === "member-dashboard" &&
                selectedMember &&
                selectedDepartment && (
                  <TreeMemberDashboardView
                    selectedMember={selectedMember}
                    selectedDepartment={selectedDepartment}
                    navigateToDepartment={navigateToDepartment}
                  />
                )}
            </>
          )}
        </div>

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

      <AnimatePresence>
        {showRequestModal && selectedRequest && (
          <JoinRequestModal
            request={selectedRequest}
            onClose={() => setShowRequestModal(false)}
            onAccept={handleAcceptRequest}
            onReject={handleRejectRequest}
            isResponding={isRespondingToRequest}
          />
        )}
      </AnimatePresence>

      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        projectId={projectId}
      />

      <AnimatePresence>
        {showPerformanceDashboard &&
          selectedMemberForDashboard &&
          selectedDepartmentForDashboard && (
            <MemberPerformanceDashboard
              member={selectedMemberForDashboard}
              department={selectedDepartmentForDashboard}
              onClose={() => {
                setShowPerformanceDashboard(false);
                setSelectedMemberForDashboard(null);
                setSelectedDepartmentForDashboard(null);
              }}
            />
          )}
      </AnimatePresence>
    </div>
  );
};

export default TeamTab;
