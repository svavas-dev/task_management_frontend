import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  useNavigate,
  useParams,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { EventService } from "@/services/event.service";
import { StudentProfileService } from "@/services/studentProfile.service";
import { RoleVacancyInviteModal } from "@/components/RoleVacancyInviteModal";
import { CandidateProfileModal } from "@/components/CandidateProfileModal";
import { FacultyProfileModal } from "@/components/FacultyProfileModal";
import { Event, Team, QAThread } from "@/types";
import Layout from "@/components/layout";
import { toast } from "@/utils/toast";
import {
  Users,
  Layers,
  MessageSquare,
  Check,
  UserPlus,
  Send,
  HelpCircle,
  Plus,
  X,
  ArrowRight,
  UserCheck,
  Search,
  ShieldCheck,
  Target,
  FileText,
  CheckSquare,
  GraduationCap,
  Rocket,
  HeartHandshake,
  AlertTriangle,
  CheckCheck,
  Compass,
  RefreshCw,
  Mail,
  FolderOpen,
  ChevronRight,
  Clock,
  Bell,
  Pin,
  Paperclip,
  ExternalLink,
  Lock,
  Briefcase,
  Edit3,
  Loader2,
  Trash2,
  Award,
  Github,
  Video,
  CheckCircle2,
  LayoutGrid,
  SlidersHorizontal,
  ArrowUpDown,
  Building2,
  LogOut,
  AlertOctagon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  subscribeRealtimeEvent,
  emitRealtimeEvent,
  connectLiveStream,
} from "@/utils/realtimeSync";
import LeaderTasksTab from "@/pages/ProjectLeader/Dashboard/TasksTab/index";
import TeamMemberDashboard from "@/pages/ProjectMember/Dashboard/index";
import { ProblemEnquiryCanvas } from "@/components/ProblemEnquiryCanvas";
import NoticeBoardView from "@/components/NoticeBoard/NoticeBoardView";
import SubmissionsFeedbackTab from "@/components/SubmissionsFeedback/SubmissionsFeedbackTab";
import { DisqualifiedEventOverlay } from "@/components/DisqualifiedEventOverlay";

const isFemaleGender = (val: any) => {
  if (!val) return false;
  const s = String(val).trim().toUpperCase();
  return (
    s === "FEMALE" ||
    s === "F" ||
    s === "WOMAN" ||
    s === "GIRL" ||
    s.startsWith("SHE")
  );
};

const ParticipantDashboard: React.FC = () => {
  const auth = useAuth();
  const user: any = auth.user;
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  // Loading & Charter Creation States
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isJoiningTeam, setIsJoiningTeam] = useState<boolean>(false);

  // Student Profile State
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [freeAgents, setFreeAgents] = useState<any[]>([]);
  const [matchmakerSubTab, setMatchmakerSubTab] = useState<
    "teams" | "free_agents"
  >("free_agents");
  const [matchmakerSearch, setMatchmakerSearch] = useState<string>("");

  const [activeTab, _setActiveTab] = useState<
    "team" | "matchmaker" | "qa" | "settings"
  >("team");
  const [_events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const isMentorUser = useMemo(() => {
    const role = (user?.role || "").toLowerCase();
    const eventRole = ((selectedEvent as any)?.role || "").toLowerCase();
    return Boolean(
      role.includes("mentor") ||
      role.includes("faculty") ||
      role.includes("advisor") ||
      role.includes("coordinator") ||
      role === "organizer_admin" ||
      role === "org_admin" ||
      role === "industry_expert" ||
      role.includes("judge") ||
      role.includes("evaluator") ||
      Boolean(user?.mentor_type) ||
      auth.isMentorOrAdvisor ||
      auth.activeView === "mentor" ||
      eventRole.includes("mentor") ||
      eventRole.includes("faculty") ||
      eventRole.includes("advisor") ||
      eventRole.includes("expert") ||
      eventRole.includes("judge") ||
      eventRole.includes("evaluator") ||
      localStorage.getItem("activeView") === "mentor",
    );
  }, [
    user?.role,
    user?.mentor_type,
    (selectedEvent as any)?.role,
    auth.isMentorOrAdvisor,
    auth.activeView,
  ]);
  const location = useLocation();
  const lastSyncTimeRef = useRef<number>(0);

  const [team, setTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [teamApplicants, setTeamApplicants] = useState<any[]>([]);
  const [showTeamSizeActionModal, setShowTeamSizeActionModal] =
    useState<boolean>(false);
  const [memberToDelete, setMemberToDelete] = useState<any | null>(null);
  const [isDeletingMember, setIsDeletingMember] = useState<boolean>(false);
  const [isRemovingMentorModalOpen, setIsRemovingMentorModalOpen] =
    useState<boolean>(false);
  const [isRemovingMentor, setIsRemovingMentor] = useState<boolean>(false);
  const [userTeams, setUserTeams] = useState<any[]>([]);
  const [isLeaveTeamModalOpen, setIsLeaveTeamModalOpen] = useState<boolean>(false);
  const [leaveReason, setLeaveReason] = useState<string>("");
  const [leaveReplacementLeaderId, setLeaveReplacementLeaderId] = useState<string>("");
  const [isLeavingTeam, setIsLeavingTeam] = useState<boolean>(false);

  // TEAM FORMATION & ONBOARDING CRITERIA STATES
  const [selectedPS, setSelectedPS] = useState<any | null>(null);
  const [onboardedMentor, setOnboardedMentor] = useState<any | null>(null);
  const [facultyMentorEmail, setFacultyMentorEmail] = useState("");
  const [facultyMentorName, setFacultyMentorName] = useState("");

  const [selectedCandidateForModal, setSelectedCandidateForModal] = useState<
    any | null
  >(null);
  const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);
  const [selectedFacultyForModal, setSelectedFacultyForModal] = useState<
    any | null
  >(null);
  const [isFacultyModalOpen, setIsFacultyModalOpen] = useState(false);
  const [prefillInviteCandidate, setPrefillInviteCandidate] = useState<
    any | null
  >(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const isMentorMember = (m: any) => {
    if (!m) return false;
    // The team leader is a student competitor, NEVER a mentor!
    if (
      m.is_leader ||
      m.role === "team_leader" ||
      m.role === "leader" ||
      m.role === "TEAM_LEADER" ||
      (team?.leader_id &&
        (m.iam_user_id === team.leader_id ||
          m.user_id === team.leader_id ||
          m.User?.id === team.leader_id ||
          m.id === team.leader_id)) ||
      (team?.leader_iam_id &&
        (m.iam_user_id === team.leader_iam_id ||
          m.user_id === team.leader_iam_id ||
          m.User?.id === team.leader_iam_id)) ||
      (team?.created_by &&
        (m.iam_user_id === team.created_by ||
          m.user_id === team.created_by ||
          m.User?.id === team.created_by))
    ) {
      return false;
    }
    return (
      m.role === "mentor" ||
      m.role === "advisor" ||
      m.role === "faculty_mentor" ||
      m.role === "industry_expert" ||
      m.role === "industry_mentor" ||
      m.User?.role === "faculty" ||
      m.User?.role === "mentor" ||
      m.User?.role === "industry_expert" ||
      m.User?.role === "industry_mentor" ||
      Boolean(m.User?.mentor_type) ||
      Boolean(m.mentor_type) ||
      (team?.mentor_id &&
        (m.iam_user_id === team.mentor_id ||
          m.User?.id === team.mentor_id ||
          m.user_id === team.mentor_id)) ||
      (team?.mentor_email &&
        m.User?.email &&
        m.User.email.toLowerCase() === team.mentor_email.toLowerCase())
    );
  };

  const isCurrentUserLeader = useMemo(() => {
    if (!team) return false;
    if (user?.role === "team_leader") return true;
    const currentUserId = user?.id;
    const currentUserEmail = (user?.email || "").trim().toLowerCase();

    // 1. Check direct team attribution
    if (
      currentUserId &&
      (team.project_profile_assigned_to === currentUserId ||
        (team as any).leader_id === currentUserId ||
        (team as any).leader_iam_id === currentUserId ||
        (team as any).created_by === currentUserId ||
        (team as any).meta_data?.leader_id === currentUserId ||
        (team as any).meta_data?.leader_iam_id === currentUserId)
    ) {
      return true;
    }

    if (
      currentUserEmail &&
      ((team as any).leader_email?.toLowerCase() === currentUserEmail ||
        (team as any).meta_data?.leader_email?.toLowerCase() ===
          currentUserEmail)
    ) {
      return true;
    }

    // 2. Check if user sent any invitations for this team
    if (currentUserId && Array.isArray((team as any).TeamInvitations)) {
      if (
        (team as any).TeamInvitations.some(
          (inv: any) => inv.inviter_id === currentUserId,
        )
      ) {
        return true;
      }
    }

    // 3. Check TeamMember entry
    const currentMember = teamMembers.find(
      (m: any) =>
        (currentUserId &&
          (m.iam_user_id === currentUserId ||
            m.user_id === currentUserId ||
            m.User?.id === currentUserId)) ||
        (m.User?.email &&
          currentUserEmail &&
          m.User.email.toLowerCase() === currentUserEmail),
    );
    return Boolean(
      currentMember?.is_leader ||
      currentMember?.role === "leader" ||
      currentMember?.role === "team_leader" ||
      currentMember?.role === "TEAM_LEADER",
    );
  }, [team, user?.id, user?.role, user?.email, teamMembers]);

  // Ensure all team members have resolved display names and the leader is explicitly included
  const allTeamMembers = useMemo(() => {
    if (!team) return teamMembers;

    const currentUserId = user?.id;
    const currentUserEmail = (user?.email || "").trim().toLowerCase();

    // Enrich teamMembers with freeAgents or teamApplicants if names are missing
    const enrichedMembers = (teamMembers || []).map((m: any) => {
      const mId = String(m.iam_user_id || m.user_id || m.User?.id || m.id || "")
        .toLowerCase()
        .replace(/^leader-/, "");
      const mEmail = (m.User?.email || m.email || "").trim().toLowerCase();
      const isThisMemberCurrentUser = Boolean(
        (currentUserId &&
          (m.iam_user_id === currentUserId ||
            m.user_id === currentUserId ||
            m.User?.id === currentUserId)) ||
        (currentUserEmail && mEmail === currentUserEmail),
      );

      const isLeaderMember = Boolean(
        m.is_leader ||
        m.role === "team_leader" ||
        m.role === "leader" ||
        m.role === "TEAM_LEADER" ||
        (isCurrentUserLeader && isThisMemberCurrentUser) ||
        (team.project_profile_assigned_to &&
          (m.iam_user_id === team.project_profile_assigned_to ||
            m.User?.id === team.project_profile_assigned_to)) ||
        ((team as any).meta_data?.leader_id &&
          (m.iam_user_id === (team as any).meta_data.leader_id ||
            m.User?.id === (team as any).meta_data.leader_id)),
      );

      const matchAgent = (freeAgents || []).find(
        (a: any) =>
          String(a.id || a.iam_user_id || "").toLowerCase() === mId ||
          (mEmail && a.email && a.email.toLowerCase() === mEmail),
      );
      const matchApp = (teamApplicants || []).find(
        (app: any) => String(app.user_id || app.id || "").toLowerCase() === mId,
      );

      const resolvedDisplayName =
        m.display_name ||
        m.name ||
        m.displayName ||
        m.User?.display_name ||
        m.User?.name ||
        m.User?.displayName ||
        matchAgent?.display_name ||
        matchAgent?.name ||
        matchAgent?.username ||
        matchApp?.applicant_name ||
        matchApp?.name ||
        (isThisMemberCurrentUser ? user?.display_name || user?.name : null) ||
        (mEmail ? mEmail.split("@")[0] : null);

      return {
        ...m,
        id: String(
          m.id || m.iam_user_id || m.user_id || m.User?.id || "",
        ).replace(/^leader-/, ""),
        team_member_id: m.team_member_id || m.id,
        invitation_id: m.invitation_id,
        display_name:
          resolvedDisplayName ||
          m.display_name ||
          (isLeaderMember ? "Team Leader" : "Team Member"),
        name:
          resolvedDisplayName ||
          m.name ||
          (isLeaderMember ? "Team Leader" : "Team Member"),
        email: m.User?.email || m.email || "",
        is_leader: isLeaderMember,
        role: isLeaderMember ? "team_leader" : m.role || "member",
        User: {
          ...(m.User || {}),
          id: String(
            m.iam_user_id || m.user_id || m.User?.id || m.id || "",
          ).replace(/^leader-/, ""),
          display_name:
            resolvedDisplayName ||
            m.User?.display_name ||
            (isLeaderMember ? "Team Leader" : "Team Member"),
          name:
            resolvedDisplayName ||
            m.User?.name ||
            (isLeaderMember ? "Team Leader" : "Team Member"),
          email: m.User?.email || m.email || "",
        },
      };
    });

    const hasLeader = enrichedMembers.some((m: any) => m.is_leader);

    if (hasLeader) {
      return enrichedMembers;
    }

    const leaderUser =
      (team as any).Leader ||
      (team as any).leader ||
      (team as any).User ||
      (isCurrentUserLeader ? user : null);
    const rawLeaderId = String(
      team.project_profile_assigned_to ||
        (team as any).leader_id ||
        (team as any).leader_iam_id ||
        (team as any).created_by ||
        leaderUser?.id ||
        user?.id ||
        "lead",
    ).replace(/^leader-/, "");
    const leaderDisplayName =
      leaderUser?.display_name ||
      leaderUser?.name ||
      (team as any).leader_name ||
      user?.display_name ||
      user?.name ||
      "Team Leader";
    const leaderEmail =
      leaderUser?.email || (team as any).leader_email || user?.email || "";
    const leaderMember = {
      id: rawLeaderId,
      iam_user_id: rawLeaderId,
      user_id: rawLeaderId,
      name: leaderDisplayName,
      display_name: leaderDisplayName,
      is_leader: true,
      role: "team_leader",
      User: {
        id: rawLeaderId,
        name: leaderDisplayName,
        display_name: leaderDisplayName,
        email: leaderEmail,
        gender: leaderUser?.gender || user?.gender || "",
      },
    };
    return [leaderMember, ...enrichedMembers];
  }, [
    team,
    teamMembers,
    freeAgents,
    teamApplicants,
    isCurrentUserLeader,
    user,
  ]);

  const otherEligibleLeaders = useMemo(() => {
    return (teamMembers || []).filter((m: any) => {
      const isMe =
        (user?.id && (m.iam_user_id === user.id || m.user_id === user.id || m.User?.id === user.id || m.id === user.id)) ||
        (user?.email && m.User?.email && m.User.email.toLowerCase() === user.email.toLowerCase());
      const isMentor = isMentorMember(m);
      return !isMe && !isMentor && !m.is_leader && m.role !== "team_leader" && m.role !== "leader";
    });
  }, [teamMembers, user]);

  const [eventChallenges, setEventChallenges] = useState<any[]>([]);
  const [matchmakerList, setMatchmakerList] = useState<any[]>([]);
  const [incompleteTeams, setIncompleteTeams] = useState<any[]>([]);
  const [jobPostsList, setJobPostsList] = useState<any[]>([]);
  const [facultyMentorsList, setFacultyMentorsList] = useState<any[]>([]);
  const [threads, setThreads] = useState<QAThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<QAThread | null>(null);
  const [qaCategoryFilter, setQaCategoryFilter] = useState<string>("All");
  const [qaSearchQuery, setQaSearchQuery] = useState<string>("");

  const [searchParams, setSearchParams] = useSearchParams();

  // 5 STREAMLINED HACKATHON WORKSPACE TABS WITH URL PERSISTENCE
  type WorkspaceSubTabType =
    | "tasks"
    | "problem_canvas"
    | "submissions_feedback"
    | "discussions"
    | "notice_board";

  const getSubTabFromUrl = (params: URLSearchParams): WorkspaceSubTabType => {
    const rawTab = params.get("tab");
    if (!rawTab) return "tasks";
    if (rawTab === "problem_canvas" || rawTab === "canvas")
      return "problem_canvas";
    if (rawTab === "submissions_feedback" || rawTab === "submissions")
      return "submissions_feedback";
    if (rawTab === "discussions") return "discussions";
    if (rawTab === "notice_board" || rawTab === "notice") return "notice_board";
    return "tasks";
  };

  const [workspaceSubTab, setWorkspaceSubTabState] =
    useState<WorkspaceSubTabType>(() => getSubTabFromUrl(searchParams));

  const setWorkspaceSubTab = (newTab: WorkspaceSubTabType) => {
    setWorkspaceSubTabState(newTab);
    const updated = new URLSearchParams(searchParams);
    updated.set("tab", newTab);
    setSearchParams(updated, { replace: true });
  };

  // Sync state if URL query param changes externally or on browser back/forward
  useEffect(() => {
    const tabFromUrl = getSubTabFromUrl(searchParams);
    if (tabFromUrl !== workspaceSubTab) {
      setWorkspaceSubTabState(tabFromUrl);
    }
  }, [searchParams]);

  // Team & Mentor Discussions State (Scoped by team_id primary key)
  const [teamDiscussions, setTeamDiscussions] = useState<any[]>([]);
  const [isDiscussionsLoading, setIsDiscussionsLoading] =
    useState<boolean>(false);
  const [newDiscussionText, setNewDiscussionText] = useState<string>("");
  const [isSendingDiscussion, setIsSendingDiscussion] =
    useState<boolean>(false);
  const discussionBottomRef = React.useRef<HTMLDivElement>(null);

  // Choice Page / Join Team State
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [joinChoiceTab, setJoinChoiceTab] = useState<"code" | "browse">("code");

  // MENTOR ALLOTTED PROJECTS, ACTIVE PROJECTS & INVITATIONS STATE
  const [mentoredProjects, setMentoredProjects] = useState<any[]>([]);
  const [activeProjects, setActiveProjects] = useState<any[]>([]);
  const [mentorInvitations, setMentorInvitations] = useState<any[]>([]);
  const [_teamMentorRequests, setTeamMentorRequests] = useState<any[]>([]);
  const [isInvitationsModalOpen, setIsInvitationsModalOpen] =
    useState<boolean>(false);
  const [isFetchingInvites, setIsFetchingInvites] = useState<boolean>(false);

  const [_projectProfile, setProjectProfile] = useState<{
    project_title: string;
    project_description: string;
    technical_stack: string[];
    required_roles: any[];
    responsibilities: string;
    project_profile_status: "draft" | "assigned_to_leader" | "active";
    challenge?: any;
    team_members?: any[];
  }>({
    project_title: "",
    project_description: "",
    technical_stack: [],
    required_roles: [],
    responsibilities: "",
    project_profile_status: "draft",
  });
  const [selectedCandidateModal, setSelectedCandidateModal] = useState<
    any | null
  >(null);
  const [isAddingRoleModal, setIsAddingRoleModal] = useState<boolean>(false);
  const [newRoleTitle, setNewRoleTitle] = useState<string>("");
  const [newRoleDescription, setNewRoleDescription] = useState<string>("");
  const [newRoleSkills, setNewRoleSkills] = useState<string>("");
  const [newRoleResponsibilities, setNewRoleResponsibilities] =
    useState<string>("");
  const [newRoleCount, setNewRoleCount] = useState<number>(1);

  const [selectedTeamModal, setSelectedTeamModal] = useState<any | null>(null);

  // MENTOR HUB STATE ('overview' | 'notices') WITH URL ROUTING (Unified Overview + Corkboard Notices)
  const mentorTab: "overview" | "notices" =
    searchParams.get("tab") === "notices" ? "notices" : "overview";
  const setMentorTab = (tab: "overview" | "notices") => {
    const updated = new URLSearchParams(searchParams);
    updated.set("tab", tab);
    setSearchParams(updated, { replace: true });
  };

  // Mentor Evaluations & Allocated Teams State
  const [mentorAllocatedData, setMentorAllocatedData] = useState<any | null>(null);
  const [isLoadingAllocated, setIsLoadingAllocated] = useState<boolean>(false);

  // Matrix, Search, Sort & Organization Controls for Overview
  const [mentorSearchQuery, setMentorSearchQuery] = useState<string>("");
  const [mentorSortBy, setMentorSortBy] = useState<"ps_asc" | "team_asc" | "category_asc" | "theme_asc" | "created_desc" | "eval_status">("ps_asc");
  const [mentorGroupBy, setMentorGroupBy] = useState<"grid" | "problem_statement" | "category" | "theme" | "status">("grid");
  const [mentorRoleFilter, setMentorRoleFilter] = useState<"all" | "mentored" | "evaluated" | "both" | "pending_eval">("all");

  // Dual-Permission Modal State (When clicking a team where user is both mentor and evaluator)
  const [promptActionModalTeam, setPromptActionModalTeam] = useState<any | null>(null);

  // Interactive Scoring Modal State
  const [evaluatingTeamModal, setEvaluatingTeamModal] = useState<any | null>(null);
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({});
  const [evalComments, setEvalComments] = useState<string>("");
  const [evalStrengths, setEvalStrengths] = useState<string>("");
  const [evalImprovements, setEvalImprovements] = useState<string>("");
  const [isSubmittingEval, setIsSubmittingEval] = useState<boolean>(false);

  const fetchMentorAllocatedTeams = useCallback(async () => {
    const currentEvtId = eventId || selectedEvent?.id;
    if (!currentEvtId || !isMentorUser) return;
    try {
      setIsLoadingAllocated(true);
      const data = await EventService.getMentorAllocatedTeams(currentEvtId);
      if (data) {
        setMentorAllocatedData(data);
      }
    } catch (err) {
      console.warn("Failed to load mentor allocated teams:", err);
    } finally {
      setIsLoadingAllocated(false);
    }
  }, [eventId, selectedEvent?.id, isMentorUser]);

  useEffect(() => {
    fetchMentorAllocatedTeams();
  }, [fetchMentorAllocatedTeams]);

  const handleOpenEvaluationModal = (teamItem: any) => {
    setEvaluatingTeamModal(teamItem);
    const existing = teamItem.evaluation;
    if (existing?.scores) {
      setRubricScores(existing.scores);
    } else {
      const initialScores: Record<string, number> = {};
      const criteriaList = mentorAllocatedData?.rubric_template?.criteria || [
        { name: "Innovation & Problem Solving", max_score: 25 },
        { name: "Technical Execution & Architecture", max_score: 25 },
        { name: "Impact & Feasibility", max_score: 25 },
        { name: "UI / UX & Presentation", max_score: 25 },
      ];
      criteriaList.forEach((c: any) => {
        initialScores[c.name] = Math.round(Number(c.max_score || 25) * 0.7);
      });
      setRubricScores(initialScores);
    }
    setEvalComments(existing?.feedback_notes || existing?.comments || "");
    setEvalStrengths(existing?.strengths || "");
    setEvalImprovements(existing?.areas_for_improvement || "");
  };

  const handleScoreChange = (criterionName: string, value: number, maxScore: number) => {
    const clamped = isNaN(value) ? 0 : Math.max(0, Math.min(maxScore, value));
    setRubricScores((prev) => ({
      ...prev,
      [criterionName]: clamped,
    }));
  };

  const currentTotalScore = Object.values(rubricScores).reduce(
    (acc, v) => acc + (Number(v) || 0),
    0,
  );

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentEvtId = eventId || selectedEvent?.id;
    if (!currentEvtId || !evaluatingTeamModal) return;

    try {
      setIsSubmittingEval(true);
      await EventService.submitEvaluation(currentEvtId, {
        team_id: evaluatingTeamModal.id,
        scores: rubricScores,
        comments: evalComments,
        strengths: evalStrengths,
        areas_for_improvement: evalImprovements,
        stage: "Round 1",
      });
      toast.success(
        `Evaluation recorded successfully for ${evaluatingTeamModal.name}!`,
      );
      setEvaluatingTeamModal(null);
      await fetchMentorAllocatedTeams();
    } catch (err: any) {
      console.error("Failed to submit evaluation:", err);
      toast.error(err?.response?.data?.message || "Failed to submit evaluation");
    } finally {
      setIsSubmittingEval(false);
    }
  };

  const [eventNotices, setEventNotices] = useState<any[]>([]);
  const [isLoadingNotices, setIsLoadingNotices] = useState<boolean>(false);
  const [selectedNoticeModal, setSelectedNoticeModal] = useState<any | null>(
    null,
  );

  // Safe date and time formatters for notice board
  const formatNoticeDate = (item: any) => {
    if (!item) return "Recent";
    const raw = item.created_at || item.createdAt;
    if (!raw) return item.date || "Recent";
    const d = new Date(raw);
    return isNaN(d.getTime())
      ? item.date || "Recent"
      : d.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
  };

  const formatNoticeTime = (item: any) => {
    if (!item) return "";
    const raw = item.created_at || item.createdAt;
    if (!raw) return "";
    const d = new Date(raw);
    return isNaN(d.getTime())
      ? ""
      : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Fetch real event notices from backend
  const targetEvtId = eventId || selectedEvent?.id;
  useEffect(() => {
    if (!targetEvtId) return;
    let isMounted = true;
    const fetchNotices = async () => {
      setIsLoadingNotices(true);
      try {
        const notices = await EventService.getEventNotices(targetEvtId);
        if (isMounted) {
          setEventNotices(Array.isArray(notices) ? notices : []);
        }
      } catch (err) {
        console.warn("Failed to load event notices:", err);
        if (isMounted) setEventNotices([]);
      } finally {
        if (isMounted) setIsLoadingNotices(false);
      }
    };
    fetchNotices();
    return () => {
      isMounted = false;
    };
  }, [targetEvtId]);

  // Modal ESC key listener and background scroll freeze
  useEffect(() => {
    if (!selectedNoticeModal) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedNoticeModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow || "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedNoticeModal]);

  const handleFetchInvites = async (silent = false) => {
    const tokenParam = searchParams.get("inviteToken") || undefined;
    setIsFetchingInvites(true);
    try {
      let invs: any[] = [];
      if (selectedEvent?.id) {
        invs = await EventService.getMentorInvitationsForEvent(
          selectedEvent.id,
          tokenParam,
        );
      } else {
        invs = await EventService.getMentorInvitations(tokenParam);
      }
      setMentorInvitations(invs || []);
      if (!silent) {
        if (invs && invs.length > 0) {
          toast.success(
            `Found ${invs.length} pending team/mentorship invitation(s)!`,
          );
        } else {
          toast("No pending invitations found.", { icon: "ℹ️" });
        }
      }
    } catch (err: any) {
      if (!silent) toast.error("Failed to fetch invitations");
    } finally {
      setIsFetchingInvites(false);
    }
  };

  // Auto-open invitations modal when arriving via email invite link or openInvites=true
  useEffect(() => {
    const hasInviteToken = searchParams.get("inviteToken");
    const hasOpenInvites = searchParams.get("openInvites") === "true";

    if (hasInviteToken || hasOpenInvites) {
      setIsInvitationsModalOpen(true);
      handleFetchInvites(true);
    }
  }, [searchParams, selectedEvent?.id]);

  const handleOpenInvitationsModal = () => {
    setIsInvitationsModalOpen(true);
    handleFetchInvites(true);
  };

  const handleAcceptInvitation = async (invitationId: string) => {
    try {
      const res = await EventService.respondToTeamInvitation(
        invitationId,
        "accept",
      );
      toast.success(
        res?.message || "Invitation accepted! You have joined the team.",
      );
      setIsInvitationsModalOpen(false);
      if (selectedEvent?.id) {
        const [mentored, active, invs, refreshedTeam, freshMyTeams] = await Promise.all([
          EventService.getMentoredProjectsForEvent(selectedEvent.id).catch(
            () => [],
          ),
          EventService.getActiveProjectsForEvent(selectedEvent.id).catch(
            () => [],
          ),
          EventService.getMentorInvitationsForEvent(selectedEvent.id).catch(
            () => [],
          ),
          EventService.getMyTeam(selectedEvent.id, searchParams.get("teamId") || undefined).catch(() => null),
          EventService.getMyTeams(selectedEvent.id).catch(() => []),
        ]);
        setMentoredProjects(mentored || []);
        setActiveProjects(active || []);
        setMentorInvitations(invs || []);
        if (Array.isArray(freshMyTeams)) {
          setUserTeams(freshMyTeams);
        }
        if (refreshedTeam) {
          setTeam(refreshedTeam);
          const resolvedMembers =
            refreshedTeam.TeamMembers ||
            (refreshedTeam as any).team_members ||
            (refreshedTeam as any).members ||
            [];
          setTeamMembers(resolvedMembers);
        } else {
          await handleSelectEvent(selectedEvent);
        }
      } else {
        await fetchRegisteredEvents();
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to accept invitation",
      );
    }
  };

  const handleDeclineInvitation = async (invitationId: string) => {
    try {
      await EventService.respondToTeamInvitation(invitationId, "decline");
      toast.success("Invitation declined.");
      if (selectedEvent?.id) {
        const invs = await EventService.getMentorInvitationsForEvent(
          selectedEvent.id,
        ).catch(() => []);
        setMentorInvitations(invs || []);
      } else {
        const invs = await EventService.getMentorInvitations().catch(() => []);
        setMentorInvitations(invs || []);
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to decline invitation",
      );
    }
  };

  const handleRespondToMentorRequest = async (
    requestId: string,
    action: "accept" | "decline",
  ) => {
    if (!team?.id) return;
    try {
      const res = await EventService.respondToTeamMentorRequest(
        team.id,
        requestId,
        action,
      );
      if (action === "accept") {
        toast.success(
          res?.message || "Faculty Mentor accepted and assigned to your team!",
        );
      } else {
        toast.success("Mentorship application declined.");
      }
      if (selectedEvent?.id) {
        const fresh = await EventService.getMyTeam(selectedEvent.id, team?.id || undefined);
        if (fresh) {
          setTeam(fresh);
          if (fresh.mentor_name || fresh.mentor_id) {
            setOnboardedMentor({
              name: fresh.mentor_name || "Faculty Mentor",
              email: fresh.mentor_email,
              title: "Faculty Mentor",
            });
          }
        }
      }
      if (team?.id) {
        const freshReqs = await EventService.getTeamMentorRequests(
          team.id,
        ).catch(() => []);
        setTeamMentorRequests(freshReqs || []);
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          `Failed to ${action} mentorship request`,
      );
    }
  };

  const [isProcessingApplicant, setIsProcessingApplicant] = useState<
    string | null
  >(null);
  const [acceptingApplicantModal, setAcceptingApplicantModal] = useState<
    any | null
  >(null);
  const [assignedRoleInput, setAssignedRoleInput] = useState<string>("");

  const handleRespondCandidateApplication = async (
    applicationId: string,
    action: "accept" | "reject",
    assignedRole?: string,
  ) => {
    if (!selectedEvent?.id || !team?.id) return;
    if (!isCurrentUserLeader) {
      toast.error(
        "Only the team leader has permission to accept or decline candidate applications.",
      );
      return;
    }
    setIsProcessingApplicant(applicationId);
    try {
      await EventService.respondToTeamApplication(
        selectedEvent.id,
        team.id,
        applicationId,
        action,
        assignedRole,
      );
      toast.success(
        action === "accept"
          ? `Candidate accepted${assignedRole ? ` as ${assignedRole}` : ""} into team roster!`
          : "Candidate application declined.",
      );

      // Optimistic update
      setTeamApplicants((prev) =>
        prev.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                status: action === "accept" ? "accepted" : "rejected",
                role_title: assignedRole || a.role_title,
              }
            : a,
        ),
      );

      // Re-fetch fresh team to update members and re-evaluate constraints
      const freshTeam = await EventService.getMyTeam(selectedEvent.id, team?.id || undefined);
      if (freshTeam) {
        setTeam(freshTeam);
        const resolvedMembers =
          freshTeam.TeamMembers || (freshTeam as any).team_members || [];
        setTeamMembers(resolvedMembers);
        let resolvedMeta: any = freshTeam.meta_data;
        if (typeof resolvedMeta === "string") {
          try {
            resolvedMeta = JSON.parse(resolvedMeta);
          } catch {}
        }
        if (Array.isArray(resolvedMeta?.applications)) {
          setTeamApplicants(resolvedMeta.applications);
        }
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          `Failed to ${action} candidate application`,
      );
    } finally {
      setIsProcessingApplicant(null);
    }
  };

  const renderAssignRoleModal = () => {
    if (!acceptingApplicantModal) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
        <div className="w-full max-w-md bg-white rounded-3xl border-2 border-[#E8DFD1] shadow-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-stone-900">
                  Assign Role to Candidate
                </h3>
                <p className="text-[11px] text-stone-500 font-medium">
                  Accepting{" "}
                  {acceptingApplicantModal.applicant_name ||
                    acceptingApplicantModal.name ||
                    "Candidate"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAcceptingApplicantModal(null)}
              className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-black text-stone-800 block mb-1">
                Designated Role in Team{" "}
                <span className="text-amber-700">*</span>
              </label>
              <input
                type="text"
                value={assignedRoleInput}
                onChange={(e) => setAssignedRoleInput(e.target.value)}
                placeholder="e.g. Frontend Developer, ML Engineer, UI/UX"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-stone-900 font-bold text-xs focus:ring-2 focus:ring-[#1B4332] focus:border-transparent outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 block">
                Role Suggestions
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Frontend Developer",
                  "Backend Developer",
                  "Full-Stack Developer",
                  "AI / ML Specialist",
                  "UI / UX Designer",
                  "Mobile App Developer",
                  "QA & DevOps Engineer",
                ].map((rolePreset) => (
                  <button
                    key={rolePreset}
                    type="button"
                    onClick={() => setAssignedRoleInput(rolePreset)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                      assignedRoleInput.toLowerCase() ===
                      rolePreset.toLowerCase()
                        ? "bg-[#1B4332] text-white border-[#1B4332]"
                        : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                    }`}
                  >
                    {rolePreset}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                This role will be assigned to their member profile in your team
                roster and used for task delegation and hackathon submissions.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setAcceptingApplicantModal(null)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={
                !assignedRoleInput.trim() ||
                isProcessingApplicant === acceptingApplicantModal.id
              }
              onClick={async () => {
                const appId = acceptingApplicantModal.id;
                const roleToAssign = assignedRoleInput.trim();
                setAcceptingApplicantModal(null);
                await handleRespondCandidateApplication(
                  appId,
                  "accept",
                  roleToAssign,
                );
              }}
              className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {isProcessingApplicant === acceptingApplicantModal.id ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Accepting...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirm & Join Team</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (
      !selectedTeamModal &&
      !selectedCandidateModal &&
      !isAddingRoleModal &&
      !isInvitationsModalOpen
    )
      return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedTeamModal(null);
        setSelectedCandidateModal(null);
        setIsAddingRoleModal(false);
        setIsInvitationsModalOpen(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    selectedTeamModal,
    selectedCandidateModal,
    isAddingRoleModal,
    isInvitationsModalOpen,
  ]);

  const handleAddRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleTitle.trim()) {
      toast.error("Please enter a role title");
      return;
    }
    const roleItem = {
      id: "role_" + Date.now(),
      title: newRoleTitle.trim(),
      description: newRoleDescription.trim(),
      skills: newRoleSkills
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
      responsibilities: newRoleResponsibilities.trim(),
      count: Number(newRoleCount) || 1,
      status: "open",
    };
    setProjectProfile((prev) => ({
      ...prev,
      required_roles: [...prev.required_roles, roleItem],
    }));
    setNewRoleTitle("");
    setNewRoleDescription("");
    setNewRoleSkills("");
    setNewRoleResponsibilities("");
    setNewRoleCount(1);
    setIsAddingRoleModal(false);
    toast.success("Required role added to Project Profile");
  };

  const handleOnboardFacultyMentor = async (fac: any) => {
    if (!fac?.email) {
      toast.error("Faculty mentor email address is required.");
      return;
    }
    try {
      let targetTeam = team;
      if (!targetTeam?.id && selectedEvent?.id) {
        targetTeam = await EventService.getMyTeam(selectedEvent.id, searchParams.get("teamId") || undefined);
        if (targetTeam) setTeam(targetTeam);
      }

      if (!targetTeam?.id) {
        toast.error(
          "You must belong to a registered team in this event to invite a mentor.",
        );
        return;
      }

      const mentorName =
        fac.display_name || fac.name || fac.email.split("@")[0];

      await EventService.sendMentorInvite(selectedEvent?.id || "", {
        teamId: targetTeam.id,
        mentorEmail: fac.email,
        mentorName: mentorName,
        message: `Team "${targetTeam.name || "our team"}" has invited you as their Faculty Advisor for ${selectedEvent?.name || "this hackathon"}.`,
      });

      // Update team state to 'invited' (Awaiting faculty acceptance)
      setTeam({
        ...targetTeam,
        mentor_status: "invited",
        mentor_name: mentorName,
        mentor_email: fac.email,
        mentor_invitation: {
          status: "pending",
          email: fac.email,
          name: mentorName,
          role: "mentor",
        },
      });
      // Do NOT setOnboardedMentor here, because they are only assigned when they accept!
      setOnboardedMentor(null);
      setIsFacultyModalOpen(false);
      emitRealtimeEvent({
        type: "mentor:invited",
        eventId: selectedEvent?.id,
        teamId: targetTeam.id,
        mentorEmail: fac.email,
        mentorName: mentorName,
      });
      toast.success(
        `Mentorship invitation dispatched to ${mentorName}! Awaiting faculty acceptance.`,
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Failed to send mentorship invitation";
      toast.error(msg);
    }
  };

  const handleSelectEvent = async (event: Event) => {
    setSelectedEvent(event);

    setTeam(null);
    setTeamMembers([]);
    setEventChallenges([]);
    setMatchmakerList([]);
    setIncompleteTeams([]);
    setJobPostsList([]);
    setFacultyMentorsList([]);
    setThreads([]);
    setSelectedThread(null);

    try {
      const [
        fullEvent,
        challenges,
        ths,
        matcher,
        agentList,
        liveTeam,
        faculties,
        incTeams,
        jobs,
        mentoredProjs,
        activeProjs,
        invs,
        myTeamsList,
      ] = await Promise.all([
        EventService.getEventDetails(event.id).catch(() => null),
        EventService.getChallenges(event.id).catch(() => []),
        EventService.getThreads(event.id).catch(() => []),
        EventService.getMatchmakerList(event.id).catch(() => []),
        StudentProfileService.getFreeAgents(event.id).catch(() => []),
        EventService.getMyTeam(event.id, searchParams.get("teamId") || undefined).catch(() => null),
        StudentProfileService.getFacultyMentors(event.id).catch(() => []),
        StudentProfileService.getIncompleteTeams(event.id).catch(() => []),
        StudentProfileService.getJobPosts({ event_id: event.id }).catch(
          () => [],
        ),
        EventService.getMentoredProjectsForEvent(event.id).catch(() => []),
        EventService.getActiveProjectsForEvent(event.id).catch(() => []),
        EventService.getMentorInvitationsForEvent(event.id).catch(() => []),
        EventService.getMyTeams(event.id).catch(() => []),
      ]);

      if (fullEvent) {
        let parsedGuidelines = fullEvent.guidelines;
        if (typeof parsedGuidelines === "string") {
          try {
            parsedGuidelines = JSON.parse(parsedGuidelines);
          } catch {}
        }
        let parsedRegFields = fullEvent.registration_fields;
        if (typeof parsedRegFields === "string") {
          try {
            parsedRegFields = JSON.parse(parsedRegFields);
          } catch {}
        }
        setSelectedEvent({
          ...event,
          ...fullEvent,
          role: (event as any)?.role || (fullEvent as any)?.role,
          guidelines: parsedGuidelines,
          registration_fields: parsedRegFields,
          min_team_size:
            parsedGuidelines?.min_team_size ?? (fullEvent as any).min_team_size,
          max_team_size:
            parsedGuidelines?.max_team_size ?? (fullEvent as any).max_team_size,
        });
      }

      const resolvedChallenges = challenges || [];
      setEventChallenges(resolvedChallenges);
      setThreads(ths || []);
      setMatchmakerList(matcher || []);

      const realCandidates = (agentList || []).filter(
        (u: any) =>
          u.role !== "mentor" &&
          u.role !== "faculty" &&
          u.role !== "industry_expert" &&
          u.role !== "industry_mentor" &&
          u.role !== "faculty_coordinator" &&
          !u.mentor_type,
      );
      const realMentors = (faculties || []).filter(
        (u: any) =>
          (u.role === "mentor" || u.role === "faculty") &&
          u.mentor_type !== "industry" &&
          u.mentor_type !== "industry_mentor" &&
          u.mentor_type !== "sthitih" &&
          u.role !== "industry_expert" &&
          u.role !== "industry_mentor" &&
          !u.company_name &&
          !u.company &&
          u.role !== "participant" &&
          u.role !== "student" &&
          u.role !== "faculty_coordinator" &&
          u.role !== "organization_admin" &&
          u.role !== "coordinator",
      );

      setFreeAgents(realCandidates);
      setFacultyMentorsList(realMentors);
      setIncompleteTeams(incTeams || []);
      setJobPostsList(jobs || []);
      setMentoredProjects(mentoredProjs || []);
      setActiveProjects(activeProjs || []);
      setMentorInvitations(invs || []);

      // In-app notification alert for pending team invitations
      if (invs && invs.length > 0 && !liveTeam) {
        toast(
          (t: any) => (
            <div className="flex items-center gap-3">
              <span className="text-lg">📬</span>
              <div className="text-xs">
                <p className="font-bold text-stone-900">
                  Pending Team Invitation{invs.length > 1 ? "s" : ""}
                </p>
                <p className="text-stone-600">
                  You have {invs.length} team invitation
                  {invs.length > 1 ? "s" : ""} awaiting response.
                </p>
              </div>
              <button
                onClick={() => {
                  toast.dismiss(t.id);
                  setIsInvitationsModalOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#1B4332] text-white text-[11px] font-bold shrink-0 ml-1 cursor-pointer"
              >
                View
              </button>
            </div>
          ),
          { id: "pending-team-invitations", duration: 7000 },
        );
      }

      // Restore problem statement selection from DB (liveTeam.Challenge / challenge_id) or local/session storage
      let initialPs: any = null;
      if (liveTeam?.Challenge) {
        initialPs = liveTeam.Challenge;
      } else if (liveTeam?.challenge_id) {
        initialPs =
          resolvedChallenges.find((c: any) => c.id === liveTeam.challenge_id) ||
          null;
      }

      if (!initialPs && typeof window !== "undefined" && event?.id) {
        try {
          const stored =
            localStorage.getItem(`selected_ps_${event.id}`) ||
            sessionStorage.getItem(`selected_ps_${event.id}`);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed) {
              initialPs = parsed;
            }
          }
        } catch {}
      }

      if (initialPs) {
        setSelectedPS(initialPs);
        // Auto-sync problem statement selection to the database if not yet saved on team
        if (
          liveTeam?.id &&
          (!liveTeam.project_title ||
            !liveTeam.challenge_id ||
            !liveTeam.Challenge)
        ) {
          EventService.updateTeamProblemStatement(
            event.id,
            liveTeam.id,
            initialPs.id || initialPs.ps_id || "ps-selected",
            initialPs.title || initialPs.name || "Selected Problem Statement",
          ).catch(() => {});
        }
      }

      if (Array.isArray(myTeamsList)) {
        setUserTeams(myTeamsList);
      }

      if (liveTeam && (liveTeam.id || liveTeam.name)) {
        const resolvedPsTitle =
          initialPs?.title ||
          liveTeam.project_title ||
          liveTeam.Challenge?.title ||
          (liveTeam as any).ps_title;
        setTeam({
          ...liveTeam,
          project_title: resolvedPsTitle,
          ps_title: resolvedPsTitle,
          challenge_id: initialPs?.id || liveTeam.challenge_id,
        });
        const resolvedMembers =
          liveTeam.TeamMembers ||
          (liveTeam as any).team_members ||
          (liveTeam as any).members ||
          [];
        setTeamMembers(resolvedMembers);
        let resolvedMeta: any = liveTeam.meta_data;
        if (typeof resolvedMeta === "string") {
          try {
            resolvedMeta = JSON.parse(resolvedMeta);
          } catch {}
        }
        const rawApps = Array.isArray(resolvedMeta?.applications)
          ? resolvedMeta.applications
          : [];
        setTeamApplicants(rawApps);
        if (
          (liveTeam.mentor_status === "assigned" || liveTeam.mentor_id) &&
          (liveTeam.mentor || liveTeam.faculty_mentor || liveTeam.mentor_name)
        ) {
          setOnboardedMentor({
            name:
              liveTeam.mentor_name ||
              liveTeam.mentor?.name ||
              liveTeam.faculty_mentor ||
              "Faculty Advisor",
            email: liveTeam.mentor_email || liveTeam.mentor?.email,
            title: "Faculty Advisor",
          });
        } else {
          setOnboardedMentor(null);
        }
        if (liveTeam.id) {
          EventService.getTeamMentorRequests(liveTeam.id)
            .then((reqs) => setTeamMentorRequests(reqs || []))
            .catch(() => setTeamMentorRequests([]));
        } else {
          setTeamMentorRequests([]);
        }
      } else {
        setTeam(null);
        setTeamMembers([]);
        setOnboardedMentor(null);
        setTeamMentorRequests([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredFreeAgents = useMemo(() => {
    if (!matchmakerSearch.trim()) return freeAgents;
    const query = matchmakerSearch.toLowerCase();
    return freeAgents.filter((agent) => {
      const nameMatch = (agent.display_name || agent.username || "")
        .toLowerCase()
        .includes(query);
      const deptMatch = (agent.department || "").toLowerCase().includes(query);
      const instMatch = (agent.college_institution || "")
        .toLowerCase()
        .includes(query);
      const skillsMatch =
        Array.isArray(agent.technical_skills) &&
        agent.technical_skills.some((s: string) =>
          s.toLowerCase().includes(query),
        );
      return nameMatch || deptMatch || instMatch || skillsMatch;
    });
  }, [freeAgents, matchmakerSearch]);

  const filteredThreads = useMemo(() => {
    return threads.filter((th) => {
      const matchesCategory =
        qaCategoryFilter === "All" ||
        (th.category || "").toLowerCase() === qaCategoryFilter.toLowerCase();
      const matchesSearch =
        !qaSearchQuery.trim() ||
        (th.title || "").toLowerCase().includes(qaSearchQuery.toLowerCase()) ||
        (th.content || "").toLowerCase().includes(qaSearchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [threads, qaCategoryFilter, qaSearchQuery]);

  const [newThreadTitle, setNewThreadTitle] = useState("");
  const [newThreadContent, setNewThreadContent] = useState("");
  const [newThreadCat, setNewThreadCat] = useState("General");
  const [newReplyContent, setNewReplyContent] = useState("");

  // Settings State
  const [bio, setBio] = useState(user?.bio || "");
  const [skills, setSkills] = useState<string[]>(user?.skills || []);
  const [newSkill, setNewSkill] = useState("");
  const [gender, setGender] = useState(user?.gender || "");
  const [department, setDepartment] = useState(user?.department || "");
  const [academicYear, setAcademicYear] = useState(user?.academic_year || "");
  const [isMatchingVisible, setIsMatchingVisible] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Zero-Refresh Real-time Synchronization Engine (BroadcastChannel + SSE + Heartbeat)
  useEffect(() => {
    if (!selectedEvent?.id) return;
    const currentEventId = selectedEvent.id;

    // Helper to silently revalidate all dynamic event and team data in the background
    const syncEventData = async () => {
      // Throttle: ignore if last sync occurred within the last 5 seconds
      const now = Date.now();
      if (now - lastSyncTimeRef.current < 5000) {
        return;
      }
      lastSyncTimeRef.current = now;

      try {
        const [
          freshTeam,
          freshEventDetails,
          freshMentored,
          freshActive,
          freshInvs,
          freshMyTeams,
        ] = await Promise.all([
          EventService.getMyTeam(currentEventId, searchParams.get("teamId") || undefined).catch(() => null),
          EventService.getEventDetails(currentEventId).catch(() => null),
          EventService.getMentoredProjectsForEvent(currentEventId).catch(
            () => [],
          ),
          EventService.getActiveProjectsForEvent(currentEventId).catch(
            () => [],
          ),
          EventService.getMentorInvitationsForEvent(currentEventId).catch(
            () => [],
          ),
          EventService.getMyTeams(currentEventId).catch(() => []),
        ]);

        if (Array.isArray(freshMyTeams)) {
          setUserTeams(freshMyTeams);
        }

        if (freshEventDetails) {
          let parsedGuidelines = freshEventDetails.guidelines;
          if (typeof parsedGuidelines === "string") {
            try {
              parsedGuidelines = JSON.parse(parsedGuidelines);
            } catch {}
          }
          let parsedRegFields = freshEventDetails.registration_fields;
          if (typeof parsedRegFields === "string") {
            try {
              parsedRegFields = JSON.parse(parsedRegFields);
            } catch {}
          }
          setSelectedEvent((prev: any) => ({
            ...prev,
            ...freshEventDetails,
            role: prev?.role || freshEventDetails.role,
            guidelines: parsedGuidelines,
            registration_fields: parsedRegFields,
            min_team_size:
              parsedGuidelines?.min_team_size ??
              freshEventDetails.min_team_size,
            max_team_size:
              parsedGuidelines?.max_team_size ??
              freshEventDetails.max_team_size,
          }));
        }

        if (freshTeam) {
          setTeam(freshTeam);
          const resolvedMembers =
            freshTeam.TeamMembers ||
            (freshTeam as any).team_members ||
            (freshTeam as any).members ||
            [];
          setTeamMembers(resolvedMembers);
          let resolvedFreshMeta: any = freshTeam.meta_data;
          if (typeof resolvedFreshMeta === "string") {
            try {
              resolvedFreshMeta = JSON.parse(resolvedFreshMeta);
            } catch {}
          }
          const freshApps = Array.isArray(resolvedFreshMeta?.applications)
            ? resolvedFreshMeta.applications
            : [];
          setTeamApplicants(freshApps);
          if (
            (freshTeam.mentor_status === "assigned" || freshTeam.mentor_id) &&
            (freshTeam.mentor ||
              freshTeam.faculty_mentor ||
              freshTeam.mentor_name)
          ) {
            setOnboardedMentor({
              name:
                freshTeam.mentor_name ||
                freshTeam.mentor?.name ||
                freshTeam.faculty_mentor ||
                "Faculty Mentor",
              email: freshTeam.mentor_email || freshTeam.mentor?.email,
              title: "Faculty Mentor",
            });
          } else if (freshTeam.mentor_status === "invited") {
            setOnboardedMentor(null);
          }

          if (freshTeam.id) {
            const freshMentorReqs = await EventService.getTeamMentorRequests(
              freshTeam.id,
            ).catch(() => []);
            setTeamMentorRequests(freshMentorReqs || []);
          } else {
            setTeamMentorRequests([]);
          }
        } else {
          setTeamMentorRequests([]);
        }

        setMentoredProjects(freshMentored || []);
        setActiveProjects(freshActive || []);
        setMentorInvitations(freshInvs || []);
      } catch (err) {
        console.warn("Silent real-time re-sync error:", err);
      }
    };

    // Always revalidate immediately on route change or event switch
    syncEventData();

    // 1. Cross-tab BroadcastChannel listener (0ms instant cross-tab sync)
    const unsubRealtime = subscribeRealtimeEvent((event) => {
      if (event.eventId && event.eventId !== currentEventId) return;
      syncEventData();
    });

    // 2. Backend SSE live stream listener (instant cross-device sync)
    const disconnectSSE = connectLiveStream(currentEventId, (_remoteEvent) => {
      syncEventData();
    });

    // 3. Instant revalidation on window focus / tab switch
    const handleFocus = () => {
      if (document.visibilityState === "visible") {
        syncEventData();
      }
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    // 4. Background heartbeat poll to guarantee real-time sync across any network condition (every 45s)
    const heartbeatInterval = setInterval(() => {
      if (document.visibilityState === "visible") {
        syncEventData();
      }
    }, 45000);

    return () => {
      clearInterval(heartbeatInterval);
      unsubRealtime();
      disconnectSSE();
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [selectedEvent?.id, location.pathname]);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      setIsInitializing(true);
      try {
        await checkStudentProfile();
        await fetchRegisteredEvents();
      } finally {
        if (isMounted) setIsInitializing(false);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
  }, [eventId]);

  const checkStudentProfile = async () => {
    try {
      const prof = await StudentProfileService.getProfile();
      setStudentProfile(prof);
    } catch (err) {
      console.warn("Could not check student profile status:", err);
    }
  };

  async function fetchRegisteredEvents() {
    try {
      EventService.clearCache();

      // If eventId is in URL, fetch the fresh direct event details immediately
      if (eventId) {
        const [directEvent, memberships] = await Promise.all([
          EventService.getEventDetails(eventId).catch(() => null),
          EventService.getEvents(true).catch(() => []),
        ]);

        if (directEvent) {
          const matchingMembership = (memberships || []).find(
            (m: any) => m.id === eventId || m.eventId === eventId,
          );
          const enrichedEvent: Event = {
            ...directEvent,
            role: matchingMembership?.role || directEvent.role || "participant",
          };
          setEvents(
            memberships && memberships.length > 0
              ? memberships
              : [enrichedEvent],
          );
          await handleSelectEvent(enrichedEvent);
          return;
        }
      }

      // Fallback: Fetch user's event memberships
      const data = await EventService.getEvents(true).catch(() => []);
      if (data && data.length > 0) {
        setEvents(data);
        await handleSelectEvent(data[0]);
        return;
      }

      setEvents([]);
      setSelectedEvent(null);
    } catch (err) {
      console.error(err);
      setEvents([]);
      setSelectedEvent(null);
    }
  };

  // Load Team Discussions (Scoped strictly by team_id primary key)
  const loadTeamDiscussions = async (silent = false) => {
    if (!team?.id) return;
    try {
      if (!silent) setIsDiscussionsLoading(true);
      const msgs = await EventService.getTeamDiscussions(team.id);
      if (Array.isArray(msgs)) {
        setTeamDiscussions(msgs);
      }
    } catch (err) {
      if (!silent) console.warn("Failed to load team discussions:", err);
    } finally {
      if (!silent) setIsDiscussionsLoading(false);
    }
  };

  const handleSendTeamDiscussion = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newDiscussionText.trim() || isSendingDiscussion || !team?.id) return;
    const textToSend = newDiscussionText.trim();
    setNewDiscussionText("");
    setIsSendingDiscussion(true);

    try {
      await EventService.sendTeamDiscussionMessage(team.id, textToSend);
      await loadTeamDiscussions(true);
      setTimeout(() => {
        discussionBottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to send message");
    } finally {
      setIsSendingDiscussion(false);
    }
  };

  useEffect(() => {
    if (workspaceSubTab === "discussions" && team?.id) {
      loadTeamDiscussions();

      const handleVisibility = () => {
        if (document.visibilityState === "visible") {
          loadTeamDiscussions(true);
        }
      };
      document.addEventListener("visibilitychange", handleVisibility);

      const interval = setInterval(() => {
        if (document.visibilityState === "visible") {
          loadTeamDiscussions(true);
        }
      }, 30000);

      return () => {
        clearInterval(interval);
        document.removeEventListener("visibilitychange", handleVisibility);
      };
    }
  }, [workspaceSubTab, team?.id]);

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;

    if (newThreadTitle.trim().length < 5) {
      toast.error("Thread title must be at least 5 characters");
      return;
    }
    if (newThreadContent.trim().length < 10) {
      toast.error("Thread description must be at least 10 characters");
      return;
    }

    try {
      const th = await EventService.createThread(
        selectedEvent.id,
        newThreadTitle,
        newThreadContent,
        newThreadCat,
      );
      toast.success("Thread posted to board!");
      setThreads([th, ...threads]);
      setNewThreadTitle("");
      setNewThreadContent("");
    } catch (err) {
      toast.error("Failed to post thread");
    }
  };

  const handleCreateReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread) return;
    if (!newReplyContent.trim()) {
      toast.error("Reply content cannot be empty");
      return;
    }
    try {
      const rep = await EventService.createReply(
        selectedThread.id,
        newReplyContent,
      );
      toast.success("Reply posted!");

      const updatedReplies = [
        ...(selectedThread.QAReplies || []),
        {
          ...rep,
          replier: {
            display_name: user?.name || user?.email,
            role: user?.role,
          },
        },
      ];
      setSelectedThread({ ...selectedThread, QAReplies: updatedReplies });
      setNewReplyContent("");
    } catch (err) {
      toast.error("Reply failed");
    }
  };

  const isTeamFormationLocked = Boolean(
    (team as any)?.is_locked ||
    (team as any)?.status === "locked" ||
    (team as any)?.status === "approved",
  );

  const handleLockProblemStatement = (c: any) => {
    if (isTeamFormationLocked) {
      toast.error(
        "Team charter is finalized and locked. Problem statement cannot be modified.",
      );
      return;
    }
    setSelectedPS(c);
    if (team) {
      setTeam({ ...team, ps_title: c.title, challenge_id: c.id } as any);
    }
    try {
      if (selectedEvent?.id) {
        localStorage.setItem(
          `selected_ps_${selectedEvent.id}`,
          JSON.stringify(c),
        );
        sessionStorage.setItem(
          `selected_ps_${selectedEvent.id}`,
          JSON.stringify(c),
        );
        if (team?.id) {
          EventService.updateTeamProblemStatement(
            selectedEvent.id,
            team.id,
            c.id,
            c.title,
          ).catch(() => {});
        }
      }
    } catch {}
    toast.success(`Selected & locked: "${c.title}" for team charter!`);
  };

  const checkTeamConstraints = () => {
    if (!selectedEvent || !team) {
      return {
        passed: false,
        errors: ["No active team formed."],
        teamSizeOk: false,
        psSelectedOk: false,
        mentorOk: false,
        femaleMemberOk: false,
        spocOk: false,
        minSize: 1,
        maxSize: 6,
        currentSize: 0,
        isOverCapacity: false,
        isMaxCapacityReached: false,
        mandatoryFemale: false,
        requireSpoc: false,
        criteriaList: [],
      };
    }

    // Dynamic rules and governance parameters configured for this event
    let guidelines: any = selectedEvent.guidelines;
    if (typeof guidelines === "string") {
      try {
        guidelines = JSON.parse(guidelines);
      } catch {
        guidelines = {};
      }
    }
    guidelines = guidelines || {};

    let regFields: any = selectedEvent.registration_fields;
    if (typeof regFields === "string") {
      try {
        regFields = JSON.parse(regFields);
      } catch {
        regFields = {};
      }
    }
    regFields = regFields || {};

    const minSize = Number(
      guidelines.min_team_size ??
        guidelines.minTeamSize ??
        (selectedEvent as any).min_team_size ??
        (selectedEvent as any).minTeamSize ??
        regFields.minTeamSize ??
        regFields.min_team_size ??
        1,
    );
    const maxSize = Number(
      guidelines.max_team_size ??
        guidelines.maxTeamSize ??
        (selectedEvent as any).max_team_size ??
        (selectedEvent as any).maxTeamSize ??
        regFields.maxTeamSize ??
        regFields.max_team_size ??
        6,
    );
    const mandatoryFemale = Boolean(
      guidelines.mandatory_female_member ||
      guidelines.require_female_member ||
      guidelines.requireFemaleMember ||
      Number(guidelines.min_female_count) > 0 ||
      Number(guidelines.minFemaleCount) > 0 ||
      (selectedEvent as any).mandatory_female_member ||
      (selectedEvent as any).require_female_member ||
      (selectedEvent as any).requireFemaleMember ||
      Number((selectedEvent as any).min_female_count) > 0 ||
      Number((selectedEvent as any).minFemaleCount) > 0 ||
      regFields.mandatory_female_member ||
      regFields.require_female_member ||
      regFields.requireFemaleMember ||
      Number(regFields.min_female_count) > 0,
    );
    const requireSpoc = Boolean(
      guidelines.require_spoc_approval ??
      guidelines.requireSpocApproval ??
      (selectedEvent as any).require_spoc_approval ??
      false,
    );

    const studentMembers = allTeamMembers.filter(
      (m: any) => !isMentorMember(m),
    );
    const activeMentors = allTeamMembers.filter((m: any) => isMentorMember(m));
    const currentSize = studentMembers.length;
    const isOverCapacity = currentSize > maxSize;
    const isMaxCapacityReached = currentSize >= maxSize;
    const teamSizeOk = currentSize >= minSize && currentSize <= maxSize;

    const errors: string[] = [];

    // 1. Team size validation (Strictly student competitors, excluding mentors)
    if (currentSize < minSize) {
      errors.push(
        `Team has ${currentSize} student member(s). Minimum required by institution: ${minSize}. Need ${minSize - currentSize} more.`,
      );
    } else if (currentSize > maxSize) {
      errors.push(
        `Team has ${currentSize} student members which exceeds the maximum limit of ${maxSize} members.`,
      );
    }

    // 2. Mandatory female member inclusion check
    const hasFemaleMember =
      studentMembers.some((m: any) => {
        const memberGender =
          m.gender ||
          m.User?.gender ||
          m.user?.gender ||
          m.gender_type ||
          m.form_responses?.gender ||
          m.form_responses?.Gender;
        if (isFemaleGender(memberGender)) return true;

        // Cross-check against freeAgents / candidate directory if available
        const matchedAgent = freeAgents.find(
          (fa: any) =>
            (m.iam_user_id && fa.id === m.iam_user_id) ||
            (m.user_id && fa.id === m.user_id) ||
            (m.User?.id && fa.id === m.User.id) ||
            (m.User?.email &&
              fa.email &&
              m.User.email.toLowerCase() === fa.email.toLowerCase()),
        );
        if (matchedAgent && isFemaleGender(matchedAgent.gender)) return true;

        const isSelf =
          (user?.id &&
            (m.user_id === user.id ||
              m.iam_user_id === user.id ||
              m.User?.id === user.id)) ||
          (user?.email &&
            m.User?.email &&
            m.User.email.toLowerCase() === user.email.toLowerCase());
        if (
          isSelf &&
          (isFemaleGender(user?.gender) ||
            isFemaleGender(studentProfile?.gender))
        ) {
          return true;
        }
        return false;
      }) ||
      // If currently logged-in user is female and belongs to this team (as leader or member)
      ((isFemaleGender(user?.gender) ||
        isFemaleGender(studentProfile?.gender)) &&
        ((team as any)?.leader_id === user?.id ||
          (team as any)?.leader_iam_id === user?.id ||
          (team as any)?.created_by === user?.id ||
          studentMembers.some(
            (m: any) =>
              (user?.id &&
                (m.user_id === user.id ||
                  m.iam_user_id === user.id ||
                  m.User?.id === user.id)) ||
              (user?.email &&
                m.User?.email &&
                m.User.email.toLowerCase() === user.email.toLowerCase()),
          ))) ||
      isFemaleGender(
        (team as any)?.Leader?.gender ||
          (team as any)?.leader?.gender ||
          (team as any)?.User?.gender,
      );

    const femaleMemberOk = !mandatoryFemale || Boolean(hasFemaleMember);
    if (mandatoryFemale && !femaleMemberOk) {
      errors.push(
        "Gender Diversity Policy: Event requires at least 1 female competitor in finalized team roster.",
      );
    }

    // 3. Problem statement selection check
    const psSelectedOk = Boolean(
      selectedPS ||
      (team as any)?.Challenge ||
      (team as any)?.challenge_id ||
      (team as any)?.problem_statement ||
      (team as any)?.problem_statement_id ||
      (team as any)?.ps_title ||
      ((team as any)?.TeamProblemStatements &&
        (team as any).TeamProblemStatements.length > 0),
    );
    if (!psSelectedOk) {
      errors.push(`No Problem Statement selected & locked for team charter.`);
    }

    // 4. Faculty mentor onboarding & custom governance allocation check
    const mentorPolicy = guidelines.mentor_allocation_policy || {};
    const isCustomMentorPolicy = Boolean(mentorPolicy.enabled);
    const isSingleMentorAssigned = Boolean(
      (team as any)?.mentor_status === "assigned" ||
      (team as any)?.mentor_id ||
      (onboardedMentor &&
        (team as any)?.mentor_status !== "invited" &&
        (team as any)?.mentor_status !== "declined"),
    );
    const isMentorCompulsory = (() => {
      if (mentorPolicy.enabled === false) return false;
      if (mentorPolicy.is_compulsory !== undefined)
        return Boolean(mentorPolicy.is_compulsory);
      return true; // Legacy default: compulsory
    })();
    const mentorMode = mentorPolicy.mode || "exact";
    const requiredExactMentors = Number(mentorPolicy.exact_count) || 2;
    const minRequiredMentors = Number(mentorPolicy.min_mentors) || 2;
    const maxPermittedMentors = Number(mentorPolicy.max_mentors) || 4;
    const isMentorInvited = Boolean(
      ((team as any)?.mentor_status === "invited" ||
        (team as any)?.mentor_invitation?.status === "pending") &&
      !isSingleMentorAssigned,
    );
    const isMentorDeclined = Boolean(
      ((team as any)?.mentor_status === "declined" ||
        (team as any)?.mentor_invitation?.status === "revoked") &&
      !isSingleMentorAssigned,
    );

    const assignedMentorCount = Math.max(
      activeMentors.length,
      isSingleMentorAssigned ? 1 : 0,
    );

    let mentorOk = !isMentorCompulsory || isSingleMentorAssigned;
    let mentorValueText = "";
    let mentorSubText = "";
    let mentorStatusText = "";

    if (!isCustomMentorPolicy) {
      // Default rule: max 1 mentor per team
      mentorOk = !isMentorCompulsory || isSingleMentorAssigned;
      mentorValueText = isSingleMentorAssigned
        ? (team as any)?.mentor_name ||
          onboardedMentor?.name ||
          activeMentors[0]?.User?.display_name ||
          activeMentors[0]?.User?.name ||
          "Assigned"
        : isMentorInvited
          ? `Invited: ${(team as any)?.mentor_name || "Pending"}`
          : isMentorDeclined
            ? "Invite Declined"
            : isMentorCompulsory
              ? "Not Onboarded"
              : "Optional (Not Assigned)";
      mentorSubText = isSingleMentorAssigned
        ? "Faculty Mentorship • Active"
        : isMentorInvited
          ? "Awaiting Faculty Acceptance"
          : isMentorDeclined
            ? "Mentor Declined Request"
            : isMentorCompulsory
              ? "Faculty Mentorship (Mandatory)"
              : "Faculty Mentorship (Optional)";
      mentorStatusText = isSingleMentorAssigned
        ? "Faculty mentor assigned & active."
        : isMentorInvited
          ? "Invitation sent. Waiting for faculty acceptance."
          : isMentorDeclined
            ? "Mentor declined request. Please invite another mentor."
            : isMentorCompulsory
              ? "Onboard a faculty mentor to guide team execution."
              : "Faculty mentor is optional for this event.";

      if (isMentorCompulsory && !mentorOk) {
        if (isMentorInvited) {
          errors.push(
            `Faculty Mentor invitation sent to ${(team as any)?.mentor_name || "mentor"}. Awaiting acceptance.`,
          );
        } else if (isMentorDeclined) {
          errors.push(
            `Faculty Mentor invitation was declined. Please invite another mentor.`,
          );
        } else {
          errors.push(`Faculty Mentor not onboarded yet.`);
        }
      }
    } else if (mentorMode === "exact") {
      mentorOk =
        !isMentorCompulsory || assignedMentorCount >= requiredExactMentors;
      mentorValueText = `${assignedMentorCount} / ${requiredExactMentors} Mentors`;
      mentorSubText = `Requires exactly ${requiredExactMentors} mentors per team`;
      mentorStatusText =
        assignedMentorCount >= requiredExactMentors
          ? `All ${requiredExactMentors} required mentors assigned & active.`
          : isMentorCompulsory
            ? `Need ${requiredExactMentors - assignedMentorCount} more mentor(s) to fulfill governance quota.`
            : `Optional: ${assignedMentorCount} active of ${requiredExactMentors} allocated slots.`;

      if (isMentorCompulsory && !mentorOk) {
        errors.push(
          `Team requires ${requiredExactMentors} faculty mentors. Currently has ${assignedMentorCount}.`,
        );
      }
    } else {
      // Range mode
      mentorOk =
        !isMentorCompulsory ||
        (assignedMentorCount >= minRequiredMentors &&
          assignedMentorCount <= maxPermittedMentors);
      mentorValueText = `${assignedMentorCount} / ${minRequiredMentors} Mentors`;
      mentorSubText = `Permitted Range: ${minRequiredMentors}–${maxPermittedMentors} Mentors`;
      mentorStatusText =
        assignedMentorCount > maxPermittedMentors
          ? `⚠️ Exceeds maximum permitted mentors (${maxPermittedMentors} max)`
          : assignedMentorCount >= minRequiredMentors
            ? `Mentor range requirement satisfied (${minRequiredMentors}–${maxPermittedMentors} active).`
            : isMentorCompulsory
              ? `Need ${minRequiredMentors - assignedMentorCount} more mentor(s) to meet minimum.`
              : `Optional: ${assignedMentorCount} mentors active.`;

      if (assignedMentorCount > maxPermittedMentors) {
        errors.push(
          `Team exceeds maximum mentor limit of ${maxPermittedMentors}. Currently has ${assignedMentorCount}.`,
        );
      } else if (isMentorCompulsory && !mentorOk) {
        errors.push(
          `Team requires at least ${minRequiredMentors} faculty mentors. Currently has ${assignedMentorCount}.`,
        );
      }
    }

    // 5. Institutional SPOC consent check
    const spocOk =
      !requireSpoc ||
      Boolean(
        (team as any)?.spoc_approved ||
        (team as any)?.status === "spoc_approved" ||
        (team as any)?.status === "approved",
      );
    if (requireSpoc && !spocOk) {
      errors.push(
        "College SPOC Consent: Pending validation approval from institutional Faculty SPOC coordinator.",
      );
    }

    const passed =
      teamSizeOk && psSelectedOk && mentorOk && femaleMemberOk && spocOk;

    // Structured dynamic list of active governance criteria
    const criteriaList = [
      {
        id: "team_size",
        number: 1,
        title: "1. TEAM SIZE CRITERIA",
        value: `${currentSize} / ${minSize} Members`,
        subText: `Min: ${minSize} • Max: ${maxSize} Members`,
        satisfied: teamSizeOk,
        statusText: isOverCapacity
          ? `⚠️ Exceeds limit (${maxSize} max)`
          : teamSizeOk
            ? `✓ Capacity requirement met (${minSize}–${maxSize} members).`
            : `Need ${minSize - currentSize} more member(s) to meet min team size.`,
        isError: isOverCapacity,
        icon: Users,
      },
      {
        id: "ps_selection",
        number: 2,
        title: "2. PROBLEM STATEMENT",
        value:
          selectedPS?.title || (team as any).ps_title || "No PS Selected Yet",
        subText: selectedPS?.ps_id || "Challenge Charter",
        satisfied: psSelectedOk,
        statusText: psSelectedOk
          ? "Problem statement locked and assigned to charter."
          : "Select a published problem statement from below.",
        icon: Target,
      },
      {
        id: "faculty_mentor",
        number: 3,
        title: "3. FACULTY MENTOR",
        value: mentorValueText,
        subText: mentorSubText,
        satisfied: mentorOk,
        statusText: mentorStatusText,
        icon: UserCheck,
      },
      ...(mandatoryFemale
        ? [
            {
              id: "female_inclusion",
              number: 4,
              title: "4. MANDATORY FEMALE MEMBER",
              value: femaleMemberOk
                ? "Female Competitor Included"
                : "Missing Female Member",
              subText: "Requires at least 1 female competitor in roster.",
              satisfied: femaleMemberOk,
              statusText: femaleMemberOk
                ? "Gender inclusion rule satisfied for finalized roster."
                : "Requires at least 1 female competitor in finalized team roster.",
              icon: Users,
            },
          ]
        : []),
      ...(requireSpoc
        ? [
            {
              id: "spoc_consent",
              number: mandatoryFemale ? 5 : 4,
              title: `${mandatoryFemale ? "5" : "4"}. COLLEGE SPOC CONSENT`,
              value: spocOk ? "Consent Granted" : "Pending Verification",
              subText: "Institutional verification",
              satisfied: spocOk,
              statusText: spocOk
                ? "Validation approval verified."
                : "Requires validation approval from institutional Faculty SPOC coordinator.",
              icon: ShieldCheck,
            },
          ]
        : []),
    ];

    return {
      passed,
      errors,
      teamSizeOk,
      psSelectedOk,
      mentorOk,
      femaleMemberOk,
      spocOk,
      minSize,
      maxSize,
      currentSize,
      isOverCapacity,
      isMaxCapacityReached,
      mandatoryFemale,
      requireSpoc,
      criteriaList,
    };
  };

  const isTeamFullyOnboarded = (targetTeam: any): boolean => {
    if (!targetTeam) return false;
    let meta: any = targetTeam.meta_data;
    if (typeof meta === "string") {
      try {
        meta = JSON.parse(meta);
      } catch {
        meta = {};
      }
    }
    if (meta?.has_completed_onboarding) return true;
    if (
      targetTeam.is_locked ||
      targetTeam.status === "locked" ||
      targetTeam.project_profile_status === "active"
    )
      return true;
    if (targetTeam.id) {
      try {
        if (localStorage.getItem(`team_onboarded_${targetTeam.id}`) === "true")
          return true;
      } catch {}
    }
    return false;
  };

  // ════════════════════════════════════════════════════════════════════════════
  // MENTOR & EVALUATOR UNIFIED MATRIX: PERMISSIONS, DATA FUSION & GATING
  // ════════════════════════════════════════════════════════════════════════════
  const userCanMentorAny = useMemo(() => {
    return Boolean(
      mentoredProjects.length > 0 ||
      isMentorUser ||
      auth.isMentorOrAdvisor ||
      auth.activeView === "mentor"
    );
  }, [mentoredProjects.length, isMentorUser, auth.isMentorOrAdvisor, auth.activeView]);

  const userCanEvaluateAny = useMemo(() => {
    const role = (user?.role || "").toLowerCase();
    const eventRole = ((selectedEvent as any)?.role || "").toLowerCase();
    const isExplicitEvaluator =
      role.includes("evaluator") ||
      role.includes("judge") ||
      eventRole.includes("evaluator") ||
      eventRole.includes("judge");

    const hasEvaluationAllocations = Boolean(
      mentorAllocatedData?.is_evaluator ||
      (mentorAllocatedData?.teams || []).some((t: any) => t.can_evaluate)
    );

    return Boolean(isExplicitEvaluator || hasEvaluationAllocations);
  }, [mentorAllocatedData, user?.role, (selectedEvent as any)?.role]);

  const userEventRoles = useMemo(() => {
    const role = (user?.role || "").toLowerCase();
    const eventRole = ((selectedEvent as any)?.role || "").toLowerCase();
    const mentorType = (user?.mentor_type || "").toLowerCase();

    const isIndustry = Boolean(
      role.includes("industry") ||
      eventRole.includes("industry") ||
      mentorType === "industry" ||
      mentorType === "industry_mentor" ||
      mentorType === "sthitih"
    );
    const isFaculty = Boolean(
      role.includes("faculty") ||
      eventRole.includes("faculty") ||
      mentorType === "faculty" ||
      mentorType === "institute" ||
      (!isIndustry && (role.includes("mentor") || eventRole.includes("mentor") || auth.isMentorOrAdvisor))
    );
    const isEvaluator = Boolean(userCanEvaluateAny);

    if (isIndustry && isEvaluator) return "Industry Mentor & Evaluator";
    if (isFaculty && isEvaluator) return "Faculty Mentor & Evaluator";
    if (isIndustry) return "Industry Mentor";
    if (isFaculty) return "Faculty Mentor";
    if (isEvaluator) return "Evaluator";
    return "";
  }, [user?.role, user?.mentor_type, (selectedEvent as any)?.role, auth.isMentorOrAdvisor, userCanEvaluateAny]);

  // Unified teams list strictly gated by first-time criteria completion
  const unifiedMentorTeams = useMemo(() => {
    const map = new Map<string, any>();

    // 1. Ingest mentored projects
    (mentoredProjects || []).forEach((proj: any) => {
      // Must have completed first-time criteria
      if (!isTeamFullyOnboarded(proj)) return;
      map.set(proj.id, {
        ...proj,
        canMentor: true,
        canEvaluate: false,
        is_evaluated: false,
        evaluation: null,
        total_score: 0,
        mentored_by_names: proj.mentored_by_names || ["You"],
        mentored_by_text: proj.mentored_by_text || "Mentored by You",
      });
    });

    // 2. Ingest allocated teams
    const allocatedList = mentorAllocatedData?.teams || [];
    allocatedList.forEach((alloc: any) => {
      const canMentor = alloc.can_mentor !== undefined ? Boolean(alloc.can_mentor) : Boolean(isMentorUser);
      const canEvaluate = alloc.can_evaluate !== undefined ? Boolean(alloc.can_evaluate) : false;

      const mentoredByText = alloc.mentored_by_text || (canMentor ? "Mentored by You" : null);
      const evaluatedByText = alloc.evaluated_by_text || (alloc.is_evaluated ? "Evaluated by You" : null);

      if (map.has(alloc.id)) {
        const existing = map.get(alloc.id);
        map.set(alloc.id, {
          ...existing,
          ...alloc,
          canMentor: existing.canMentor || canMentor,
          canEvaluate: existing.canEvaluate || canEvaluate,
          is_evaluated: Boolean(alloc.is_evaluated || alloc.evaluation || existing.is_evaluated),
          evaluation: alloc.evaluation || existing.evaluation || null,
          total_score: alloc.total_score || alloc.evaluation?.total_score || existing.total_score || 0,
          mentors: alloc.mentors || existing.mentors || [],
          mentored_by_names: alloc.mentored_by_names || existing.mentored_by_names || ["You"],
          mentored_by_text: alloc.mentored_by_text || existing.mentored_by_text || mentoredByText,
          evaluators: alloc.evaluators || existing.evaluators || [],
          evaluated_by_names: alloc.evaluated_by_names || existing.evaluated_by_names || [],
          evaluated_by_text: alloc.evaluated_by_text || existing.evaluated_by_text || evaluatedByText,
        });
      } else {
        map.set(alloc.id, {
          ...alloc,
          canMentor: canMentor,
          canEvaluate: canEvaluate,
          is_evaluated: Boolean(alloc.is_evaluated || alloc.evaluation),
          evaluation: alloc.evaluation || null,
          total_score: alloc.total_score || alloc.evaluation?.total_score || 0,
          mentors: alloc.mentors || [],
          mentored_by_names: alloc.mentored_by_names || (canMentor ? ["You"] : []),
          mentored_by_text: alloc.mentored_by_text || mentoredByText,
          evaluators: alloc.evaluators || [],
          evaluated_by_names: alloc.evaluated_by_names || [],
          evaluated_by_text: alloc.evaluated_by_text || evaluatedByText,
        });
      }
    });

    return Array.from(map.values());
  }, [mentoredProjects, mentorAllocatedData, isMentorUser]);

  // Permission-Gated Role & Activity Filter Chips
  const availableRoleFilters = useMemo(() => {
    const filters: {
      id: "all" | "mentored" | "evaluated" | "both" | "pending_eval";
      label: string;
      count: number;
    }[] = [
      { id: "all", label: "All Assigned", count: unifiedMentorTeams.length }
    ];

    if (userCanMentorAny) {
      const mentoredCount = unifiedMentorTeams.filter((t) => t.canMentor).length;
      filters.push({ id: "mentored", label: "Mentored Only", count: mentoredCount });
    }

    if (userCanEvaluateAny) {
      const evaluatedCount = unifiedMentorTeams.filter((t) => t.canEvaluate && t.is_evaluated).length;
      const pendingCount = unifiedMentorTeams.filter((t) => t.canEvaluate && !t.is_evaluated).length;
      filters.push({ id: "evaluated", label: "Evaluated Only", count: evaluatedCount });
      filters.push({ id: "pending_eval", label: "Pending Evaluation", count: pendingCount });
    }

    if (userCanMentorAny && userCanEvaluateAny) {
      const bothCount = unifiedMentorTeams.filter((t) => t.canMentor && t.canEvaluate).length;
      filters.push({ id: "both", label: "Both Mentored & Evaluated", count: bothCount });
    }

    return filters;
  }, [unifiedMentorTeams, userCanMentorAny, userCanEvaluateAny]);

  // Auto-correct filter if user cannot access selected chip
  useEffect(() => {
    const validIds = availableRoleFilters.map((f) => f.id);
    if (!validIds.includes(mentorRoleFilter)) {
      setMentorRoleFilter("all");
    }
  }, [availableRoleFilters, mentorRoleFilter]);

  // Filtered and sorted team dataset
  const filteredAndSortedTeams = useMemo(() => {
    let result = [...unifiedMentorTeams];

    // Role filter
    if (mentorRoleFilter === "mentored") {
      result = result.filter((t) => t.canMentor);
    } else if (mentorRoleFilter === "evaluated") {
      result = result.filter((t) => t.canEvaluate && t.is_evaluated);
    } else if (mentorRoleFilter === "both") {
      result = result.filter((t) => t.canMentor && t.canEvaluate);
    } else if (mentorRoleFilter === "pending_eval") {
      result = result.filter((t) => t.canEvaluate && !t.is_evaluated);
    }

    // Search query
    if (mentorSearchQuery.trim()) {
      const q = mentorSearchQuery.trim().toLowerCase();
      result = result.filter((t) => {
        const teamName = (t.name || "").toLowerCase();
        const code = (t.code || t.invite_code || "").toLowerCase();
        const psTitle = (
          t.Challenge?.title ||
          t.problem_statement_title ||
          t.project_title ||
          t.ps_title ||
          ""
        ).toLowerCase();
        const college = (
          t.college_institution ||
          t.department ||
          t.Leader?.college_institution ||
          ""
        ).toLowerCase();
        const membersStr = (t.TeamMembers || [])
          .map(
            (m: any) =>
              `${m.User?.display_name || m.User?.name || ""} ${m.User?.email || ""}`,
          )
        const psCode = (
          t.Challenge?.ps_id ||
          t.Challenge?.code ||
          t.Challenge?.psId ||
          t.Challenge?.id_code ||
          t.ps_id ||
          t.problem_statement_id ||
          t.ps_code ||
          (t.challenge_id ? `ps-${t.challenge_id}` : "")
        ).toLowerCase();

        return (
          teamName.includes(q) ||
          code.includes(q) ||
          psCode.includes(q) ||
          psTitle.includes(q) ||
          college.includes(q) ||
          membersStr.includes(q)
        );
      });
    }

    // Sorting
    result.sort((a, b) => {
      if (mentorSortBy === "team_asc") {
        return (a.name || "").localeCompare(b.name || "");
      }
      if (mentorSortBy === "ps_asc") {
        const titleA =
          a.Challenge?.title ||
          a.problem_statement_title ||
          a.project_title ||
          a.ps_title ||
          "";
        const titleB =
          b.Challenge?.title ||
          b.problem_statement_title ||
          b.project_title ||
          b.ps_title ||
          "";
        return titleA.localeCompare(titleB);
      }
      if (mentorSortBy === "category_asc") {
        const catA = (a.category || a.Challenge?.category || a.domain || "").toLowerCase();
        const catB = (b.category || b.Challenge?.category || b.domain || "").toLowerCase();
        return catA.localeCompare(catB);
      }
      if (mentorSortBy === "theme_asc") {
        const trkA = (a.theme_track || a.Challenge?.track || a.Challenge?.theme || "").toLowerCase();
        const trkB = (b.theme_track || b.Challenge?.track || b.Challenge?.theme || "").toLowerCase();
        return trkA.localeCompare(trkB);
      }
      if (mentorSortBy === "eval_status") {
        const evalA = a.is_evaluated ? 1 : 0;
        const evalB = b.is_evaluated ? 1 : 0;
        return evalA - evalB;
      }
      if (mentorSortBy === "created_desc") {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA;
      }
      return 0;
    });

    return result;
  }, [unifiedMentorTeams, mentorRoleFilter, mentorSearchQuery, mentorSortBy]);

  // Groupings
  const groupedByPS = useMemo(() => {
    const groups: Record<
      string,
      { title: string; track: string; code: string; teams: any[] }
    > = {};
    filteredAndSortedTeams.forEach((t) => {
      const psTitle =
        t.Challenge?.title ||
        t.problem_statement_title ||
        t.project_title ||
        t.ps_title ||
        "General Innovation Challenge";
      const track =
        t.theme_track ||
        t.Challenge?.track ||
        t.Challenge?.category ||
        t.domain ||
        "Open Track";
      const code =
        t.Challenge?.ps_id ||
        t.Challenge?.id ||
        t.ps_id ||
        t.challenge_id ||
        "PS-TRACK";
      if (!groups[psTitle]) {
        groups[psTitle] = { title: psTitle, track, code, teams: [] };
      }
      groups[psTitle].teams.push(t);
    });
    return Object.values(groups);
  }, [filteredAndSortedTeams]);

  const groupedByCategory = useMemo(() => {
    const groups: Record<string, { category: string; teams: any[] }> = {};
    filteredAndSortedTeams.forEach((t) => {
      const category =
        t.category ||
        t.Challenge?.category ||
        t.domain ||
        "General Innovation";
      if (!groups[category]) {
        groups[category] = { category, teams: [] };
      }
      groups[category].teams.push(t);
    });
    return Object.values(groups);
  }, [filteredAndSortedTeams]);

  const groupedByTheme = useMemo(() => {
    const groups: Record<string, { track: string; teams: any[] }> = {};
    filteredAndSortedTeams.forEach((t) => {
      const track =
        t.theme_track ||
        t.Challenge?.track ||
        t.Challenge?.theme ||
        t.Challenge?.category ||
        t.domain ||
        "General Innovation";
      if (!groups[track]) {
        groups[track] = { track, teams: [] };
      }
      groups[track].teams.push(t);
    });
    return Object.values(groups);
  }, [filteredAndSortedTeams]);

  const groupedByStatus = useMemo(() => {
    const groups: Record<string, { statusTitle: string; teams: any[] }> = {
      active: { statusTitle: "Active Engineering Charters", teams: [] },
      submitted: { statusTitle: "Deliverables Submitted & Under Review", teams: [] },
      formation: { statusTitle: "Team In Formation / Setup", teams: [] },
    };
    filteredAndSortedTeams.forEach((t) => {
      const st = t.project_profile_status || t.status;
      if (t.submission || t.is_evaluated) {
        groups.submitted.teams.push(t);
      } else if (st === "active" || st === "approved" || t.is_locked) {
        groups.active.teams.push(t);
      } else {
        groups.formation.teams.push(t);
      }
    });
    return Object.values(groups).filter((g) => g.teams.length > 0);
  }, [filteredAndSortedTeams]);

  const handleTeamCardClick = (teamItem: any) => {
    if (teamItem.canMentor && teamItem.canEvaluate) {
      setPromptActionModalTeam(teamItem);
      return;
    }
    if (teamItem.canMentor) {
      navigate(`/events/${selectedEvent?.id || eventId}/projects/${teamItem.id}`);
      return;
    }
    if (teamItem.canEvaluate) {
      handleOpenEvaluationModal(teamItem);
      return;
    }
    navigate(`/events/${selectedEvent?.id || eventId}/projects/${teamItem.id}`);
  };

  // Route gating & onboarding synchronization
  useEffect(() => {
    if (!eventId || isInitializing || isMentorUser) return;
    const isCriteriaMet =
      checkTeamConstraints().passed || isTeamFormationLocked;
    const isTeamOnboarded = isTeamFullyOnboarded(team);

    // Multi-team navigation layer:
    // If user has multiple teams in this event and is at root route
    if (
      (location.pathname === `/events/${eventId}` ||
        location.pathname === `/events/${eventId}/`) &&
      userTeams &&
      userTeams.length > 1
    ) {
      navigate(`/events/${eventId}/my-teams`, { replace: true });
      return;
    }

    // Direct navigation to root event route for single team
    if (
      location.pathname === `/events/${eventId}` ||
      location.pathname === `/events/${eventId}/`
    ) {
      if (team) {
        if (isTeamOnboarded) {
          navigate(`/events/${eventId}/team-dashboard`, { replace: true });
        } else {
          navigate(`/events/${eventId}/team-settings`, { replace: true });
        }
      }
    }

    // Newly formed team: neither leader nor member can proceed to dashboard until criteria are met/onboarded
    if (team && !isTeamOnboarded && !isCriteriaMet) {
      if (
        location.pathname.includes("/team-dashboard") ||
        location.pathname.includes("/workspace")
      ) {
        toast.error(
          "Action Not Allowed: You cannot access the Team Dashboard until all mandatory team formation criteria (team size, problem statement, faculty mentor, diversity) are fulfilled.",
          { id: "team-dashboard-gated" }
        );
        navigate(`/events/${selectedEvent?.id || eventId}/team-settings`, {
          replace: true,
        });
      }
    }
  }, [
    eventId,
    isInitializing,
    isMentorUser,
    location.pathname,
    navigate,
    team,
    userTeams,
    isCurrentUserLeader,
    isTeamFormationLocked,
    selectedEvent?.id,
  ]);

  useEffect(() => {
    if (eventId && location.pathname.includes("/workspace")) {
      navigate(`/events/${eventId}/team-dashboard`, { replace: true });
    }
  }, [eventId, location.pathname, navigate]);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (skills.includes(newSkill.trim())) {
      toast.error("Skill already added");
      return;
    }
    setSkills([...skills, newSkill.trim()]);
    setNewSkill("");
    toast.success("Skill tag added locally");
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
    toast.success("Skill tag removed locally");
  };

  const handleSaveProfileSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        display_name: user?.name || user?.email,
        bio,
        department,
        academic_year: academicYear,
        gender,
        skills,
        technical_skills: skills,
        is_profile_complete: true,
      };
      await StudentProfileService.updateProfile(payload);
      toast.success("Profile settings updated successfully!");
      checkStudentProfile();
    } catch (err) {
      toast.error("Failed to update profile details");
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    toast.success("Password changed successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleToggleMatching = () => {
    setIsMatchingVisible(!isMatchingVisible);
    toast.success(
      `Matchmaker visibility set to ${!isMatchingVisible ? "Visible" : "Hidden"}`,
    );
  };

  // Faculty mentor lifecycle state checks in component scope
  const isMentorAssigned = Boolean(
    (team as any)?.mentor_status === "assigned" ||
    (team as any)?.mentor_id ||
    (onboardedMentor &&
      (team as any)?.mentor_status !== "invited" &&
      (team as any)?.mentor_status !== "declined"),
  );
  const isMentorInvited = Boolean(
    ((team as any)?.mentor_status === "invited" ||
      (team as any)?.mentor_invitation?.status === "pending") &&
    !isMentorAssigned,
  );
  const isMentorDeclined = Boolean(
    ((team as any)?.mentor_status === "declined" ||
      (team as any)?.mentor_invitation?.status === "revoked") &&
    !isMentorAssigned,
  );

  // MANDATORY PROFILE COMPLETION GATEWAY (Students and Mentors must complete profile before entering workspace)
  const isProfileComplete = Boolean(
    studentProfile &&
    (studentProfile.is_profile_complete ||
      (studentProfile.display_name &&
        studentProfile.department &&
        studentProfile.gender &&
        (isMentorUser
          ? Boolean(
              studentProfile.mentor_type ||
              studentProfile.designation ||
              studentProfile.mentorship_areas?.length,
            )
          : Boolean(studentProfile.academic_year)) &&
        (studentProfile.technical_skills?.length ||
          studentProfile.skills?.length ||
          studentProfile.mentorship_areas?.length))),
  );

  useEffect(() => {
    if (!isInitializing && !isProfileComplete) {
      const returnUrl = encodeURIComponent(location.pathname + location.search);
      navigate(`/profile?returnTo=${returnUrl}&needProfile=true`, {
        replace: true,
      });
    }
  }, [
    isInitializing,
    isProfileComplete,
    location.pathname,
    location.search,
    navigate,
  ]);

  // Background scroll freeze & ESC key listener for deletion confirmation dialogs
  useEffect(() => {
    const isModalOpen = Boolean(memberToDelete || isRemovingMentorModalOpen);
    if (!isModalOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!isDeletingMember && !isRemovingMentor) {
          setMemberToDelete(null);
          setIsRemovingMentorModalOpen(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    memberToDelete,
    isRemovingMentorModalOpen,
    isDeletingMember,
    isRemovingMentor,
  ]);

  if (isInitializing) {
    return (
      <Layout>
        <div className="min-h-[82vh] flex items-center justify-center p-6 bg-[#FAF8F5]">
          <div className="flex flex-col items-center gap-3 text-stone-600">
            <div className="w-10 h-10 border-4 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Loading Event Workspace...
            </span>
          </div>
        </div>
      </Layout>
    );
  }

  if (!isProfileComplete) {
    return (
      <Layout>
        <div className="min-h-[82vh] flex items-center justify-center p-6 bg-[#FAF7F2]">
          <div className="flex flex-col items-center gap-3 text-stone-600">
            <div className="w-10 h-10 border-4 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
              Redirecting to Profile Setup...
            </span>
            <span className="text-[11px] text-gray-500 font-medium">
              Please complete your profile before accessing the event dashboard.
            </span>
          </div>
        </div>
      </Layout>
    );
  }

  if (!selectedEvent) {
    return (
      <Layout>
        <div className="min-h-[82vh] flex items-center justify-center p-6 bg-[#FAF8F5]">
          <div className="p-8 rounded-3xl bg-white border border-[#E8DFD1] shadow-lg text-center max-w-md space-y-4">
            <h2 className="text-xl font-black text-stone-900">
              No Event Found
            </h2>
            <p className="text-xs text-stone-600">
              You are not registered for any active event workspace.
            </p>
            <button
              onClick={() => navigate("/user-dashboard")}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold shadow-sm"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  if (team && (team.status === "disqualified" || team.status === "rejected")) {
    const meta = (team as any).meta_data || {};
    const reason =
      team.status === "disqualified"
        ? meta.disqualification?.reason || (team as any).disqualification_reason
        : meta.rejection?.reason || (team as any).rejection_reason;

    return (
      <Layout>
        <DisqualifiedEventOverlay
          status={team.status}
          reason={reason}
          teamName={team.name}
          eventName={selectedEvent?.name}
          onAction={() => navigate("/user-dashboard")}
        />
      </Layout>
    );
  }

  if (isJoiningTeam && selectedEvent) {
    return (
      <Layout>
        <div className="w-full px-4 sm:px-6 lg:px-8 py-5 space-y-5 bg-[#FBF9F5] min-h-[85vh] font-sans">
          {/* Top Bar */}
          <div className="flex items-center justify-between pb-1">
            <button
              type="button"
              onClick={() => setIsJoiningTeam(false)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#D8CFBC] text-[#1B4332] text-xs font-black shadow-2xs hover:bg-[#FAF6F0] transition-all cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              <span>← Back to Event Overview</span>
            </button>
            <span className="text-xs font-mono font-bold text-[#8B7E74]">
              Event: {selectedEvent.name}
            </span>
          </div>

          {/* Joining Hub Card */}
          <div className="bg-white border-2 border-[#D8CFBC] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            {/* Header & Sub-Tab Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8CFBC]/60 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[#8B7E74] uppercase tracking-wider">
                    #2
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-[#6B655B] border border-[#D8CFBC] text-[10px] font-black uppercase tracking-wider">
                    ● MEMBER ENROLLMENT
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-[#1B4332] mt-1">
                  Join an Existing Team
                </h3>
                <p className="text-xs text-[#5C5248] font-medium mt-1">
                  Connect with a team by entering an invitation code or browse
                  open roles across your institution.
                </p>
              </div>

              {/* Switcher Tabs */}
              <div className="flex items-center gap-1 bg-[#EFECE6] p-1.5 rounded-xl border border-[#D8CFBC] shrink-0">
                <button
                  type="button"
                  onClick={() => setJoinChoiceTab("code")}
                  className={`px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    joinChoiceTab === "code"
                      ? "bg-white text-[#1B4332] shadow-xs"
                      : "text-[#6B655B] hover:text-[#1B4332]"
                  }`}
                >
                  Have Invite Code?
                </button>
                <button
                  type="button"
                  onClick={() => setJoinChoiceTab("browse")}
                  className={`px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    joinChoiceTab === "browse"
                      ? "bg-white text-[#1B4332] shadow-xs"
                      : "text-[#6B655B] hover:text-[#1B4332]"
                  }`}
                >
                  Browse Incomplete Teams (
                  {incompleteTeams.length > 0
                    ? incompleteTeams.length
                    : jobPostsList.length}
                  )
                </button>
              </div>
            </div>

            {/* Sub-View 1: Enter Team Code */}
            {joinChoiceTab === "code" && (
              <div className="p-6 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] space-y-4 max-w-2xl">
                <div>
                  <h4 className="font-black text-sm text-[#1B4332] uppercase">
                    Enter 6-Character Team Invite Code
                  </h4>
                  <p className="text-xs text-[#5C5248] mt-1 font-medium leading-relaxed">
                    If your Team Leader shared their team code (e.g.{" "}
                    <span className="bg-white px-2 py-0.5 rounded border border-[#D8CFBC] font-mono font-bold text-[#1B4332]">
                      M1Z0U4
                    </span>
                    ), enter it below to join immediately.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!joinCodeInput.trim()) {
                      toast.error("Please enter a team invite code");
                      return;
                    }
                    try {
                      await EventService.joinTeam(joinCodeInput.trim());
                      toast.success("Successfully joined team!");
                      setIsJoiningTeam(false);
                      handleSelectEvent(selectedEvent);
                    } catch (err: any) {
                      toast.error(
                        err?.response?.data?.message ||
                          "Invalid or expired team code",
                      );
                    }
                  }}
                  className="flex flex-col sm:flex-row gap-3 pt-2"
                >
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) =>
                      setJoinCodeInput(e.target.value.toUpperCase())
                    }
                    placeholder="e.g. M1Z0U4"
                    className="px-4 py-3 text-sm rounded-xl border border-[#D8CFBC] bg-white font-mono font-black uppercase text-[#1B4332] tracking-wider flex-1 focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                    maxLength={10}
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-xs transition-all shrink-0 cursor-pointer"
                  >
                    Join Team via Code
                  </button>
                </form>
              </div>
            )}

            {/* Sub-View 2: Browse Incomplete Teams */}
            {joinChoiceTab === "browse" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-black text-[#1B4332] uppercase text-xs">
                    Incomplete Teams Seeking Members in Your Institution
                  </span>
                  <span className="text-[11px] text-[#8B7E74] font-bold">
                    Live Roster Feed
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-1">
                  {incompleteTeams.length === 0 && jobPostsList.length === 0 ? (
                    <div className="col-span-2 text-xs text-[#8B7E74] italic text-center py-12 bg-[#FAF6F0] rounded-2xl border border-[#D8CFBC]">
                      No incomplete teams or active vacancies posted yet in your
                      institution.
                    </div>
                  ) : (
                    (incompleteTeams.length > 0
                      ? incompleteTeams
                      : jobPostsList
                    ).map((item: any, idx: number) => (
                      <div
                        key={item.id || idx}
                        className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] shadow-2xs flex flex-col justify-between gap-3 hover:border-[#1B4332] transition-all"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h5 className="font-black text-sm text-[#1B4332] truncate">
                              {item.name ||
                                item.role_title ||
                                "Team Seeking Members"}
                            </h5>
                            {item.ps_title && (
                              <span className="px-2 py-0.5 rounded bg-white text-[#8B5A2B] text-[9px] font-black uppercase border border-[#D8CFBC] shrink-0">
                                {item.ps_title}
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs text-[#5C5248] font-medium line-clamp-2">
                              {item.description}
                            </p>
                          )}
                          {Array.isArray(item.required_skills) &&
                            item.required_skills.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {item.required_skills.map((sk: string) => (
                                  <span
                                    key={sk}
                                    className="px-2 py-0.5 rounded bg-white text-[#243238] text-[9px] font-bold border border-[#D8CFBC]"
                                  >
                                    {sk}
                                  </span>
                                ))}
                              </div>
                            )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const targetTeamId =
                              item.team_id ||
                              (item.id && !String(item.id).startsWith("TEAM-")
                                ? item.id
                                : null);
                            if (targetTeamId && selectedEvent?.id) {
                              navigate(
                                `/events/${selectedEvent.id}/teams/${targetTeamId}`,
                              );
                            } else {
                              toast.error("Team profile not available.");
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-white border border-[#D8CFBC] hover:bg-[#1B4332] hover:text-white text-xs font-bold text-[#1B4332] transition-all cursor-pointer shadow-2xs text-center"
                        >
                          View Team & Apply
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  const renderInvitationsModal = () => {
    if (!isInvitationsModalOpen) return null;
    return createPortal(
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity"
          onClick={() => setIsInvitationsModalOpen(false)}
        />
        <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#FAF8F5] border border-[#E8DFD1] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
          {/* MODAL HEADER */}
          <div className="p-5 bg-white border-b border-[#E8DFD1] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-center text-[#8B5A2B]">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-stone-900">
                    {isMentorUser
                      ? "Mentorship Invitations"
                      : "Team Invitations"}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      mentorInvitations.length > 0
                        ? "bg-amber-100 text-amber-900 border border-amber-300"
                        : "bg-[#FAF6F0] text-stone-600 border border-[#E8DFD1]"
                    }`}
                  >
                    {mentorInvitations.length} Pending
                  </span>
                </div>
                <p className="text-xs text-stone-500 font-medium">
                  {isMentorUser
                    ? "Advisory requests sent by student teams for this event."
                    : "Invitations sent by team leaders to join their squad for this event."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleFetchInvites(false)}
                disabled={isFetchingInvites}
                title="Refresh invitations"
                className="p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 transition-all cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isFetchingInvites ? "animate-spin" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={() => setIsInvitationsModalOpen(false)}
                className="p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* MODAL BODY */}
          <div className="p-6 space-y-4 overflow-y-auto max-h-[60vh]">
            {mentorInvitations.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-[#E8DFD1] space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-stone-400 flex items-center justify-center mx-auto">
                  <Mail className="w-6 h-6 text-stone-400" />
                </div>
                <h4 className="text-sm font-black text-stone-900">
                  {isMentorUser
                    ? "No Pending Mentorship Invitations"
                    : "No Pending Team Invitations"}
                </h4>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  {isMentorUser
                    ? "When student team leaders invite you as their project advisor, their invitations will appear here for one-click acceptance."
                    : "When a team leader invites you to join their squad, their invitation will appear here for you to review and accept."}
                </p>
                <button
                  type="button"
                  onClick={() => handleFetchInvites(false)}
                  disabled={isFetchingInvites}
                  className="px-4 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-stone-700 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isFetchingInvites ? "animate-spin" : ""}`}
                  />
                  <span>
                    {isFetchingInvites ? "Checking..." : "Check Again"}
                  </span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {mentorInvitations.map((inv: any) => {
                  const invTeam = inv.team || {};
                  const challenge = invTeam.Challenge || {};
                  const isMentorInv =
                    inv.role === "mentor" || inv.type === "mentor_invite";
                  return (
                    <div
                      key={inv.id}
                      className="p-5 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase tracking-wide">
                          {isMentorInv
                            ? "Faculty Advisory Invite"
                            : `Role: ${inv.role || "Teammate"}`}
                        </span>
                        <span className="text-[10px] font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 uppercase tracking-wide">
                          Pending Response
                        </span>
                      </div>

                      <div>
                        <h4 className="text-base font-black text-stone-900">
                          {invTeam.name || "Student Team"}
                        </h4>
                        {inv.created_at && (
                          <span className="text-[10px] text-stone-400 font-medium">
                            Received{" "}
                            {new Date(inv.created_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-1">
                        <span className="text-[10px] font-black uppercase text-stone-400 tracking-wider block">
                          Target Problem Statement
                        </span>
                        <p className="text-xs font-bold text-stone-900 line-clamp-2">
                          {challenge.title ||
                            invTeam.project_title ||
                            "Problem Statement Selected"}
                        </p>
                        {challenge.submitting_entity && (
                          <span className="text-[10px] text-[#1B4332] font-semibold block pt-0.5">
                            {challenge.submitting_entity}
                          </span>
                        )}
                      </div>

                      {inv.message && (
                        <p className="text-xs text-stone-600 font-medium italic bg-amber-50/50 p-2.5 rounded-xl border border-amber-100">
                          "{inv.message}"
                        </p>
                      )}

                      <div className="pt-2 border-t border-stone-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeclineInvitation(inv.id)}
                          className="px-4 py-2 rounded-xl bg-white border border-[#D8CFBC] hover:bg-stone-50 text-xs font-bold text-stone-700 transition-all cursor-pointer"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAcceptInvitation(inv.id)}
                          className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                        >
                          <CheckCheck className="w-4 h-4" />
                          <span>
                            {isMentorInv
                              ? "Accept Mentorship"
                              : "Accept & Join Team"}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* MODAL FOOTER */}
          <div className="p-4 bg-white border-t border-[#E8DFD1] flex justify-end">
            <button
              type="button"
              onClick={() => setIsInvitationsModalOpen(false)}
              className="px-5 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-bold text-stone-700 transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );
  };

  const renderTeamCard = (teamItem: any) => {
    const isEvaluated = Boolean(teamItem.is_evaluated || teamItem.evaluation);
    const evalScore =
      teamItem.total_score || teamItem.evaluation?.total_score || 0;
    const status = teamItem.project_profile_status || teamItem.status || "draft";
    const isCharterActive =
      status === "active" || status === "approved" || Boolean(teamItem.is_locked);

    const challengeTitle =
      teamItem.Challenge?.title ||
      teamItem.problem_statement_title ||
      teamItem.project_title ||
      teamItem.ps_title ||
      "Selected Problem Statement";
    const categoryName =
      teamItem.category ||
      teamItem.Challenge?.category ||
      teamItem.Challenge?.domain ||
      teamItem.domain ||
      "";
    const trackName =
      teamItem.theme_track ||
      teamItem.Challenge?.track ||
      teamItem.Challenge?.theme ||
      teamItem.Challenge?.category ||
      teamItem.domain ||
      "General Track";

    const psCode =
      teamItem.Challenge?.ps_id ||
      teamItem.Challenge?.code ||
      teamItem.Challenge?.psId ||
      teamItem.Challenge?.id_code ||
      teamItem.ps_id ||
      teamItem.problem_statement_id ||
      teamItem.ps_code ||
      (teamItem.challenge_id
        ? `PS-${String(teamItem.challenge_id).substring(0, 6).toUpperCase()}`
        : null);

    // Public College & Department Info
    const collegeInfo =
      teamItem.college_institution ||
      teamItem.Leader?.college_institution ||
      teamItem.department ||
      (Array.isArray(teamItem.TeamMembers) &&
        teamItem.TeamMembers.find((m: any) => m.User?.college_institution)?.User
          ?.college_institution) ||
      (Array.isArray(teamItem.TeamMembers) &&
        teamItem.TeamMembers.find((m: any) => m.User?.department)?.User
          ?.department) ||
      "Academic Institution";

    const allMembers: any[] = Array.isArray(teamItem.TeamMembers)
      ? teamItem.TeamMembers
      : [];

    const studentMembers = allMembers.filter((tm: any) => {
      const isMentorTm =
        tm.role === "mentor" ||
        tm.role === "advisor" ||
        tm.User?.role === "faculty" ||
        tm.User?.role === "mentor" ||
        tm.User?.role === "industry_expert" ||
        Boolean(tm.User?.mentor_type) ||
        (teamItem.mentor_id &&
          (tm.iam_user_id === teamItem.mentor_id ||
            tm.User?.id === teamItem.mentor_id)) ||
        (user?.id &&
          (tm.iam_user_id === user.id || tm.User?.id === user.id));
      return !isMentorTm;
    });

    return (
      <div
        key={teamItem.id}
        onClick={() => handleTeamCardClick(teamItem)}
        className="p-6 rounded-3xl bg-white border border-[#E8DFD1] hover:border-[#1B4332] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 group min-h-[230px] text-left"
      >
        <div className="space-y-3.5">
          {/* TOP ROW: PS ID + STATUS + ROLE BADGES */}
          <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-2.5 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {psCode ? (
                <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-300 font-mono font-bold text-[10px]">
                  {psCode}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-md bg-[#FAF8F5] text-stone-700 border border-[#D8CFBC] font-mono font-bold text-[10px]">
                  {teamItem.code || "TEAM"}
                </span>
              )}

              <span
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                  isCharterActive
                    ? "bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9]"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {isCharterActive ? "Charter Finalized" : "Formation in Progress"}
              </span>

              {/* Role Badges */}
              {teamItem.canMentor && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9px] font-black uppercase flex items-center gap-1">
                  <ShieldCheck className="w-2.5 h-2.5 text-emerald-700" />
                  <span>Mentoring</span>
                </span>
              )}

              {teamItem.canEvaluate &&
                (isEvaluated ? (
                  <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 border border-purple-300 text-[9px] font-black uppercase flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5 text-purple-700" />
                    <span>Evaluated • {evalScore} pts</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-black uppercase flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-amber-700" />
                    <span>Pending Eval</span>
                  </span>
                ))}
            </div>
          </div>

          {/* TEAM NAME & PUBLIC COLLEGE INFO */}
          <div>
            <h4 className="text-base font-black text-stone-900 group-hover:text-[#1B4332] transition-colors leading-snug line-clamp-1">
              {teamItem.name}
            </h4>
            <p className="text-[11px] text-[#2D6A4F] font-bold mt-1 flex items-center gap-1.5 truncate">
              <Building2 className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0" />
              <span className="truncate">{collegeInfo}</span>
            </p>
          </div>

          {/* PROBLEM STATEMENT BOX */}
          <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-1">
            <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wider text-stone-400 gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>Problem Statement</span>
                {psCode && (
                  <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-300 font-mono font-bold text-[9px]">
                    {psCode}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[#1B4332] truncate max-w-[180px]">
                {categoryName && (
                  <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[9px] font-bold">
                    {categoryName}
                  </span>
                )}
                <span className="truncate">{trackName}</span>
              </div>
            </div>
            <p className="text-xs font-bold text-stone-800 line-clamp-2 leading-snug">
              {challengeTitle}
            </p>
          </div>

          {/* STUDENT TEAM ROSTER */}
          <div className="space-y-1 pt-0.5">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-stone-400">
              <span>
                Members ({studentMembers.length || teamItem.members_count || 1})
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {studentMembers.length === 0 ? (
                <span className="text-xs text-stone-400 italic">
                  {teamItem.members_count
                    ? `${teamItem.members_count} team members`
                    : "Team roster active"}
                </span>
              ) : (
                studentMembers.slice(0, 5).map((tm: any, tmIdx: number) => {
                  const uName =
                    tm.User?.display_name || tm.User?.name || "Member";
                  const isLead = tm.is_leader;
                  return (
                    <span
                      key={tmIdx}
                      className="px-2 py-0.5 rounded-lg bg-white border border-[#D8CFBC] text-[11px] font-bold text-stone-700 flex items-center gap-1 shadow-2xs"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${isLead ? "bg-emerald-500" : "bg-stone-400"}`}
                      />
                      <span className="truncate max-w-[110px]">{uName}</span>
                      {isLead && (
                        <span className="text-[8px] font-black uppercase text-[#1B4332]">
                          (Lead)
                        </span>
                      )}
                    </span>
                  );
                })
              )}
              {studentMembers.length > 5 && (
                <span className="text-[10px] font-bold text-stone-500 px-1.5 py-0.5">
                  +{studentMembers.length - 5}
                </span>
              )}
            </div>
          </div>

          {/* MENTOR & EVALUATOR ATTRIBUTION STRIP */}
          {(teamItem.mentored_by_text || teamItem.evaluated_by_text || (teamItem.canEvaluate && !isEvaluated)) && (
            <div className="pt-2 border-t border-stone-100 space-y-1.5">
              {teamItem.mentored_by_text && (
                <div className="flex items-center gap-1.5 text-[11px] text-[#1B4332] bg-[#E8F5E9]/70 border border-[#C8E6C9] px-2.5 py-1 rounded-xl font-bold shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                  <span className="truncate">{teamItem.mentored_by_text}</span>
                </div>
              )}

              {teamItem.evaluated_by_text && (
                <div className="flex items-center justify-between gap-1.5 text-[11px] text-purple-900 bg-purple-50/80 border border-purple-200 px-2.5 py-1 rounded-xl font-bold shadow-2xs">
                  <div className="flex items-center gap-1.5 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                    <span className="truncate">{teamItem.evaluated_by_text}</span>
                  </div>
                  {evalScore > 0 && (
                    <span className="shrink-0 text-[10px] font-black text-purple-800 bg-purple-100/90 px-1.5 py-0.2 rounded-md">
                      {evalScore} pts
                    </span>
                  )}
                </div>
              )}

              {teamItem.canEvaluate && !isEvaluated && !teamItem.evaluated_by_text && (
                <div className="flex items-center gap-1.5 text-[11px] text-amber-900 bg-amber-50/70 border border-amber-200 px-2.5 py-1 rounded-xl font-bold shadow-2xs">
                  <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span className="truncate">Pending your evaluation</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* FOOTER BUTTON */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between mt-3">
          <span className="text-xs font-black text-[#1B4332]">
            {teamItem.canMentor && teamItem.canEvaluate
              ? "Choose Action →"
              : teamItem.canEvaluate
                ? "Open Rubric Evaluation →"
                : "Open Mentor Workspace →"}
          </span>
          <ChevronRight className="w-4 h-4 text-[#1B4332] group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    );
  };

  if (isMentorUser && selectedEvent) {
    return (
      <Layout>
        {/* CANDIDATE PROFILE DOSSIER MODAL */}
        <CandidateProfileModal
          isOpen={Boolean(selectedCandidateModal)}
          onClose={() => setSelectedCandidateModal(null)}
          candidate={selectedCandidateModal}
          actionButtonLabel="Close Profile Dossier"
          onInvite={() => setSelectedCandidateModal(null)}
        />

        {/* ADD REQUIRED ROLE MODAL */}
        {isAddingRoleModal &&
          createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
              <div
                className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity"
                onClick={() => setIsAddingRoleModal(false)}
              />
              <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[#FAF8F5] border border-[#E8DFD1] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-5 bg-white border-b border-[#E8DFD1] flex items-center justify-between">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase tracking-wider block mb-1">
                      Project Specification
                    </span>
                    <h3 className="text-lg font-black text-stone-900">
                      Define Required Project Role
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingRoleModal(false)}
                    className="p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleAddRoleSubmit}
                  className="p-6 space-y-4 overflow-y-auto"
                >
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                      Role Title *
                    </label>
                    <input
                      type="text"
                      value={newRoleTitle}
                      onChange={(e) => setNewRoleTitle(e.target.value)}
                      placeholder="e.g. Lead Full Stack Architect / ML Pipeline Engineer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                        Required Headcount
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={newRoleCount}
                        onChange={(e) =>
                          setNewRoleCount(Number(e.target.value))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-semibold text-stone-900 focus:outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                        Role Status
                      </label>
                      <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs font-bold text-amber-800">
                        Open for Allocation
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                      Required Skills & Competencies (comma separated)
                    </label>
                    <input
                      type="text"
                      value={newRoleSkills}
                      onChange={(e) => setNewRoleSkills(e.target.value)}
                      placeholder="e.g. React, TypeScript, Node.js, Docker, WebSockets"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                      Role Overview & Responsibilities
                    </label>
                    <textarea
                      rows={3}
                      value={newRoleResponsibilities}
                      onChange={(e) =>
                        setNewRoleResponsibilities(e.target.value)
                      }
                      placeholder="Outline the core responsibilities and deliverables expected from this role..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332]"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setIsAddingRoleModal(false)}
                      className="px-4 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-2xs"
                    >
                      Add Role to Charter
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body,
          )}

        {/* INVITATIONS MODAL */}
        {renderInvitationsModal()}

        <div className="w-full px-3 sm:px-6 py-6 space-y-6 bg-[#FAF8F5] min-h-[85vh]">
          {/* MENTOR HUB (OVERVIEW | NOTICE BOARD) */}
          <div className="space-y-6">
            {/* TOP MENTOR MASTHEAD & TABS BAR */}
            <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-[#E8DFD1]/60 pb-5">
                <div className="space-y-1.5 max-w-2xl">
                  <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
                    {selectedEvent.name} {userEventRoles ? `: ${userEventRoles}` : ""}
                  </h2>
                  <p className="text-xs text-stone-600 font-medium leading-relaxed max-w-xl">
                    Review your allotted project workspaces, coordinate directly
                    via team discussions, and monitor official event notice
                    broadcasts.
                  </p>
                </div>

                {/* TOP ACTIONS: VIEW ALL PROJECTS IN EVENT BUTTON + CHECK INVITES */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/events/${selectedEvent.id}/projects`)
                    }
                    className="px-4 py-2.5 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
                  >
                    <Compass className="w-4 h-4 text-emerald-300" />
                    <span>View All Projects in Event</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenInvitationsModal}
                    className={`px-4 py-2.5 rounded-2xl border transition-all cursor-pointer font-black text-xs flex items-center justify-center gap-2 shadow-2xs ${
                      mentorInvitations.length > 0
                        ? "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"
                        : "bg-[#FAF8F5] hover:bg-[#FAF6F0] border-[#D8CFBC] text-stone-700"
                    }`}
                  >
                    <Mail
                      className={`w-4 h-4 ${mentorInvitations.length > 0 ? "text-amber-700" : "text-stone-600"}`}
                    />
                    <span>Check Invites</span>
                    {mentorInvitations.length > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-black animate-pulse">
                        {mentorInvitations.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>


              {/* 2-TAB SELECTOR NAVIGATION (OVERVIEW & NOTICE BOARD) */}
              <div className="flex items-center justify-between flex-wrap gap-4 pt-1">
                <div className="flex items-center gap-2 bg-[#FAF6F0] p-1.5 rounded-2xl border border-[#E8DFD1]">
                  <button
                    type="button"
                    onClick={() => setMentorTab("overview")}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                      mentorTab === "overview"
                        ? "bg-white text-[#1B4332] shadow-xs border border-[#D8CFBC]"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Overview</span>
                    <span className="px-1.5 py-0.2 rounded-full bg-stone-200 text-stone-800 text-[10px] font-black">
                      {unifiedMentorTeams.length}
                    </span>
                    {userCanEvaluateAny && mentorAllocatedData?.pending_count > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black">
                        {mentorAllocatedData.pending_count} Pending
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMentorTab("notices")}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                      mentorTab === "notices"
                        ? "bg-white text-[#1B4332] shadow-xs border border-[#D8CFBC]"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Notice Board</span>
                    <span className="px-1.5 py-0.2 rounded-full bg-stone-200 text-stone-800 text-[10px] font-black">
                      {eventNotices.length}
                    </span>
                  </button>
                </div>

                <div className="text-xs font-bold text-stone-500 flex items-center gap-3">
                  <span>
                    <strong className="text-[#1B4332]">
                      {unifiedMentorTeams.length}
                    </strong>{" "}
                    Allocated Workspaces
                  </span>
                  {activeProjects.length > 0 && (
                    <>
                      <span className="text-stone-300">•</span>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/events/${selectedEvent.id}/projects`)
                        }
                        className="text-xs font-bold text-stone-600 hover:text-[#1B4332] hover:underline cursor-pointer"
                      >
                        <strong className="text-stone-800">
                          {activeProjects.length}
                        </strong>{" "}
                        Projects in Event
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ══════════════ TAB 1: UNIFIED OVERVIEW (MATRIX CONTROLS & CARDS) ══════════════ */}
            {mentorTab === "overview" && (
              <div className="w-full space-y-6">
                {/* 1. METRICS ROW */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Total Allocated */}
                  <div className="bg-white border border-[#E8DFD1] p-5 rounded-3xl shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-stone-500 uppercase tracking-wider">
                        Allocated Teams
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#1B4332] flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#1B4332] mt-2">
                      {unifiedMentorTeams.length}
                    </div>
                    <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                      Onboarded teams satisfying criteria
                    </p>
                  </div>

                  {/* Mentored Workspaces (if mentor) */}
                  {userCanMentorAny && (
                    <div className="bg-white border border-[#E8DFD1] p-5 rounded-3xl shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-stone-500 uppercase tracking-wider">
                          Mentorship Allotted
                        </span>
                        <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
                          <FolderOpen className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-black text-stone-900 mt-2">
                        {unifiedMentorTeams.filter((t: any) => t.canMentor).length}
                      </div>
                      <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                        Active workspaces with advisory rights
                      </p>
                    </div>
                  )}

                  {/* Evaluated count (if evaluator) */}
                  {userCanEvaluateAny && (
                    <div className="bg-white border border-[#E8DFD1] p-5 rounded-3xl shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-stone-500 uppercase tracking-wider">
                          Evaluations Completed
                        </span>
                        <div className="w-8 h-8 rounded-xl bg-green-100 text-green-800 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-black text-green-700 mt-2">
                        {mentorAllocatedData?.evaluated_count ||
                          unifiedMentorTeams.filter((t: any) => t.isEvaluated).length}
                      </div>
                      <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                        Rubrics scored & recorded
                      </p>
                    </div>
                  )}

                  {/* Pending Evaluation (if evaluator) or Event Progress */}
                  {userCanEvaluateAny ? (
                    <div className="bg-white border border-[#E8DFD1] p-5 rounded-3xl shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-stone-500 uppercase tracking-wider">
                          Pending Rubrics
                        </span>
                        <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                          <Clock className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-black text-amber-700 mt-2">
                        {mentorAllocatedData?.pending_count ??
                          unifiedMentorTeams.filter((t: any) => t.canEvaluate && !t.isEvaluated).length}
                      </div>
                      <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                        Awaiting assessment submission
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white border border-[#E8DFD1] p-5 rounded-3xl shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-stone-500 uppercase tracking-wider">
                          Event Progress
                        </span>
                        <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center">
                          <Rocket className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-2xl font-black text-purple-900 mt-2">
                        {activeProjects.length}
                      </div>
                      <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                        Total active charters in event
                      </p>
                    </div>
                  )}
                </div>

                {/* 2. MATRIX CONTROLS BAR: SEARCH, SORT, GROUP & DYNAMIC FILTER CHIPS */}
                <div className="p-5 bg-white border border-[#E8DFD1] rounded-3xl shadow-xs space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Live Search */}
                    <div className="relative flex-1 min-w-[260px] max-w-md">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={mentorSearchQuery}
                        onChange={(e) => setMentorSearchQuery(e.target.value)}
                        placeholder="Search by team, PS ID, challenge, code or student..."
                        className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#FAF8F5] border border-[#D8CFBC] text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332]"
                      />
                      {mentorSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setMentorSearchQuery("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Sort & Group Switchers */}
                    <div className="flex flex-wrap items-center gap-3">
                      {/* Sort Dropdown */}
                      <div className="flex items-center gap-1.5 bg-[#FAF8F5] px-3 py-1.5 rounded-xl border border-[#D8CFBC]">
                        <ArrowUpDown className="w-3.5 h-3.5 text-stone-500" />
                        <span className="text-[11px] font-bold text-stone-500">Sort:</span>
                        <select
                          value={mentorSortBy}
                          onChange={(e: any) => setMentorSortBy(e.target.value)}
                          className="bg-transparent text-xs font-black text-stone-800 focus:outline-none cursor-pointer"
                        >
                          <option value="ps_asc">Problem Statement (A–Z)</option>
                          <option value="team_asc">Team Name (A–Z)</option>
                          <option value="category_asc">Category (A–Z)</option>
                          <option value="theme_asc">Theme / Track (A–Z)</option>
                          <option value="created_desc">Date Created (Newest)</option>
                          {userCanEvaluateAny && (
                            <option value="eval_status">Evaluation Status (Pending First)</option>
                          )}
                        </select>
                      </div>

                      {/* Group By Switcher */}
                      <div className="flex items-center gap-1.5 bg-[#FAF8F5] px-3 py-1.5 rounded-xl border border-[#D8CFBC]">
                        <LayoutGrid className="w-3.5 h-3.5 text-stone-500" />
                        <span className="text-[11px] font-bold text-stone-500">Grouping:</span>
                        <select
                          value={mentorGroupBy}
                          onChange={(e: any) => setMentorGroupBy(e.target.value)}
                          className="bg-transparent text-xs font-black text-stone-800 focus:outline-none cursor-pointer"
                        >
                          <option value="grid">None (Flat Grid)</option>
                          <option value="problem_statement">By Problem Statement</option>
                          <option value="category">By Category</option>
                          <option value="theme">By Theme / Track</option>
                          <option value="status">By Charter Status</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Role & Activity Filter Chips (Strictly Gated by User Permissions) */}
                  <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-stone-100">
                    <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 flex items-center gap-1 mr-1">
                      <SlidersHorizontal className="w-3 h-3" />
                      Filter:
                    </span>
                    {availableRoleFilters.map((chip: any) => {
                      const isActive = mentorRoleFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setMentorRoleFilter(chip.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                            isActive
                              ? "bg-[#1B4332] text-white shadow-xs"
                              : "bg-[#FAF8F5] hover:bg-[#FAF6F0] text-stone-600 border border-[#E8DFD1]"
                          }`}
                        >
                          <span>{chip.label}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                              isActive ? "bg-white/20 text-white" : "bg-stone-200 text-stone-700"
                            }`}
                          >
                            {chip.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. TEAMS RENDERING (GRID OR GROUPED) */}
                {isLoadingAllocated ? (
                  <div className="p-16 rounded-3xl bg-white border border-[#E8DFD1] text-center space-y-4">
                    <Loader2 className="w-8 h-8 text-[#1B4332] animate-spin mx-auto" />
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                      Synchronizing allocated team workspaces & evaluations...
                    </p>
                  </div>
                ) : filteredAndSortedTeams.length === 0 ? (
                  <div className="p-16 rounded-3xl bg-white border border-[#E8DFD1] text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-center mx-auto text-stone-400">
                      <Users className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-black text-stone-800">
                        No Teams Match Current Filter
                      </h4>
                      <p className="text-xs text-stone-500 font-medium max-w-md mx-auto">
                        {mentorSearchQuery || mentorRoleFilter !== "all"
                          ? "Try clearing your search query or switching the activity filter chip."
                          : "No teams have been allocated or completed their onboarding criteria yet."}
                      </p>
                    </div>
                    {(mentorSearchQuery || mentorRoleFilter !== "all") && (
                      <button
                        type="button"
                        onClick={() => {
                          setMentorSearchQuery("");
                          setMentorRoleFilter("all");
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold hover:bg-[#123124] transition-all cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>
                ) : mentorGroupBy === "grid" ? (
                  /* FLAT GRID */
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredAndSortedTeams.map(renderTeamCard)}
                  </div>
                ) : mentorGroupBy === "problem_statement" ? (
                  /* GROUPED BY PROBLEM STATEMENT */
                  <div className="space-y-8">
                    {groupedByPS.map((group: any) => (
                      <div key={group.title} className="space-y-4">
                        <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-[#E8DFD1] shadow-2xs">
                          <div className="flex items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#1B4332]" />
                            <h4 className="text-sm font-black text-stone-900 line-clamp-1">
                              {group.title}
                            </h4>
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#1B4332] text-[10px] font-bold border border-emerald-200">
                              {group.track}
                            </span>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#E8DFD1] text-[11px] font-black text-stone-700 shrink-0">
                            {group.teams.length} {group.teams.length === 1 ? "Team" : "Teams"}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                          {group.teams.map(renderTeamCard)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : mentorGroupBy === "category" ? (
                  /* GROUPED BY CATEGORY */
                  <div className="space-y-8">
                    {groupedByCategory.map((group: any) => (
                      <div key={group.category} className="space-y-4">
                        <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-[#E8DFD1] shadow-2xs">
                          <div className="flex items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                            <h4 className="text-sm font-black text-stone-900 line-clamp-1">
                              Category: {group.category}
                            </h4>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#E8DFD1] text-[11px] font-black text-stone-700 shrink-0">
                            {group.teams.length} {group.teams.length === 1 ? "Team" : "Teams"}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                          {group.teams.map(renderTeamCard)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : mentorGroupBy === "theme" ? (
                  /* GROUPED BY THEME / TRACK */
                  <div className="space-y-8">
                    {groupedByTheme.map((group: any) => (
                      <div key={group.track} className="space-y-4">
                        <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-[#E8DFD1] shadow-2xs">
                          <div className="flex items-center gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#2D6A4F]" />
                            <h4 className="text-sm font-black text-stone-900 line-clamp-1">
                              Track: {group.track}
                            </h4>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#E8DFD1] text-[11px] font-black text-stone-700 shrink-0">
                            {group.teams.length} {group.teams.length === 1 ? "Team" : "Teams"}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                          {group.teams.map(renderTeamCard)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* GROUPED BY CHARTER STATUS */
                  <div className="space-y-8">
                    {groupedByStatus.map((group: any) => (
                      <div key={group.statusTitle} className="space-y-4">
                        <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-[#E8DFD1] shadow-2xs">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                group.statusTitle.includes("Active") ? "bg-emerald-500" : "bg-amber-500"
                              }`}
                            />
                            <h4 className="text-sm font-black text-stone-900">
                              {group.statusTitle}
                            </h4>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#E8DFD1] text-[11px] font-black text-stone-700 shrink-0">
                            {group.teams.length} {group.teams.length === 1 ? "Team" : "Teams"}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                          {group.teams.map(renderTeamCard)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ══════════════ TAB 2: NOTICE BOARD (STICKY CORKBOARD CANVAS) ══════════════ */}
            {mentorTab === "notices" && (
              <div className="space-y-6">
                {/* Top Notice Board Header */}
                <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-3 py-0.5 rounded-full bg-[#E2ECE9] text-[#1B4332] border border-[#2D6A4F]/30 text-[10px] font-black uppercase tracking-wider">
                        Official Board
                      </span>
                      <span className="text-xs text-stone-400 font-bold">
                        •
                      </span>
                      <span className="text-xs font-bold text-stone-500">
                        Live Circulars & Announcements
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-stone-900 flex items-center gap-2">
                      <Pin className="w-5 h-5 text-[#8B5A2B]" />
                      <span>Event Notice Board</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800 text-xs font-bold">
                        {eventNotices.length} Notices
                      </span>
                    </h3>
                    <p className="text-xs text-stone-500 font-medium mt-1">
                      Official announcements, circulars, and assessment
                      guidelines broadcast by event organizers. Click any note
                      to view full details and attachments.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMentorTab("overview")}
                    className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-800 transition-all cursor-pointer shrink-0"
                  >
                    ← Back to Overview
                  </button>
                </div>

                {/* Corkboard Canvas */}
                <div
                  className="w-full min-h-[560px] rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl border-8 border-[#8B5A2B]"
                  style={{
                    backgroundColor: "#D9C8A9",
                    backgroundImage: `
                        radial-gradient(#B89E72 2px, transparent 2px),
                        radial-gradient(#8C734B 1px, transparent 1px)
                      `,
                    backgroundSize: "24px 24px, 12px 12px",
                    boxShadow:
                      "inset 0 0 40px rgba(74, 43, 14, 0.45), 0 20px 30px -10px rgba(0,0,0,0.3)",
                  }}
                >
                  <div className="absolute inset-0 pointer-events-none rounded-2xl border-4 border-black/15 shadow-inner" />

                  {isLoadingNotices ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                      <div className="w-10 h-10 border-4 border-[#8B5A2B] border-t-transparent rounded-full animate-spin mb-3" />
                      <span className="text-sm font-black text-[#5A3A1B] uppercase tracking-wider">
                        Loading notices from board...
                      </span>
                    </div>
                  ) : eventNotices.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto">
                      <div className="w-16 h-16 rounded-full bg-white/80 border-2 border-[#8B5A2B]/40 flex items-center justify-center text-2xl mb-3 shadow-lg">
                        📌
                      </div>
                      <h3 className="text-base font-black text-[#4A2E14] uppercase tracking-wider">
                        Notice Board is Clear
                      </h3>
                      <p className="text-xs text-[#5A3A1B] font-semibold mt-1">
                        No announcements have been pinned by organizers for this
                        event yet. Check back soon for updates.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7 relative z-10 items-start">
                      {eventNotices.map((notice, idx) => {
                        const noteColor =
                          notice.color ||
                          [
                            "yellow",
                            "blue",
                            "green",
                            "pink",
                            "purple",
                            "amber",
                          ][idx % 6];
                        const colorMap: Record<
                          string,
                          {
                            bg: string;
                            text: string;
                            border: string;
                            badge: string;
                            pinBg: string;
                          }
                        > = {
                          yellow: {
                            bg: "bg-[#FFF9C4]",
                            text: "text-[#4A3B00]",
                            border: "border-[#FFF176]",
                            badge: "bg-[#FFF176] text-[#4A3B00]",
                            pinBg: "bg-red-500",
                          },
                          blue: {
                            bg: "bg-[#E1F5FE]",
                            text: "text-[#01579B]",
                            border: "border-[#B3E5FC]",
                            badge: "bg-[#B3E5FC] text-[#01579B]",
                            pinBg: "bg-blue-600",
                          },
                          green: {
                            bg: "bg-[#E8F5E9]",
                            text: "text-[#1B5E20]",
                            border: "border-[#C8E6C9]",
                            badge: "bg-[#C8E6C9] text-[#1B5E20]",
                            pinBg: "bg-emerald-600",
                          },
                          pink: {
                            bg: "bg-[#FCE4EC]",
                            text: "text-[#880E4F]",
                            border: "border-[#F8BBD0]",
                            badge: "bg-[#F8BBD0] text-[#880E4F]",
                            pinBg: "bg-rose-500",
                          },
                          purple: {
                            bg: "bg-[#F3E5F5]",
                            text: "text-[#4A148C]",
                            border: "border-[#E1BEE7]",
                            badge: "bg-[#E1BEE7] text-[#4A148C]",
                            pinBg: "bg-purple-600",
                          },
                          amber: {
                            bg: "bg-[#FFF3E0]",
                            text: "text-[#E65100]",
                            border: "border-[#FFE0B2]",
                            badge: "bg-[#FFE0B2] text-[#E65100]",
                            pinBg: "bg-amber-600",
                          },
                        };
                        const theme = colorMap[noteColor] || colorMap.yellow;
                        const rot =
                          notice.rotation ?? (idx % 2 === 0 ? 1 : -1.5);
                        const author =
                          notice.author_name ||
                          notice.sender ||
                          "Event Organizers";
                        const dateStr = formatNoticeDate(notice);

                        return (
                          <motion.div
                            key={notice.id || idx}
                            whileHover={{ scale: 1.04, y: -6, zIndex: 30 }}
                            transition={{ duration: 0.2 }}
                            style={{ transform: `rotate(${rot}deg)` }}
                            onClick={() => setSelectedNoticeModal(notice)}
                            className={`relative p-5 rounded-2xl border-2 ${theme.border} ${theme.bg} shadow-lg hover:shadow-2xl cursor-pointer transition-shadow flex flex-col justify-between min-h-[250px] group`}
                          >
                            {/* 3D Pushpin Top */}
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center drop-shadow-md">
                              <div
                                className={`w-4 h-4 rounded-full ${theme.pinBg} border-2 border-black/30 shadow-inner flex items-center justify-center`}
                              >
                                <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
                              </div>
                              <div className="w-1 h-2 bg-gradient-to-b from-gray-400 to-gray-800 shadow-xs" />
                            </div>

                            <div>
                              <div className="flex items-center justify-between gap-2 pt-1 mb-2.5">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border border-black/10 ${theme.badge}`}
                                >
                                  {notice.category || "NOTICE"}
                                </span>

                                <div className="flex items-center gap-1.5">
                                  {notice.is_pinned && (
                                    <span className="text-[9px] font-black text-red-700 bg-red-100/80 px-1.5 py-0.2 rounded border border-red-300">
                                      📌 PINNED
                                    </span>
                                  )}
                                  <span className="text-[10px] font-bold text-gray-500">
                                    {dateStr}
                                  </span>
                                </div>
                              </div>

                              <h4
                                className={`text-sm sm:text-base font-black ${theme.text} tracking-tight leading-snug line-clamp-2 mb-2`}
                              >
                                {notice.title}
                              </h4>

                              <p className="text-xs text-gray-800 font-medium leading-relaxed line-clamp-3 mb-4">
                                {notice.content}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold text-gray-600 truncate">
                                By {author}
                              </span>

                              {notice.attachments &&
                                notice.attachments.length > 0 && (
                                  <span className="text-gray-700 flex items-center gap-1 bg-white/70 px-2 py-0.5 rounded-md border border-gray-300 shadow-2xs text-[10px] font-black shrink-0">
                                    <Paperclip className="w-3 h-3 text-[#1B4332]" />
                                    <span>{notice.attachments.length}</span>
                                  </span>
                                )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Notice Detail Modal - Root Level Portal */}
        {createPortal(
          <AnimatePresence>
            {selectedNoticeModal && (
              <div
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn"
                onClick={() => setSelectedNoticeModal(null)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 10 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 10 }}
                  onClick={(e) => e.stopPropagation()}
                  className="max-w-2xl w-full rounded-3xl border-4 border-[#D8CFBC] bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6 relative"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className="px-3 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9]">
                          {selectedNoticeModal.category || "NOTICE"}
                        </span>
                        {selectedNoticeModal.is_pinned && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-red-100 text-red-800 border border-red-300">
                            📌 PINNED NOTICE
                          </span>
                        )}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                        {selectedNoticeModal.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedNoticeModal(null)}
                      className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-600 font-semibold border-y border-stone-100 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#1B4332] text-white flex items-center justify-center font-black text-xs">
                        {
                          (selectedNoticeModal.author_name ||
                            selectedNoticeModal.sender ||
                            "E")[0]
                        }
                      </div>
                      <div>
                        <span className="font-black text-gray-900 block">
                          {selectedNoticeModal.author_name ||
                            selectedNoticeModal.sender ||
                            "Event Management"}
                        </span>
                        <span className="text-[10px] text-gray-500 block">
                          {selectedNoticeModal.author_role ||
                            "Organizing Committee"}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block font-bold text-gray-700">
                        {formatNoticeDate(selectedNoticeModal)}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {formatNoticeTime(selectedNoticeModal)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#FAF8F5] p-5 sm:p-6 rounded-2xl border border-[#E8DFD1] text-xs sm:text-sm text-gray-800 leading-relaxed font-medium whitespace-pre-wrap shadow-2xs">
                    {selectedNoticeModal.content}
                  </div>

                  {selectedNoticeModal.attachments &&
                    selectedNoticeModal.attachments.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
                          <Paperclip className="w-4 h-4 text-[#1B4332]" />
                          <span>
                            Attached Documents & Resources (
                            {selectedNoticeModal.attachments.length})
                          </span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedNoticeModal.attachments.map(
                            (file: any, idx: number) => (
                              <a
                                key={idx}
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-3.5 bg-white rounded-2xl border border-stone-200 hover:border-[#1B4332] hover:bg-[#FAF8F5] transition-all flex items-center justify-between gap-3 group shadow-2xs"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-8 h-8 rounded-xl bg-[#E2ECE9] text-[#1B4332] flex items-center justify-center shrink-0">
                                    <Paperclip className="w-4 h-4" />
                                  </div>
                                  <span className="text-xs font-bold text-gray-900 group-hover:text-[#1B4332] truncate">
                                    {file.name}
                                  </span>
                                </div>
                                <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#1B4332] shrink-0" />
                              </a>
                            ),
                          )}
                        </div>
                      </div>
                    )}

                  <div className="flex items-center justify-end pt-4 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setSelectedNoticeModal(null)}
                      className="px-6 py-2.5 bg-[#1B4332] hover:bg-[#123023] text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}

        {/* MENTOR RUBRIC SCORING MODAL */}
        {evaluatingTeamModal &&
          createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
              <div
                className="fixed inset-0"
                onClick={() => setEvaluatingTeamModal(null)}
              />
              <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-white border-2 border-[#D8CFBC] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 border-b-2 border-[#D8CFBC]/60 bg-[#FAF7F2] flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center">
                        <Award className="w-4 h-4" />
                      </span>
                      <h3 className="text-base font-black text-[#1B4332]">
                        Evaluate Team: {evaluatingTeamModal.name}
                      </h3>
                    </div>
                    <p className="text-xs text-stone-500 font-medium mt-1">
                      {evaluatingTeamModal.problem_statement_title || "General Hackathon Track"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEvaluatingTeamModal(null)}
                    className="w-8 h-8 rounded-xl bg-white border border-[#D8CFBC] text-stone-500 hover:text-stone-800 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Submission Links Preview */}
                {evaluatingTeamModal.submission && (
                  <div className="px-6 py-3 bg-emerald-50/60 border-b border-emerald-200/60 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-black text-emerald-900 uppercase">
                      Deliverable Artifacts:
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {evaluatingTeamModal.submission.submission_url && (
                        <a
                          href={evaluatingTeamModal.submission.submission_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-[10px] font-black flex items-center gap-1 hover:bg-emerald-50"
                        >
                          <ExternalLink className="w-3 h-3" /> Prototype
                        </a>
                      )}
                      {evaluatingTeamModal.submission.repository_url && (
                        <a
                          href={evaluatingTeamModal.submission.repository_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-stone-800 text-[10px] font-black flex items-center gap-1 hover:bg-stone-50"
                        >
                          <Github className="w-3 h-3" /> Repository
                        </a>
                      )}
                      {evaluatingTeamModal.submission.demo_video_url && (
                        <a
                          href={evaluatingTeamModal.submission.demo_video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-white border border-purple-300 text-purple-800 text-[10px] font-black flex items-center gap-1 hover:bg-purple-50"
                        >
                          <Video className="w-3 h-3" /> Video Demo
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Scoring Form Body */}
                <form
                  onSubmit={handleSubmitEvaluation}
                  className="flex-1 overflow-y-auto p-6 space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-[#1B4332] uppercase tracking-wider">
                        Rubric Criteria
                      </h4>
                      <span className="text-xs font-mono font-black text-[#993300]">
                        Total Score: {currentTotalScore} pts
                      </span>
                    </div>

                    {(
                      mentorAllocatedData?.rubric_template?.criteria || [
                        { name: "Innovation & Problem Solving", max_score: 25 },
                        { name: "Technical Execution & Architecture", max_score: 25 },
                        { name: "Impact & Feasibility", max_score: 25 },
                        { name: "UI / UX & Presentation", max_score: 25 },
                      ]
                    ).map((criterion: any, idx: number) => {
                      const cMax = Number(criterion.max_score) || 25;
                      const cVal = rubricScores[criterion.name] ?? Math.round(cMax * 0.7);

                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-xs font-black text-stone-900 block">
                                {criterion.name}
                              </span>
                              {criterion.description && (
                                <span className="text-[11px] text-stone-500 font-medium block">
                                  {criterion.description}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <input
                                type="number"
                                min={0}
                                max={cMax}
                                value={cVal}
                                onChange={(e) =>
                                  handleScoreChange(
                                    criterion.name,
                                    Number(e.target.value),
                                    cMax,
                                  )
                                }
                                className="w-16 px-2 py-1 bg-white border-2 border-[#D8CFBC] rounded-xl text-center text-xs font-black text-stone-900 focus:outline-none focus:border-[#1B4332]"
                              />
                              <span className="text-xs font-mono font-bold text-stone-400">
                                / {cMax}
                              </span>
                            </div>
                          </div>

                          <input
                            type="range"
                            min={0}
                            max={cMax}
                            value={cVal}
                            onChange={(e) =>
                              handleScoreChange(
                                criterion.name,
                                Number(e.target.value),
                                cMax,
                              )
                            }
                            className="w-full accent-[#1B4332] cursor-pointer"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Feedback Comments */}
                  <div className="space-y-4 pt-2 border-t border-[#E8DFD1]">
                    <div>
                      <label className="block text-xs font-black text-stone-800 uppercase tracking-wider mb-1">
                        Mentor Review &amp; Evaluation Feedback
                      </label>
                      <textarea
                        rows={3}
                        value={evalComments}
                        onChange={(e) => setEvalComments(e.target.value)}
                        placeholder="Provide mentoring advice, critique of architecture, code quality, or domain readiness..."
                        className="w-full p-3 bg-[#FAF8F5] border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-[#1B4332]"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-black text-emerald-800 uppercase tracking-wider mb-1">
                          Key Strengths
                        </label>
                        <input
                          type="text"
                          value={evalStrengths}
                          onChange={(e) => setEvalStrengths(e.target.value)}
                          placeholder="e.g. Clean UI, high reliability..."
                          className="w-full p-2.5 bg-[#FAF8F5] border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-[#1B4332]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-black text-amber-800 uppercase tracking-wider mb-1">
                          Areas for Improvement
                        </label>
                        <input
                          type="text"
                          value={evalImprovements}
                          onChange={(e) => setEvalImprovements(e.target.value)}
                          placeholder="e.g. Error handling, database indexes..."
                          className="w-full p-2.5 bg-[#FAF8F5] border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-[#1B4332]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t-2 border-[#D8CFBC]/60 flex items-center justify-between">
                    <div className="text-xs font-black text-stone-900">
                      Total Score:{" "}
                      <span className="text-[#993300] font-mono text-base font-black">
                        {currentTotalScore}
                      </span>{" "}
                      pts
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEvaluatingTeamModal(null)}
                        className="px-4 py-2 rounded-xl bg-white border border-[#D8CFBC] text-xs font-bold text-stone-700 cursor-pointer hover:bg-stone-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingEval}
                        className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>
                          {isSubmittingEval ? "Saving..." : "Submit Evaluation"}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>,
            document.body,
          )}

        {/* DUAL-PERMISSION ACTION CHOOSER MODAL (MENTOR VS EVALUATE) */}
        {promptActionModalTeam &&
          createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
              <div
                className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity"
                onClick={() => setPromptActionModalTeam(null)}
              />
              <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[#FAF8F5] border border-[#E8DFD1] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-6 bg-white border-b border-[#E8DFD1] flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] text-[10px] font-black uppercase tracking-wider">
                        Dual Allocation Access
                      </span>
                      <span className="text-xs font-mono font-bold text-stone-500">
                        {promptActionModalTeam.invite_code || "Team"}
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-stone-900">
                      {promptActionModalTeam.name}
                    </h3>
                    <p className="text-xs text-stone-600 font-medium">
                      You are authorized to both mentor and evaluate this team. Select an action to proceed.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPromptActionModalTeam(null)}
                    className="p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Body / Action Choices */}
                <div className="p-6 space-y-4">
                  {/* Option 1: Mentor Workspace */}
                  <div
                    onClick={() => {
                      const teamId = promptActionModalTeam.id;
                      setPromptActionModalTeam(null);
                      navigate(`/events/${selectedEvent.id}/projects/${teamId}`);
                    }}
                    className="p-5 rounded-2xl bg-white border-2 border-[#C8E6C9] hover:border-[#1B4332] hover:shadow-md transition-all cursor-pointer group flex items-start gap-4"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#E8F5E9] border border-[#C8E6C9] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <FolderOpen className="w-6 h-6 text-[#1B4332]" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-black text-stone-900 group-hover:text-[#1B4332] transition-colors">
                          Mentor Team Workspace
                        </h4>
                        <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-[#1B4332] group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <p className="text-xs text-stone-600 font-medium leading-relaxed">
                        Access team charter, problem inquiry canvas, review student submissions, and engage in workspace discussions.
                      </p>
                    </div>
                  </div>

                  {/* Option 2: Evaluate & Submit Rubric Scores */}
                  <div
                    onClick={() => {
                      const target = promptActionModalTeam;
                      setPromptActionModalTeam(null);
                      handleOpenEvaluationModal(target);
                    }}
                    className="p-5 rounded-2xl bg-white border-2 border-purple-200 hover:border-purple-600 hover:shadow-md transition-all cursor-pointer group flex items-start gap-4"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-purple-100 border border-purple-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Award className="w-6 h-6 text-purple-800" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-black text-stone-900 group-hover:text-purple-900 transition-colors">
                          Evaluate & Submit Rubric Scores
                        </h4>
                        <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-purple-900 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <p className="text-xs text-stone-600 font-medium leading-relaxed">
                        Assess project milestones against event rubric criteria, provide qualitative strengths/improvements, and lock scores.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="p-4 bg-white border-t border-[#E8DFD1] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setPromptActionModalTeam(null)}
                    className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )}
      </Layout>
    );
  }

  const isMyTeamsRoute = location.pathname.includes("/my-teams");

  // DEDICATED MULTI-TEAM SELECTION PAGE LAYER
  // Displays when explicitly on /my-teams route OR when user belongs to multiple teams and no single team workspace is active
  if (
    selectedEvent &&
    !isMentorUser &&
    (isMyTeamsRoute || (userTeams && userTeams.length > 1 && !team))
  ) {
    return (
      <Layout>
        {renderInvitationsModal()}
        <div className="w-full px-4 sm:px-6 lg:px-8 py-8 bg-[#FAF8F5] min-h-[calc(100vh-4rem)]">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Top Header Card */}
            <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1B4332] border border-emerald-300 text-[10px] font-black uppercase tracking-wider">
                    {selectedEvent.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold">
                    {userTeams.length} Team{userTeams.length === 1 ? "" : "s"}
                  </span>
                </div>
                <h1 className="text-2xl font-black text-stone-900">
                  Select Team Workspace
                </h1>
                <p className="text-xs text-stone-500 font-medium mt-1">
                  You are participating in multiple teams for this event. Select which team workspace you want to enter.
                </p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Join Another Team */}
                <button
                  type="button"
                  onClick={() => navigate(`/events/${selectedEvent.id}/join-team`)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#D8CFBC] text-[#1B4332] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  <UserPlus className="w-4 h-4 text-[#2D6A4F]" />
                  <span>Join Another Team</span>
                </button>

                {/* Create Team Button (Single Leadership per event restriction) */}
                {userTeams.some((t: any) => t.isLeader) ? (
                  <button
                    type="button"
                    disabled
                    title="A participant can lead at most one team per event."
                    className="px-4 py-2.5 rounded-xl bg-stone-100 text-stone-400 border border-stone-200 text-xs font-bold cursor-not-allowed flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-stone-400" />
                    <span>Create Team (1 Leader Limit)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(`/events/${selectedEvent.id}/create-team`)}
                    className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create New Team</span>
                  </button>
                )}
              </div>
            </div>

            {/* Teams Grid */}
            {userTeams.length === 0 ? (
              <div className="p-12 rounded-3xl bg-white border border-[#E8DFD1] text-center space-y-3">
                <Users className="w-12 h-12 text-stone-300 mx-auto" />
                <h3 className="text-base font-bold text-stone-700">No Active Teams</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  You are not currently a member of any teams for this event. Create a team or join an existing squad.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userTeams.map((myTeamItem: any) => {
                  const isLeader = Boolean(
                    myTeamItem.isLeader ||
                    myTeamItem.project_profile_assigned_to === user?.id ||
                    myTeamItem.meta_data?.leader_id === user?.id ||
                    myTeamItem.meta_data?.leader_iam_id === user?.id
                  );
                  const isOnboarded = isTeamFullyOnboarded(myTeamItem);
                  const psCode =
                    myTeamItem.Challenge?.ps_id ||
                    myTeamItem.Challenge?.code ||
                    myTeamItem.ps_id ||
                    myTeamItem.problem_statement_id ||
                    (myTeamItem.challenge_id ? `PS-${String(myTeamItem.challenge_id).substring(0, 6).toUpperCase()}` : null);
                  const challengeTitle =
                    myTeamItem.Challenge?.title ||
                    myTeamItem.problem_statement_title ||
                    myTeamItem.project_title ||
                    myTeamItem.ps_title ||
                    "General Problem Statement";
                  const trackName =
                    myTeamItem.Challenge?.track ||
                    myTeamItem.Challenge?.category ||
                    myTeamItem.domain ||
                    "General Track";

                  return (
                    <motion.div
                      key={myTeamItem.id}
                      whileHover={{ y: -4 }}
                      className="p-6 rounded-3xl bg-white border-2 border-[#E8DFD1] hover:border-[#1B4332] shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 text-left"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#FAF8F5] text-[#993300] border border-[#D8CFBC] font-mono font-bold text-xs">
                            {myTeamItem.code || myTeamItem.invite_code || "TEAM"}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              isLeader
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : "bg-blue-100 text-blue-900 border border-blue-200"
                            }`}
                          >
                            {isLeader ? "Team Leader" : "Team Member"}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-black text-stone-900 leading-tight">
                            {myTeamItem.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] font-medium text-stone-500 flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-stone-400" />
                              {myTeamItem.TeamMembers?.length || myTeamItem.members_count || 1} Members
                            </span>
                            <span className="text-stone-300">•</span>
                            <span className={`text-[10px] font-bold uppercase ${
                              isOnboarded ? "text-emerald-700" : "text-amber-700"
                            }`}>
                              {isOnboarded ? "Active Workspace" : "Formation Stage"}
                            </span>
                          </div>
                        </div>

                        <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-1">
                          <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wider text-stone-400 gap-1">
                            <div className="flex items-center gap-1.5">
                              <span>Problem Statement</span>
                              {psCode && (
                                <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-300 font-mono font-bold text-[9px]">
                                  {psCode}
                                </span>
                              )}
                            </div>
                            <span className="text-[#1B4332] truncate max-w-[120px]">
                              {trackName}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-stone-800 line-clamp-2 leading-snug">
                            {challengeTitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          const fullTeam = await EventService.getMyTeam(selectedEvent.id, myTeamItem.id);
                          if (fullTeam) {
                            setTeam(fullTeam);
                            const resolvedMembers =
                              fullTeam.TeamMembers ||
                              (fullTeam as any).team_members ||
                              [];
                            setTeamMembers(resolvedMembers);
                            if (isTeamFullyOnboarded(fullTeam)) {
                              navigate(`/events/${selectedEvent.id}/team-dashboard?teamId=${fullTeam.id}`);
                            } else {
                              navigate(`/events/${selectedEvent.id}/team-settings?teamId=${fullTeam.id}`);
                            }
                          }
                        }}
                        className="w-full py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer group"
                      >
                        <span>Enter Workspace</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  if (!team && selectedEvent) {
    const emptyColors = {
      primary: "#8B5A2B",
      primaryLight: "#C66B3D",
      primaryDark: "#2C1810",
      secondary: "#A67B5B",
      tertiary: "#C4A882",
      surface: "#FDF6E9",
      textPrimary: "#2C1810",
      textSecondary: "#8B5A2B",
      textTertiary: "#A68B6B",
      success: "#3D4B3D",
      border: "rgba(139, 90, 43, 0.15)",
      shadow: "rgba(44, 24, 16, 0.04)",
      shadowStrong: "rgba(44, 24, 16, 0.10)",
      gradientPrimary: "linear-gradient(135deg, #8B5A2B, #C66B3D)",
      gradientSuccess: "linear-gradient(135deg, #3D4B3D, #5A6B5A)",
    };

    return (
      <Layout>
        {renderInvitationsModal()}

        <div className="w-full px-4 sm:px-6 lg:px-8 py-10 bg-[#FBF9F5] font-sans min-h-[calc(100vh-4rem)] flex items-center justify-center">
          <div className="max-w-5xl w-full space-y-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl md:text-5xl font-bold mb-3"
                style={{
                  color: emptyColors.textPrimary,
                  letterSpacing: "-0.02em",
                }}
              >
                Welcome to your
                <span
                  className="block mt-1"
                  style={{ color: emptyColors.primaryLight }}
                >
                  Team Workspace
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-base max-w-2xl mx-auto"
                style={{ color: emptyColors.textSecondary }}
              >
                Your canvas is blank, but your potential isn't.
                <span
                  className="block mt-1 text-sm"
                  style={{ color: emptyColors.textTertiary }}
                >
                  Start your journey by creating a new team or joining an
                  existing squad.
                </span>
              </motion.p>
            </motion.div>

            {/* ═══════ INCOMING TEAM INVITATIONS BANNER / BUTTON ═══════ */}
            {mentorInvitations && mentorInvitations.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto mb-6 p-4 sm:p-5 rounded-3xl bg-linear-to-r from-amber-50 to-orange-50 border-2 border-amber-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-black text-amber-950">
                        You have {mentorInvitations.length} pending team
                        invitation{mentorInvitations.length > 1 ? "s" : ""}!
                      </h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-black uppercase tracking-wide">
                        Action Required
                      </span>
                    </div>
                    <p className="text-xs text-amber-800 mt-0.5 font-medium">
                      A team leader has invited you to join their team for this
                      event. Review details and respond.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenInvitationsModal}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shrink-0 shadow-xs flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>View Invitations ({mentorInvitations.length})</span>
                </button>
              </motion.div>
            ) : (
              <div className="max-w-4xl mx-auto mb-5 flex justify-end">
                <button
                  type="button"
                  onClick={handleOpenInvitationsModal}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#D8CFBC] text-[#1B4332] text-xs font-bold transition-all cursor-pointer shadow-2xs flex items-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5 text-[#8B7E74]" />
                  <span>View Invitations</span>
                </button>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {/* ═══════ CARD 1: CREATE TEAM CARD ═══════ */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                whileHover={{
                  y: -8,
                  boxShadow: `0 24px 48px ${emptyColors.shadowStrong}`,
                }}
                className="relative group cursor-pointer rounded-2xl overflow-hidden"
                style={{
                  backgroundColor: emptyColors.surface,
                  border: `1px solid ${emptyColors.border}`,
                  boxShadow: `0 8px 24px ${emptyColors.shadow}`,
                }}
                onClick={() => {
                  if (!isProfileComplete) {
                    toast.error(
                      "Please complete your institutional profile first",
                    );
                    return;
                  }
                  navigate(`/events/${selectedEvent.id}/create-team`);
                }}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: emptyColors.gradientPrimary }}
                />

                <div className="p-6 flex flex-col justify-between h-full min-h-[260px]">
                  <div>
                    <div className="flex items-start justify-between mb-5">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                        style={{
                          background: emptyColors.gradientPrimary,
                          boxShadow: `0 12px 24px ${emptyColors.primary}30`,
                        }}
                      >
                        <Rocket className="w-7 h-7 text-white" />
                      </div>

                      <div
                        className="px-3 py-1.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${emptyColors.primary}12`,
                          color: emptyColors.primary,
                          border: `1px solid ${emptyColors.border}`,
                        }}
                      >
                        Start Fresh
                      </div>
                    </div>

                    <h3
                      className="text-xl font-bold mb-1.5"
                      style={{ color: emptyColors.textPrimary }}
                    >
                      Create New Team
                    </h3>

                    <p
                      className="text-sm mb-5 leading-relaxed"
                      style={{ color: emptyColors.textSecondary }}
                    >
                      Bring your ideas to life. Register as Team Leader and
                      build something amazing with your team.
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-2">
                    <motion.div
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-1 font-semibold"
                      style={{ color: emptyColors.primary }}
                    >
                      <span className="text-sm">Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  </div>
                </div>

                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at top right, ${emptyColors.primary}08, transparent 70%)`,
                  }}
                />
              </motion.div>

              {/* ═══════ CARD 2: JOIN TEAM CARD ═══════ */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 100 }}
                whileHover={{
                  y: -8,
                  boxShadow: `0 24px 48px ${emptyColors.shadowStrong}`,
                }}
                className="relative group cursor-pointer rounded-2xl overflow-hidden"
                style={{
                  backgroundColor: emptyColors.surface,
                  border: `1px solid ${emptyColors.border}`,
                  boxShadow: `0 8px 24px ${emptyColors.shadow}`,
                }}
                onClick={() =>
                  navigate(`/events/${selectedEvent.id}/join-team`)
                }
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: emptyColors.gradientSuccess }}
                />

                <div className="p-6 flex flex-col justify-between h-full min-h-[260px]">
                  <div>
                    <div className="flex items-start justify-between mb-5">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                        style={{
                          background: emptyColors.gradientSuccess,
                          boxShadow: `0 12px 24px ${emptyColors.success}30`,
                        }}
                      >
                        <HeartHandshake className="w-7 h-7 text-white" />
                      </div>

                      <div
                        className="px-3 py-1.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${emptyColors.success}12`,
                          color: emptyColors.success,
                          border: `1px solid ${emptyColors.border}`,
                        }}
                      >
                        Join Team
                      </div>
                    </div>

                    <h3
                      className="text-xl font-bold mb-1.5"
                      style={{ color: emptyColors.textPrimary }}
                    >
                      Join Existing Team
                    </h3>

                    <p
                      className="text-sm mb-5 leading-relaxed"
                      style={{ color: emptyColors.textSecondary }}
                    >
                      Collaborate with others. Find a team that matches your
                      skills and start contributing.
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-2">
                    <motion.div
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-1 font-semibold"
                      style={{ color: emptyColors.success }}
                    >
                      <span className="text-sm">Find Your Team</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  </div>
                </div>

                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at top right, ${emptyColors.success}08, transparent 70%)`,
                  }}
                />
              </motion.div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!team) return null;

  const teamConstraints = checkTeamConstraints();
  const isCriteriaMet = teamConstraints.passed || isTeamFormationLocked;
  const isTeamOnboarded = isTeamFullyOnboarded(team);

  const isTeamSettingsRoute = location.pathname.includes("/team-settings");
  const isTeamDashboardRoute =
    location.pathname.includes("/team-dashboard") ||
    location.pathname.includes("/workspace");

  // Governance / Team Settings Visibility:
  // - For newly formed teams (!isTeamOnboarded): must stay on team-settings until criteria met
  // - Once onboarded: both leader and members can navigate to /team-settings
  //   (Leader has edit capability, Members have read-only view)
  const showTeamSettings =
    isTeamSettingsRoute ||
    (!isTeamDashboardRoute && !isTeamOnboarded && !isCriteriaMet);

  const handleConfirmRemoveMember = async () => {
    if (!memberToDelete || !team?.id) return;
    setIsDeletingMember(true);
    try {
      const memberId =
        memberToDelete.id ||
        memberToDelete.iam_user_id ||
        memberToDelete.User?.id;
      const memberEmail = (
        memberToDelete.User?.email ||
        memberToDelete.email ||
        ""
      )
        .trim()
        .toLowerCase();
      const invitationId =
        memberToDelete.invitation_id || memberToDelete.invitationId;
      const teamMemberId =
        memberToDelete.team_member_id || memberToDelete.teamMemberId;

      await EventService.removeTeamMember(team.id, memberId, {
        email: memberEmail,
        invitationId,
        teamMemberId,
      });
      toast.success(
        `${memberToDelete.User?.display_name || memberToDelete.User?.name || "Member"} removed from team.`,
      );

      const targetMemberId = memberToDelete.id;
      const targetIamId =
        memberToDelete.iam_user_id ||
        memberToDelete.User?.id ||
        memberToDelete.user_id;
      const targetEmail = (
        memberToDelete.User?.email ||
        memberToDelete.email ||
        ""
      )
        .trim()
        .toLowerCase();

      const updatedMembers = teamMembers.filter((m: any) => {
        const isLeader =
          m.is_leader || m.role === "team_leader" || m.role === "leader";
        if (isLeader) return true;

        if (targetMemberId && m.id && m.id === targetMemberId) return false;
        if (targetIamId) {
          const mIamId = m.iam_user_id || m.user_id || m.User?.id;
          if (mIamId && mIamId === targetIamId) return false;
        }
        if (targetEmail) {
          const mEmail = (m.User?.email || m.email || "").trim().toLowerCase();
          if (mEmail && mEmail === targetEmail) return false;
        }
        return true;
      });
      setTeamMembers(updatedMembers);

      if (
        isMentorMember(memberToDelete) ||
        (targetIamId && team.mentor_id === targetIamId)
      ) {
        setOnboardedMentor(null);
        setTeam((prev: any) =>
          prev
            ? {
                ...prev,
                mentor_id: null,
                mentor_name: null,
                mentor_email: null,
                mentor_status: null,
              }
            : prev,
        );
      }

      if (selectedEvent?.id) {
        const fresh = await EventService.getMyTeam(selectedEvent.id, team.id);
        if (fresh) {
          setTeam(fresh);
          const resolvedMembers =
            fresh.TeamMembers ||
            (fresh as any).team_members ||
            (fresh as any).members ||
            [];
          setTeamMembers(resolvedMembers);
        }
      }

      emitRealtimeEvent({
        type: "team:updated",
        eventId: selectedEvent?.id || eventId,
        teamId: team.id,
      });
      setMemberToDelete(null);
    } catch (err: any) {
      toast.error(
        err?.response?.data?.error?.message ||
          err?.message ||
          "Failed to remove team member.",
      );
    } finally {
      setIsDeletingMember(false);
    }
  };

  const handleConfirmRemoveMentor = async () => {
    if (!team?.id) return;
    setIsRemovingMentor(true);
    try {
      await EventService.removeMentor(team.id);
      toast.success("Faculty advisor / mentor removed from team successfully.");
      setOnboardedMentor(null);
      setTeam((prev: any) =>
        prev
          ? {
              ...prev,
              mentor_id: null,
              mentor_name: null,
              mentor_email: null,
              mentor_status: null,
              mentor_requests: [],
            }
          : prev,
      );

      if (selectedEvent?.id) {
        const fresh = await EventService.getMyTeam(selectedEvent.id, team.id);
        if (fresh) {
          setTeam(fresh);
          const resolvedMembers =
            fresh.TeamMembers ||
            (fresh as any).team_members ||
            (fresh as any).members ||
            [];
          setTeamMembers(resolvedMembers);
        }
      }

      emitRealtimeEvent({
        type: "team:updated",
        eventId: selectedEvent?.id || eventId,
        teamId: team.id,
      });
      setIsRemovingMentorModalOpen(false);
    } catch (err: any) {
      toast.error(
        err?.response?.data?.error?.message ||
          err?.message ||
          "Failed to remove mentor.",
      );
    } finally {
      setIsRemovingMentor(false);
    }
  };

  const handleCompleteOnboardingAndGoDashboard = async () => {
    if (!team?.id) return;
    if (!teamConstraints.passed) {
      toast.error(
        "Action Not Allowed: You cannot proceed to the Team Dashboard until all mandatory team formation criteria are fulfilled.",
        { id: "team-criteria-incomplete" }
      );
      return;
    }
    try {
      localStorage.setItem(`team_onboarded_${team.id}`, "true");
    } catch {}

    setTeam((prev: any) => {
      if (!prev) return prev;
      let meta: any = prev.meta_data;
      if (typeof meta === "string") {
        try {
          meta = JSON.parse(meta);
        } catch {
          meta = {};
        }
      }
      return {
        ...prev,
        meta_data: { ...(meta || {}), has_completed_onboarding: true },
      };
    });

    try {
      await EventService.updateTeamProfile(team.id, {
        meta_data: { has_completed_onboarding: true },
      });
    } catch (err) {
      console.warn("Could not persist onboarding state to backend:", err);
    }

    toast.success("Team setup complete! Welcome to your dashboard.");
    navigate(`/events/${selectedEvent?.id || eventId}/team-dashboard`);
  };

  const handleConfirmLeaveTeam = async () => {
    if (!team?.id) return;
    const cleanReason = leaveReason.trim();
    if (!cleanReason || cleanReason.length < 5) {
      toast.error("Please provide a reason with at least 5 characters to leave the team.");
      return;
    }

    if (isCurrentUserLeader && otherEligibleLeaders.length > 0 && !leaveReplacementLeaderId) {
      toast.error("Please select an active team member to appoint as the new team leader.");
      return;
    }

    setIsLeavingTeam(true);
    try {
      const res = await EventService.leaveTeam(team.id, {
        reason: cleanReason,
        replacementLeaderId: leaveReplacementLeaderId || undefined,
      });

      toast.success(res?.message || "You have left the team.");
      setIsLeaveTeamModalOpen(false);
      setLeaveReason("");
      setLeaveReplacementLeaderId("");

      try {
        localStorage.removeItem(`team_onboarded_${team.id}`);
      } catch {}

      const targetEventId = selectedEvent?.id || eventId || "";
      const updatedMyTeams = await EventService.getMyTeams(targetEventId).catch(() => []);
      setUserTeams(updatedMyTeams);

      emitRealtimeEvent({
        type: "team:updated",
        eventId: targetEventId,
        teamId: team.id,
      });

      if (updatedMyTeams.length > 1) {
        setTeam(null);
        navigate(`/events/${targetEventId}/my-teams`, { replace: true });
      } else if (updatedMyTeams.length === 1) {
        const nextTeam = await EventService.getMyTeam(targetEventId, updatedMyTeams[0].id);
        setTeam(nextTeam);
        navigate(`/events/${targetEventId}/team-dashboard`, { replace: true });
      } else {
        setTeam(null);
        navigate(`/events/${targetEventId}`, { replace: true });
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
        err?.response?.data?.error?.message ||
        err?.message ||
        "Failed to leave team."
      );
    } finally {
      setIsLeavingTeam(false);
    }
  };

  const renderDeletionModals = () => (
    <>
      {/* MODAL: CONFIRM REMOVE TEAM MEMBER */}
      <AnimatePresence>
        {memberToDelete && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-xs cursor-pointer"
            onClick={() => {
              if (!isDeletingMember) setMemberToDelete(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl border-2 border-rose-200 shadow-2xl p-6 max-w-md w-full space-y-4 cursor-default"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-stone-900">
                    Remove Team Member
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">
                    This will remove them from the active team roster.
                  </p>
                </div>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed bg-rose-50/50 p-3.5 rounded-2xl border border-rose-100">
                Are you sure you want to remove{" "}
                <strong className="text-stone-900">
                  {memberToDelete.User?.display_name ||
                    memberToDelete.User?.name ||
                    "this member"}
                </strong>{" "}
                (
                <span className="font-mono text-stone-500">
                  {memberToDelete.User?.email || memberToDelete.email}
                </span>
                ) from team{" "}
                <strong className="text-stone-900">"{team.name}"</strong>? They
                will lose access to the team workspace and tasks immediately.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isDeletingMember}
                  onClick={() => setMemberToDelete(null)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeletingMember}
                  onClick={handleConfirmRemoveMember}
                  className="px-5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black transition-all cursor-pointer shadow-xs disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isDeletingMember ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Removing...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Confirm Remove</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: CONFIRM REMOVE FACULTY MENTOR */}
      <AnimatePresence>
        {isRemovingMentorModalOpen && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-xs cursor-pointer"
            onClick={() => {
              if (!isRemovingMentor) setIsRemovingMentorModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl border-2 border-rose-200 shadow-2xl p-6 max-w-md w-full space-y-4 cursor-default"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-stone-900">
                    Remove Faculty Advisor / Mentor
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">
                    Disassociate mentor from this team.
                  </p>
                </div>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed bg-amber-50/60 p-3.5 rounded-2xl border border-amber-200">
                Are you sure you want to remove{" "}
                <strong className="text-stone-900">
                  {team.mentor_name ||
                    onboardedMentor?.name ||
                    "the faculty mentor"}
                </strong>{" "}
                from your team? The mentor slot will be cleared, and you can
                invite another faculty advisor to satisfy your event governance
                requirement.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isRemovingMentor}
                  onClick={() => setIsRemovingMentorModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isRemovingMentor}
                  onClick={handleConfirmRemoveMentor}
                  className="px-5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black transition-all cursor-pointer shadow-xs disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isRemovingMentor ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Removing...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Confirm Remove</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: VOLUNTARY LEAVE TEAM */}
      <AnimatePresence>
        {isLeaveTeamModalOpen && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-xs cursor-pointer"
            onClick={() => {
              if (!isLeavingTeam) setIsLeaveTeamModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl border-2 border-rose-200 shadow-2xl p-6 max-w-lg w-full space-y-4 cursor-default"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <LogOut className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-stone-900">
                    Leave Team: {team.name}
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">
                    Voluntary departure from team workspace
                  </p>
                </div>
              </div>

              {/* Leader Succession or Sole Member Notice */}
              {isCurrentUserLeader ? (
                otherEligibleLeaders.length > 0 ? (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                    <p className="font-bold flex items-center gap-1.5">
                      <AlertOctagon className="w-4 h-4 text-amber-700 shrink-0" />
                      Leadership Succession Required
                    </p>
                    <p className="text-[11px] leading-relaxed text-amber-800">
                      As the current Team Leader, you must appoint an active team member to succeed you as the new Team Leader before departing.
                    </p>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-amber-900 mb-1">
                        Select New Team Leader <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={leaveReplacementLeaderId}
                        onChange={(e) => setLeaveReplacementLeaderId(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-semibold bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="">-- Choose active member --</option>
                        {otherEligibleLeaders.map((m: any) => {
                          const mId = m.iam_user_id || m.user_id || m.id || m.User?.id;
                          const mName = m.display_name || m.name || m.User?.name || m.User?.email || "Member";
                          return (
                            <option key={mId} value={mId}>
                              {mName} ({m.User?.email || m.email || "No email"})
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1.5">
                    <p className="font-bold flex items-center gap-1.5">
                      <AlertOctagon className="w-4 h-4 text-rose-700 shrink-0" />
                      Sole Member Departure (Team Disbandment)
                    </p>
                    <p className="text-[11px] leading-relaxed text-rose-800">
                      You are the only member in this team. Leaving will automatically disband and archive the team workspace.
                    </p>
                  </div>
                )
              ) : (
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600">
                  You will be removed from all active team projects, submissions, and tasks. You can rejoin another team or accept new invitations later.
                </div>
              )}

              {/* Mandatory Reason */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-stone-700">
                    Mandatory Reason for Leaving <span className="text-rose-600">*</span>
                  </label>
                  <span
                    className={`text-[10px] font-bold font-mono ${
                      leaveReason.trim().length >= 5 ? "text-emerald-700" : "text-stone-400"
                    }`}
                  >
                    {leaveReason.trim().length}/5 chars min
                  </span>
                </div>
                <textarea
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Please state why you are leaving this team (minimum 5 characters)..."
                  rows={3}
                  className="w-full p-3 text-xs text-stone-800 bg-[#FAF8F5] border border-stone-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-stone-400 focus:bg-white resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  disabled={isLeavingTeam}
                  onClick={() => {
                    setIsLeaveTeamModalOpen(false);
                    setLeaveReason("");
                    setLeaveReplacementLeaderId("");
                  }}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={
                    isLeavingTeam ||
                    leaveReason.trim().length < 5 ||
                    Boolean(isCurrentUserLeader && otherEligibleLeaders.length > 0 && !leaveReplacementLeaderId)
                  }
                  onClick={handleConfirmLeaveTeam}
                  className="px-5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black transition-all cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {isLeavingTeam ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <LogOut className="w-3.5 h-3.5" />
                      <span>
                        {isCurrentUserLeader && otherEligibleLeaders.length === 0
                          ? "Disband & Leave Team"
                          : "Confirm & Leave Team"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );

  // 1. TEAM SETTINGS & GOVERNANCE HUB:
  // Render where Leader views potential members, posts vacancies, accepts/rejects applications, locks PS, onboards mentor & edits team details
  if (showTeamSettings) {
    return (
      <Layout>
        {renderInvitationsModal()}
        {renderAssignRoleModal()}
        {renderDeletionModals()}
        <div className="w-full px-2 sm:px-4 py-4 space-y-6 bg-[#FAF8F5] min-h-[85vh]">
          {/* TOP GOVERNANCE BANNER & DYNAMIC CRITERIA CHECKLIST */}
          <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2 max-w-full">
                  <span className="px-2.5 sm:px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[9px] sm:text-[10px] font-black uppercase tracking-wider inline-block">
                    Team Formation & Governance
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono font-bold text-stone-700 bg-[#FAF6F0] px-2 py-0.5 rounded border border-stone-200 inline-block">
                    Team: {team.name}{" "}
                    {isCurrentUserLeader && `(${team.invite_code})`}
                  </span>
                  <span
                    className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider inline-block ${
                      isCurrentUserLeader
                        ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                        : "bg-blue-100 text-blue-900 border border-blue-200"
                    }`}
                  >
                    {isCurrentUserLeader
                      ? "Team Leader"
                      : "Team Member (Read-Only)"}
                  </span>
                </div>
                <h2 className="text-2xl font-black text-stone-900">
                  Team Formation & Governance Hub
                </h2>
                <p className="text-xs text-stone-600 mt-1 font-medium max-w-2xl">
                  Manage your team roster, recruit members, assign a faculty
                  advisor, edit team profile, and configure hackathon
                  submissions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {isCurrentUserLeader && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/events/${selectedEvent?.id || eventId}/create-team?mode=edit`,
                      )
                    }
                    className="px-4 py-3 rounded-2xl bg-white hover:bg-[#FAF6F0] border-2 border-[#E8DFD1] text-stone-800 text-xs font-black shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4 text-[#1B4332]" />
                    <span>Edit Team</span>
                  </button>
                )}

                {/* Switch Team button (for multi-team participants) */}
                {userTeams && userTeams.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/events/${selectedEvent?.id || eventId}/my-teams`)
                    }
                    className="px-4 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 text-xs font-black shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-amber-700" />
                    <span>Switch Team</span>
                  </button>
                )}

                {/* Leave Team Button (Available to ALL members & leader) */}
                <button
                  type="button"
                  onClick={() => {
                    setLeaveReason("");
                    setLeaveReplacementLeaderId("");
                    setIsLeaveTeamModalOpen(true);
                  }}
                  className="px-4 py-3 rounded-2xl bg-white hover:bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-black shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-600" />
                  <span>Leave Team</span>
                </button>

                {/* For teams that have already completed initial onboarding: regular Go to Team Dashboard button (strictly gated by criteria) */}
                {isTeamOnboarded && teamConstraints.passed && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/events/${selectedEvent?.id || eventId}/team-dashboard`,
                      )
                    }
                    className="px-5 py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Go to Team Dashboard</span>
                  </button>
                )}

                {/* For newly forming teams (!isTeamOnboarded): 
                    Leader can proceed when criteria met; members see informative status badge */}
                {!isTeamOnboarded &&
                  (teamConstraints.passed ? (
                    isCurrentUserLeader ? (
                      <button
                        type="button"
                        onClick={handleCompleteOnboardingAndGoDashboard}
                        className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#1B4332] to-[#2D6A4F] hover:from-[#123124] hover:to-[#1B4332] text-white text-xs font-black shadow-md flex items-center gap-2.5 transition-all cursor-pointer ring-2 ring-emerald-400/50 hover:scale-[1.02] active:scale-[0.98]"
                        title="All requirements satisfied! Proceed to team workspace dashboard"
                      >
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-400 text-emerald-950">
                          {teamConstraints.criteriaList.length} /{" "}
                          {teamConstraints.criteriaList.length} Met
                        </span>
                        <span>Proceed to Team Dashboard →</span>
                      </button>
                    ) : (
                      <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                        <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-600" />
                          Criteria Fulfilled
                        </span>
                        <span className="px-3 py-1 rounded-full text-[11px] font-black bg-emerald-200 text-emerald-900">
                          Waiting for Leader to Proceed
                        </span>
                      </div>
                    )
                  ) : (
                    <div className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center gap-3">
                      <span className="text-xs font-bold text-stone-600">
                        Onboarding Status:
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-black shadow-xs bg-[#1B4332] text-white flex items-center gap-1">
                        <span className="text-emerald-300 font-black">
                          {
                            teamConstraints.criteriaList.filter(
                              (c) => c.satisfied,
                            ).length
                          }
                        </span>{" "}
                        <span>/ {teamConstraints.criteriaList.length} Criteria Met</span>
                      </span>
                    </div>
                  ))}

                {/* For already onboarded teams where organizer later changed criteria, show informative criteria badge without blocking dashboard */}
                {isTeamOnboarded && !teamConstraints.passed && (
                  <div className="p-2.5 px-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-600">
                      Criteria Check:
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black shadow-xs bg-[#1B4332] text-white flex items-center gap-1">
                      <span className="text-emerald-300 font-black">
                        {
                          teamConstraints.criteriaList.filter((c) => c.satisfied)
                            .length
                        }
                      </span>{" "}
                      <span>/ {teamConstraints.criteriaList.length} Met</span>
                    </span>
                  </div>
                )}

                {isCurrentUserLeader &&
                  (!teamConstraints.isMaxCapacityReached ? (
                    <button
                      type="button"
                      onClick={() => setIsInviteModalOpen(true)}
                      className="px-4 py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Recruit Candidate</span>
                    </button>
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-xs">
                      <Check className="w-4 h-4 text-emerald-700 stroke-[3]" />
                      <span>
                        Team Full ({teamConstraints.currentSize}/
                        {teamConstraints.maxSize})
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* DYNAMIC CRITERIA CHECKLIST STATUS CARDS */}
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 ${
                teamConstraints.criteriaList.length >= 5
                  ? "xl:grid-cols-5 lg:grid-cols-4"
                  : teamConstraints.criteriaList.length === 4
                    ? "lg:grid-cols-4"
                    : "lg:grid-cols-3"
              } gap-4 pt-1`}
            >
              {teamConstraints.criteriaList.map((crit) => {
                const IconComp = crit.icon;
                const isPending = !crit.satisfied;

                let handleCardClick: (() => void) | undefined = undefined;
                if (isPending) {
                  if (crit.id === "team_size") {
                    handleCardClick = () => setShowTeamSizeActionModal(true);
                  } else if (crit.id === "ps_selection") {
                    handleCardClick = () =>
                      navigate(
                        `/events/${selectedEvent.id}/problem-statements/select`,
                      );
                  } else if (crit.id === "faculty_mentor") {
                    handleCardClick = () =>
                      navigate(`/events/${selectedEvent.id}/mentors/select`);
                  }
                }

                const isClickable = Boolean(handleCardClick);

                return (
                  <div
                    key={crit.id}
                    onClick={handleCardClick}
                    role={isClickable ? "button" : undefined}
                    tabIndex={isClickable ? 0 : undefined}
                    onKeyDown={
                      isClickable
                        ? (e) => {
                            if (e.key === "Enter" || e.key === " ")
                              handleCardClick?.();
                          }
                        : undefined
                    }
                    className={`p-4 rounded-2xl border transition-all select-none ${
                      crit.isError
                        ? "bg-rose-50/70 border-rose-300"
                        : crit.satisfied
                          ? "bg-emerald-50/60 border-emerald-300 cursor-default"
                          : "bg-amber-50/60 border-amber-300"
                    } ${
                      isClickable
                        ? "cursor-pointer hover:shadow-md hover:border-[#1B4332] hover:bg-amber-100/40 hover:scale-[1.01] active:scale-[0.99] group"
                        : ""
                    } space-y-1.5`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-700 flex items-center gap-1.5 truncate">
                        <IconComp
                          className={`w-4 h-4 text-[#2D6A4F] shrink-0 ${isClickable ? "group-hover:scale-110 transition-transform" : ""}`}
                        />
                        <span className="truncate">{crit.title}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase shrink-0 ${
                          crit.isError
                            ? "bg-rose-200 text-rose-900"
                            : crit.satisfied
                              ? "bg-emerald-200 text-emerald-900"
                              : "bg-amber-200 text-amber-900"
                        }`}
                      >
                        {crit.isError
                          ? "Exceeded"
                          : crit.satisfied
                            ? "Satisfied"
                            : "Pending"}
                      </span>
                    </div>
                    <div className="text-base font-black text-stone-900 truncate flex items-center justify-between">
                      <span className="truncate">{crit.value}</span>
                      {isClickable && (
                        <span className="text-[10px] font-bold text-[#1B4332] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                          Action →
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-600 font-medium line-clamp-2">
                      {crit.statusText}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* SYSTEM VALIDATION BANNER WHEN MAX CAPACITY REACHED */}
            {teamConstraints.isMaxCapacityReached && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex items-center gap-3 shadow-xs">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                <div className="text-xs font-medium">
                  <strong className="font-black text-amber-900 block uppercase tracking-wide">
                    System Validation: Maximum Team Capacity (
                    {teamConstraints.maxSize} Members) Reached
                  </strong>
                  This team has reached the maximum permitted capacity of{" "}
                  {teamConstraints.maxSize} members configured for this event.
                  No additional members can join or be invited.
                </div>
              </div>
            )}
          </div>

          {/* MAIN DYNAMIC MODULAR CONTAINERS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT COLUMN (8 cols): Problem Statements Container & Recommended Member Profiles */}
            <div className="lg:col-span-8 space-y-6">
              {/* SECTION 1: PROBLEM STATEMENTS CONTAINER */}
              {!teamConstraints.psSelectedOk ? (
                <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div>
                      <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                        <Target className="w-5 h-5 text-[#1B4332]" />
                        <span>
                          Published Event Problem Statements (
                          {eventChallenges.length})
                        </span>
                      </h3>
                      <p className="text-xs text-stone-500 font-medium">
                        Select and lock a published challenge for your team
                        charter. You can modify this while team formation is
                        in-progress.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/events/${selectedEvent.id}/problem-statements/select`,
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
                    >
                      <span>View All Problem Statements →</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {eventChallenges.length === 0 ? (
                      <p className="text-xs text-stone-400 italic text-center py-6 col-span-2">
                        No problem statements published yet for this event.
                      </p>
                    ) : (
                      eventChallenges.slice(0, 4).map((c: any) => (
                        <div
                          key={c.id}
                          className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2 flex flex-col justify-between hover:border-[#1B4332] transition-all"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase">
                                {c.domain || c.category || c.ps_id || "Track"}
                              </span>
                            </div>
                            <h4 className="font-extrabold text-xs text-stone-900 mt-1.5 line-clamp-1">
                              {c.title}
                            </h4>
                            <p className="text-[11px] text-stone-600 font-medium line-clamp-2 mt-1">
                              {c.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-stone-200/60">
                            {isCurrentUserLeader ? (
                              <button
                                type="button"
                                onClick={() => handleLockProblemStatement(c)}
                                className="flex-1 py-1.5 rounded-lg bg-[#1B4332] text-white text-[10px] font-black hover:bg-[#123124] transition-all cursor-pointer shadow-2xs"
                              >
                                Select & Lock
                              </button>
                            ) : (
                              <span className="flex-1 py-1.5 text-center text-stone-400 text-[10px] font-bold">
                                Leader Selection Only
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/events/${selectedEvent.id}/problem-statements/${c.id}/select`,
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 text-stone-700 text-[10px] font-bold hover:bg-stone-50 cursor-pointer"
                            >
                              View Rubric
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* LOCKED PROBLEM STATEMENT DOSSIER CARD */
                <div className="p-5 rounded-3xl bg-[#FAF6F0] border border-[#BFB09C] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs shrink-0">
                      <Target className="w-6 h-6" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Problem Statement Locked & Assigned
                        </span>
                        <span className="text-[10px] font-bold text-[#8B7E74]">
                          {selectedPS?.ps_id || "PS Track"}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-[#2D2522]">
                        {selectedPS?.title || (team as any).ps_title}
                      </h4>
                      <p className="text-[11px] text-[#8B7E74] font-medium">
                        {isTeamFormationLocked
                          ? "Charter Finalized: Problem statement is locked and cannot be edited."
                          : "Editable while team formation is in progress."}
                      </p>
                    </div>
                  </div>
                  {isCurrentUserLeader && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isTeamFormationLocked}
                        onClick={() =>
                          navigate(
                            `/events/${selectedEvent.id}/problem-statements/select`,
                          )
                        }
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                          isTeamFormationLocked
                            ? "bg-stone-200 text-stone-400 border border-stone-300 cursor-not-allowed"
                            : "bg-white border border-[#BFB09C] text-[#1B4332] hover:bg-[#FAF9F6] cursor-pointer shadow-2xs"
                        }`}
                      >
                        Change Problem Statement
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 2: RECOMMENDED MEMBER PROFILES (LEADER-ONLY) */}
              {isCurrentUserLeader &&
                (!teamConstraints.teamSizeOk ||
                  !teamConstraints.femaleMemberOk ||
                  jobPostsList.length > 0) && (
                  <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                      <div>
                        <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                          <Users className="w-5 h-5 text-[#1B4332]" />
                          <span>
                            Recommended Candidate Profiles (
                            {filteredFreeAgents.length})
                          </span>
                        </h3>
                        <p className="text-xs text-stone-500 font-medium">
                          Smart keyword matching based on team vacant roles &
                          institutional competencies.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/events/${selectedEvent.id}/candidates`)
                          }
                          className="px-3.5 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-2xs flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
                        >
                          <span>Browse All Candidates →</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[380px] overflow-y-auto pr-1">
                      {filteredFreeAgents.length === 0 ? (
                        <p className="text-xs text-stone-400 italic col-span-2 py-6 text-center">
                          No free agent student profiles matching criteria.
                        </p>
                      ) : (
                        filteredFreeAgents.map((agent: any, idx: number) => {
                          const skills: string[] = Array.isArray(
                            agent.technical_skills,
                          )
                            ? agent.technical_skills
                            : Array.isArray(agent.skills)
                              ? agent.skills
                              : [];
                          const isFemale =
                            (
                              agent.gender ||
                              agent.User?.gender ||
                              ""
                            ).toLowerCase() === "female";

                          return (
                            <div
                              key={agent.id || idx}
                              onClick={() => {
                                setSelectedCandidateForModal(agent);
                                setIsCandidateModalOpen(true);
                              }}
                              className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-3 flex flex-col justify-between hover:border-[#1B4332] transition-all cursor-pointer shadow-2xs"
                            >
                              <div>
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className="font-extrabold text-xs text-stone-900 hover:text-[#1B4332] transition-colors">
                                      {agent.display_name ||
                                        agent.username ||
                                        agent.name ||
                                        "Student Profile"}
                                    </h4>
                                    <p className="text-[11px] text-stone-500 mt-0.5">
                                      {agent.department || "CS"} •{" "}
                                      {agent.college_institution ||
                                        "Institution"}
                                    </p>
                                  </div>
                                  {isFemale && (
                                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-pink-100 text-pink-900 border border-pink-300">
                                      ♀ Diversity
                                    </span>
                                  )}
                                </div>

                                {/* SKILL TAGS */}
                                <div className="flex flex-wrap gap-1 mt-2.5">
                                  {skills.slice(0, 4).map((sk: string) => (
                                    <span
                                      key={sk}
                                      className="px-2 py-0.5 rounded bg-white text-[9px] font-bold text-stone-700 border border-stone-200"
                                    >
                                      {sk}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div
                                className="flex items-center gap-2 pt-2 border-t border-stone-200/60"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedCandidateForModal(agent);
                                    setIsCandidateModalOpen(true);
                                  }}
                                  className="flex-1 py-1.5 rounded-lg bg-white border border-[#BFB09C] text-stone-800 text-[10px] font-black hover:bg-[#FAF9F6] transition-all cursor-pointer"
                                >
                                  View Profile
                                </button>
                                {isCurrentUserLeader &&
                                  !teamConstraints.isMaxCapacityReached && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPrefillInviteCandidate(agent);
                                        setIsInviteModalOpen(true);
                                      }}
                                      className="flex-1 py-1.5 rounded-lg text-[10px] font-black shadow-xs flex items-center justify-center gap-1 transition-all bg-[#1B4332] hover:bg-[#123124] text-white cursor-pointer"
                                    >
                                      <UserPlus className="w-3 h-3" />
                                      <span>Invite to Team</span>
                                    </button>
                                  )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

              {/* SECTION 3: INCOMING CANDIDATE APPLICATIONS REVIEW (LEADER-ONLY) */}
              {isCurrentUserLeader && (
                <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#1B4332]" />
                      <span>
                        Incoming Candidate Applications (
                        {
                          teamApplicants.filter(
                            (a) => (a.status || "").toLowerCase() === "pending",
                          ).length
                        }
                        )
                      </span>
                    </h3>
                    {!teamConstraints.isMaxCapacityReached && (
                      <button
                        type="button"
                        onClick={() => setIsInviteModalOpen(true)}
                        className="text-xs font-bold text-[#1B4332] hover:underline cursor-pointer"
                      >
                        Post Vacancy
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {teamApplicants.filter(
                      (a) => (a.status || "").toLowerCase() === "pending",
                    ).length === 0 ? (
                      <p className="text-xs text-stone-400 italic text-center py-5 bg-[#FAF6F0] rounded-2xl border border-[#E8DFD1]">
                        No pending applicant requests at this moment. Post role
                        vacancies to receive applications.
                      </p>
                    ) : (
                      teamApplicants
                        .filter(
                          (a) => (a.status || "").toLowerCase() === "pending",
                        )
                        .map((app) => {
                          const candidateName =
                            app.applicant_name ||
                            app.name ||
                            "Candidate Applicant";
                          const candidateEmail =
                            app.applicant_email || app.email || "";
                          const candidateRole =
                            app.role_title || app.role || "Team Member";
                          const candidateSkills = Array.isArray(app.skills)
                            ? app.skills
                            : [];
                          const candidateMessage = app.message || "";

                          return (
                            <div
                              key={app.id}
                              className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <h5 className="font-extrabold text-xs text-stone-900">
                                    {candidateName}
                                  </h5>
                                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 text-[9px] font-black uppercase">
                                    {candidateRole}
                                  </span>
                                </div>
                                <p className="text-[11px] text-stone-500">
                                  {candidateEmail}
                                  {app.department ? ` • ${app.department}` : ""}
                                </p>
                                {candidateMessage && (
                                  <p className="text-[11px] text-stone-700 italic bg-white/70 p-2 rounded-lg border border-stone-200 mt-1 max-w-xl">
                                    "{candidateMessage}"
                                  </p>
                                )}
                                {candidateSkills.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {candidateSkills.map((s: string) => (
                                      <span
                                        key={s}
                                        className="px-2 py-0.5 rounded bg-white text-stone-700 text-[9px] font-bold border border-stone-200"
                                      >
                                        {s}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={isProcessingApplicant === app.id}
                                  onClick={() =>
                                    handleRespondCandidateApplication(
                                      app.id,
                                      "reject",
                                    )
                                  }
                                  className="px-3.5 py-1.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                                >
                                  Decline
                                </button>
                                {!teamConstraints.isMaxCapacityReached ? (
                                  <button
                                    type="button"
                                    disabled={isProcessingApplicant === app.id}
                                    onClick={() => {
                                      setAcceptingApplicantModal(app);
                                      setAssignedRoleInput(
                                        app.role_title ||
                                          app.role ||
                                          "Full-Stack Developer",
                                      );
                                    }}
                                    className="px-4 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                                  >
                                    Accept & Join Team
                                  </button>
                                ) : (
                                  <span className="px-3 py-1.5 rounded-xl bg-stone-200 text-stone-500 text-[10px] font-bold">
                                    Team Full
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (4 cols): Active Team Roster & Faculty Mentor Section */}
            <div className="lg:col-span-4 space-y-6">
              {/* CURRENT TEAM ROSTER */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#1B4332]" />
                    <span>
                      Current Team (
                      {allTeamMembers.filter((m) => !isMentorMember(m)).length}
                      {allTeamMembers.filter(isMentorMember).length > 0
                        ? ` + ${allTeamMembers.filter(isMentorMember).length} Mentor`
                        : ""}
                      )
                    </span>
                  </h3>
                  <span className="text-[10px] font-mono font-bold bg-[#FAF6F0] px-2 py-0.5 rounded text-stone-700 border border-stone-200">
                    Code: {isCurrentUserLeader ? team.invite_code : "••••••"}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {allTeamMembers.map((m, idx) => {
                    const isLeader =
                      m.is_leader ||
                      m.role === "team_leader" ||
                      m.role === "leader";
                    const isMentor = isMentorMember(m);

                    const mentorLabel =
                      m.User?.mentor_type === "industry" ||
                      m.User?.role === "industry_expert" ||
                      m.role === "industry_expert" ||
                      m.role === "industry_mentor"
                        ? "Industry Mentor"
                        : m.User?.role === "faculty" ||
                            m.User?.mentor_type === "faculty"
                          ? "Faculty Mentor"
                          : "Mentor";

                    const isMemberFemale =
                      isFemaleGender(
                        m.gender ||
                          m.User?.gender ||
                          m.user?.gender ||
                          m.gender_type ||
                          m.form_responses?.gender,
                      ) ||
                      ((m.iam_user_id === user?.id ||
                        m.User?.id === user?.id ||
                        (m.User?.email &&
                          user?.email &&
                          m.User.email.toLowerCase() ===
                            user.email.toLowerCase())) &&
                        (isFemaleGender(user?.gender) ||
                          isFemaleGender(studentProfile?.gender)));

                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-between text-xs group"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-bold text-stone-900 block truncate">
                            {m.User?.display_name || m.User?.name || "Member"}
                          </span>
                          <span className="text-[#6C5F56] text-[10px] block truncate">
                            {m.User?.email}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isMemberFemale && (
                            <span className="px-2 py-0.5 rounded-full bg-pink-100 text-pink-900 border border-pink-300 font-bold text-[9px] flex items-center gap-0.5">
                              <span>♀</span>
                              <span>Female</span>
                            </span>
                          )}
                          {isLeader ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-black text-[9px] uppercase">
                              Leader
                            </span>
                          ) : isMentor ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-black text-[9px] uppercase flex items-center gap-1">
                              <Check className="w-2.5 h-2.5 text-emerald-700" />
                              <span>{mentorLabel}</span>
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-700 font-bold text-[9px]">
                              Member
                            </span>
                          )}
                          {isCurrentUserLeader && !isLeader && (
                            <button
                              type="button"
                              title={
                                isMentor ? "Remove Mentor" : "Remove Member"
                              }
                              onClick={() => {
                                if (isMentor) {
                                  setIsRemovingMentorModalOpen(true);
                                } else {
                                  setMemberToDelete(m);
                                }
                              }}
                              className="p-1 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-100/60 transition-colors cursor-pointer shrink-0 ml-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {isCurrentUserLeader &&
                  (!teamConstraints.isMaxCapacityReached ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPrefillInviteCandidate(null);
                        setIsInviteModalOpen(true);
                      }}
                      className="w-full py-2.5 rounded-xl border border-dashed border-[#1B4332] text-[#1B4332] hover:bg-[#1B4332]/5 text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Member via Email</span>
                    </button>
                  ) : (
                    <div className="w-full py-2.5 rounded-xl bg-stone-100 border border-stone-200 text-stone-500 text-xs font-bold text-center flex items-center justify-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        Team Roster Full ({teamConstraints.currentSize}/
                        {teamConstraints.maxSize} Members)
                      </span>
                    </div>
                  ))}
              </div>

              {/* SECTION 4: FACULTY MENTOR SECTION */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#1B4332]" />
                    <span>Faculty Mentor Status</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/events/${selectedEvent.id}/mentors/select`)
                    }
                    className="text-xs font-bold text-[#1B4332] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>All Mentors →</span>
                  </button>
                </div>

                {/* Incoming Mentorship Applications (Mentors applying to guide this team) */}
                {team?.mentor_requests &&
                  team.mentor_requests.length > 0 &&
                  !isMentorAssigned && (
                    <div className="p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200 space-y-3 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-indigo-950 flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                          <span>
                            Incoming Mentor Requests (
                            {team.mentor_requests.length})
                          </span>
                        </span>
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-indigo-200 text-indigo-900">
                          Action Required
                        </span>
                      </div>
                      <div className="space-y-2">
                        {team.mentor_requests.map((req: any) => (
                          <div
                            key={req.id}
                            className="p-3 bg-white rounded-xl border border-indigo-100 shadow-xs space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-bold text-xs text-stone-900">
                                  {req.name ||
                                    req.mentor?.display_name ||
                                    req.email}
                                </p>
                                <p className="text-[10px] text-stone-500">
                                  {req.mentor?.department ||
                                    req.mentor?.designation ||
                                    req.email}
                                </p>
                              </div>
                            </div>
                            {req.message && (
                              <p className="text-[11px] text-stone-600 italic bg-stone-50 p-2 rounded-lg border border-stone-100">
                                "{req.message}"
                              </p>
                            )}
                            {isCurrentUserLeader ? (
                              <div className="flex gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRespondToMentorRequest(
                                      req.id,
                                      "accept",
                                    )
                                  }
                                  className="flex-1 py-1.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-lg text-[10px] font-bold transition-all shadow-xs cursor-pointer"
                                >
                                  Accept as Mentor
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRespondToMentorRequest(
                                      req.id,
                                      "decline",
                                    )
                                  }
                                  className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                                >
                                  Decline
                                </button>
                              </div>
                            ) : (
                              <div className="pt-1">
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-lg">
                                  Awaiting Leader Decision
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* 1. Mentor Assigned & Active */}
                {isMentorAssigned ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-emerald-900">
                        {team?.mentor_name || onboardedMentor?.name}
                      </span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-700" /> Active
                        Mentor
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-800 font-semibold">
                      {onboardedMentor?.title || "Institutional Faculty Mentor"}
                    </p>
                    <p className="text-[10px] font-mono text-emerald-700">
                      {team?.mentor_email || onboardedMentor?.email}
                    </p>
                    {isCurrentUserLeader && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/events/${selectedEvent.id}/mentors/select`,
                            )
                          }
                          className="flex-1 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-[10px] font-black hover:bg-emerald-100 transition-all cursor-pointer"
                        >
                          Change Faculty Mentor
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsRemovingMentorModalOpen(true)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 text-[10px] font-black hover:bg-rose-50 transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                          title="Remove Mentor"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : isMentorInvited ? (
                  /* 2. Mentor Invited, Awaiting Faculty Acceptance */
                  <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-amber-950">
                        {team?.mentor_name ||
                          team?.mentor_invitation?.name ||
                          "Faculty Mentor"}
                      </span>
                      <span className="text-[9px] font-black uppercase px-2.5 py-0.5 rounded bg-amber-200 text-amber-900 border border-amber-300 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-700 animate-spin" />{" "}
                        Invited — Awaiting Acceptance
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-900/90 leading-relaxed font-medium space-y-1">
                      <p>
                        Invitation dispatched to{" "}
                        <span className="font-bold font-mono text-amber-950">
                          {team?.mentor_email || team?.mentor_invitation?.email}
                        </span>
                        .
                      </p>
                      <p className="text-[10px] text-amber-800">
                        Mentorship will activate once the faculty member reviews
                        and accepts via their faculty portal.
                      </p>
                    </div>
                    <div className="flex gap-2 pt-1">
                      {isCurrentUserLeader ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/events/${selectedEvent.id}/mentors/select`,
                              )
                            }
                            className="flex-1 py-2 rounded-xl bg-white border border-amber-300 text-amber-950 text-[10px] font-black hover:bg-amber-100 transition-all cursor-pointer shadow-2xs"
                          >
                            Invite Different Mentor
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsRemovingMentorModalOpen(true)}
                            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[10px] font-black transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                            title="Cancel / Remove Mentor Invitation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        </>
                      ) : (
                        <span className="flex-1 py-2 text-center text-amber-800 text-[10px] font-bold">
                          Leader Can Invite Alternative
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          if (!selectedEvent?.id) return;
                          const fresh = await EventService.getMyTeam(
                            selectedEvent.id,
                            team?.id || undefined,
                          );
                          if (fresh) {
                            setTeam(fresh);
                            if (
                              fresh.mentor_status === "assigned" ||
                              fresh.mentor_id
                            ) {
                              setOnboardedMentor({
                                name: fresh.mentor_name || "Faculty Mentor",
                                email: fresh.mentor_email,
                                title: "Faculty Mentor",
                              });
                              toast.success(
                                "Faculty mentor has accepted your invitation!",
                              );
                            } else if (fresh.mentor_status === "declined") {
                              toast.error(
                                "The faculty mentor declined the invitation.",
                              );
                            } else {
                              toast(
                                "Invitation is still pending faculty acceptance.",
                                { icon: "⏳" },
                              );
                            }
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 text-[10px] font-black transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3 text-amber-800" />
                        <span>Check Status</span>
                      </button>
                    </div>
                  </div>
                ) : isMentorDeclined ? (
                  /* 3. Mentor Declined */
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-rose-950">
                        {team?.mentor_name || "Faculty Mentor"}
                      </span>
                      <span className="text-[9px] font-black uppercase px-2.5 py-0.5 rounded bg-rose-200 text-rose-900 border border-rose-300 flex items-center gap-1">
                        <X className="w-3 h-3 text-rose-700" /> Invite Declined
                      </span>
                    </div>
                    <p className="text-[11px] text-rose-800 font-medium leading-relaxed">
                      The faculty mentor ({team?.mentor_email}) was unable to
                      accept your request. Please select and invite another
                      faculty mentor below.
                    </p>
                    {isCurrentUserLeader ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/events/${selectedEvent.id}/mentors/select`,
                            )
                          }
                          className="flex-1 py-2 rounded-xl bg-rose-800 hover:bg-rose-900 text-white text-[10px] font-black transition-all cursor-pointer shadow-2xs"
                        >
                          Browse Faculty Profiles & Invite →
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsRemovingMentorModalOpen(true)}
                          className="px-3 py-2 rounded-xl bg-white border border-rose-200 text-rose-800 text-[10px] font-black hover:bg-rose-50 transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                          title="Clear Mentor Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Clear</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-rose-700 italic text-center py-1">
                        Only the team leader can invite a replacement faculty
                        mentor.
                      </p>
                    )}
                  </div>
                ) : (
                  /* 4. Not Invited Yet - Directory List & Direct Form */
                  <div className="space-y-3">
                    <p className="text-xs text-stone-600 font-medium">
                      Select an institutional faculty mentor to satisfy
                      governance criteria.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/events/${selectedEvent.id}/mentors/select`)
                      }
                      className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>
                        {isCurrentUserLeader
                          ? "Browse All Faculty Profiles & Invite →"
                          : "Browse Faculty Mentor Directory →"}
                      </span>
                    </button>

                    {facultyMentorsList.length > 0 ? (
                      <div className="space-y-2">
                        <label className="block font-bold text-stone-700 uppercase text-[10px]">
                          Available Institutional Mentors
                        </label>
                        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                          {facultyMentorsList.map((fac) => (
                            <div
                              key={fac.id}
                              onClick={() => {
                                setSelectedFacultyForModal(fac);
                                setIsFacultyModalOpen(true);
                              }}
                              className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] hover:border-[#1B4332] transition-all flex items-center justify-between text-xs cursor-pointer shadow-2xs"
                            >
                              <div>
                                <span className="font-extrabold text-stone-900 block hover:text-[#1B4332]">
                                  {fac.display_name || fac.name}
                                </span>
                                <span className="text-[10px] text-stone-500">
                                  {fac.department || "Mentor"} • {fac.email}
                                </span>
                              </div>
                              {isCurrentUserLeader ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOnboardFacultyMentor(fac);
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-[10px] font-black shrink-0 cursor-pointer shadow-2xs"
                                >
                                  Invite Mentor
                                </button>
                              ) : (
                                <span className="text-[9px] text-stone-400 font-bold px-2 py-1 bg-stone-100 rounded-lg">
                                  View Only
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {isCurrentUserLeader ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!facultyMentorEmail.trim()) {
                            toast.error("Faculty email address is required");
                            return;
                          }
                          handleOnboardFacultyMentor({
                            name:
                              facultyMentorName.trim() ||
                              facultyMentorEmail.trim().split("@")[0],
                            email: facultyMentorEmail.trim(),
                            department: "Faculty Mentor",
                          });
                        }}
                        className="space-y-2 text-xs pt-2 border-t border-stone-100"
                      >
                        <span className="text-[10px] font-bold text-stone-500 uppercase block">
                          Or Enter Faculty Email
                        </span>
                        <input
                          type="text"
                          value={facultyMentorName}
                          onChange={(e) => setFacultyMentorName(e.target.value)}
                          placeholder="Faculty Mentor Name..."
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5] text-xs"
                        />
                        <input
                          type="email"
                          value={facultyMentorEmail}
                          onChange={(e) =>
                            setFacultyMentorEmail(e.target.value)
                          }
                          placeholder="Faculty Email Address..."
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5] text-xs"
                          required
                        />
                        <button
                          type="submit"
                          className="w-full py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs cursor-pointer transition-all"
                        >
                          Send Invite
                        </button>
                      </form>
                    ) : (
                      <div className="p-3 rounded-xl bg-stone-100 border border-stone-200 text-center text-xs text-stone-500">
                        <p className="font-semibold text-stone-700">
                          Faculty Mentorship Invitations
                        </p>
                        <p className="text-[10px] text-stone-500 mt-0.5">
                          Faculty invitations and assignments are managed by the
                          team leader.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* SECTION 5: ALLOTTED INDUSTRY MENTORS (Corporate & Technical Advisors) */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-xl bg-amber-50 border border-amber-200">
                      <Briefcase className="w-4 h-4 text-amber-700" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                        <span>Allotted Industry Mentors</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-black uppercase flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-amber-700" />
                          <span>Event Allotted</span>
                        </span>
                      </h3>
                      <p className="text-[11px] text-stone-500 font-medium">
                        Corporate leaders and technical advisors assigned by your event organizer
                      </p>
                    </div>
                  </div>
                </div>

                {/* Industry Mentors List or Placeholder */}
                {((team?.allotted_industry_mentors && team.allotted_industry_mentors.length > 0) ||
                  ((team as any)?.allotted_sthitih_mentors && (team as any).allotted_sthitih_mentors.length > 0)) ? (
                  <div className="space-y-3">
                    {((team?.allotted_industry_mentors && team.allotted_industry_mentors.length > 0)
                      ? team.allotted_industry_mentors
                      : (team as any).allotted_sthitih_mentors
                    ).map((mentor: any, mIdx: number) => {
                      const mentorName = mentor.display_name || mentor.name || 'Industry Mentor';
                      const mentorSkills = Array.isArray(mentor.skills)
                        ? mentor.skills
                        : (Array.isArray(mentor.areas_of_expertise) ? mentor.areas_of_expertise : []);
                      return (
                        <div
                          key={mentor.id || mentor.mentor_id || mIdx}
                          className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] hover:border-amber-400 transition-all space-y-3 shadow-2xs"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 text-amber-800 font-black text-sm flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                                {mentor.avatar_url ? (
                                  <img src={mentor.avatar_url} alt={mentorName} className="w-full h-full object-cover" />
                                ) : (
                                  <span>{mentorName.charAt(0).toUpperCase()}</span>
                                )}
                              </div>
                              <div>
                                <h4 className="font-extrabold text-xs text-stone-900 leading-tight">
                                  {mentorName}
                                </h4>
                                <p className="text-[11px] font-bold text-amber-900 mt-0.5">
                                  {mentor.designation || 'Industry Expert & Technical Advisor'}
                                </p>
                                <p className="text-[10.5px] text-stone-600 font-semibold">
                                  {mentor.company || mentor.organization || 'Corporate Advisory'}
                                </p>
                              </div>
                            </div>

                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[9px] font-black uppercase flex items-center gap-1 shrink-0">
                              <Check className="w-2.5 h-2.5 text-emerald-700" />
                              <span>Active</span>
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-200/60 text-xs">
                            <div className="flex items-center gap-1.5 text-stone-500 font-mono text-[11px] truncate">
                              <Mail className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                              <span className="truncate">{mentor.email}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedFacultyForModal({
                                  ...mentor,
                                  mentor_type: 'industry',
                                  company_name: mentor.company || mentor.organization,
                                  title: mentor.designation || 'Industry Mentor',
                                });
                                setIsFacultyModalOpen(true);
                              }}
                              className="px-3 py-1 rounded-xl bg-white border border-[#D8CFBC] hover:border-[#1B4332] text-[#1B4332] text-[10px] font-black uppercase transition-all cursor-pointer shrink-0 flex items-center gap-1 shadow-2xs hover:bg-[#FAF6F0]"
                            >
                              <span>View Profile</span>
                            </button>
                          </div>

                          {mentorSkills.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {mentorSkills.slice(0, 4).map((sk: string, sIdx: number) => (
                                <span
                                  key={sIdx}
                                  className="px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-semibold"
                                >
                                  {sk}
                                </span>
                              ))}
                              {mentorSkills.length > 4 && (
                                <span className="text-[10px] text-stone-400 font-bold px-1">
                                  +{mentorSkills.length - 4}
                                </span>
                              )}
                            </div>
                          )}

                          <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-200/70 text-[10.5px] text-amber-900 font-medium flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span>Official allocation by event organizer. Cannot be removed by team members.</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D8CFBC] text-center space-y-2">
                    <div className="w-9 h-9 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                      <Briefcase className="w-4 h-4 text-stone-400" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-black text-stone-800">
                        No Industry Mentors Allocated Yet
                      </h4>
                      <p className="text-[11px] text-stone-500 max-w-sm mx-auto leading-relaxed">
                        Industry mentors and technical experts are officially allocated by your event organizers. Once assigned, their profiles and contact details will appear here.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 6: TEAM DEPARTURE HISTORY & AUDIT LOG */}
              {(() => {
                let meta: any = team.meta_data;
                if (typeof meta === "string") {
                  try {
                    meta = JSON.parse(meta);
                  } catch {
                    meta = {};
                  }
                }
                const departed = Array.isArray(meta?.departed_members)
                  ? meta.departed_members
                  : [];
                if (departed.length === 0) return null;
                return (
                  <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-100 pb-3 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-xl bg-rose-50 border border-rose-200">
                          <LogOut className="w-4 h-4 text-rose-700" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                            <span>Team Departure History</span>
                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[9px] font-black uppercase">
                              Audit Record
                            </span>
                          </h3>
                          <p className="text-[11px] text-stone-500 font-medium">
                            Permanent log of members who voluntarily left this team and stated reasons
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-50 text-rose-800 border border-rose-200">
                        {departed.length} Member{departed.length === 1 ? "" : "s"} Departed
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-stone-200 text-stone-500 text-[10px] font-black uppercase tracking-wider">
                            <th className="py-2.5 px-3">Member</th>
                            <th className="py-2.5 px-3">Role When Left</th>
                            <th className="py-2.5 px-3">Departure Date</th>
                            <th className="py-2.5 px-3">Mandatory Reason</th>
                            <th className="py-2.5 px-3">Leadership Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-stone-800 font-medium">
                          {departed.map((d: any, idx: number) => (
                            <tr
                              key={d.id || idx}
                              className="hover:bg-stone-50/60 transition-colors"
                            >
                              <td className="py-3 px-3">
                                <div className="font-bold text-stone-900">{d.name}</div>
                                <div className="text-[11px] font-mono text-stone-500">
                                  {d.email}
                                </div>
                              </td>
                              <td className="py-3 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                    d.role === "Team Leader" || d.role === "Leader"
                                      ? "bg-[#993300] text-white"
                                      : "bg-stone-100 text-stone-700 border border-stone-200"
                                  }`}
                                >
                                  {d.role}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-[11px] text-stone-600 font-mono">
                                {d.left_at ? new Date(d.left_at).toLocaleString() : "—"}
                              </td>
                              <td className="py-3 px-3">
                                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-xs font-semibold text-rose-950 max-w-md">
                                  "{d.reason}"
                                </div>
                              </td>
                              <td className="py-3 px-3 text-xs">
                                {d.appointed_leader_name ? (
                                  <span className="text-emerald-800 font-bold flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    Promoted: {d.appointed_leader_name}
                                  </span>
                                ) : d.disbanded_team ? (
                                  <span className="text-rose-700 font-bold">
                                    Team Disbanded
                                  </span>
                                ) : (
                                  <span className="text-stone-400">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* MODAL: CANDIDATE PROFILE DOSSIER */}
        <CandidateProfileModal
          isOpen={isCandidateModalOpen}
          onClose={() => setIsCandidateModalOpen(false)}
          candidate={selectedCandidateForModal}
          onInvite={
            isCurrentUserLeader
              ? (cand) => {
                  setPrefillInviteCandidate(cand);
                  setIsInviteModalOpen(true);
                }
              : undefined
          }
        />

        {/* MODAL: FACULTY ADVISOR PROFILE DOSSIER */}
        <FacultyProfileModal
          isOpen={isFacultyModalOpen}
          onClose={() => setIsFacultyModalOpen(false)}
          faculty={selectedFacultyForModal}
          onOnboard={
            isCurrentUserLeader && selectedFacultyForModal?.mentor_type !== 'industry'
              ? handleOnboardFacultyMentor
              : undefined
          }
        />

        {/* RICH ROLE VACANCY & DIRECT INVITE MODAL */}
        <RoleVacancyInviteModal
          isOpen={isInviteModalOpen}
          onClose={() => {
            setIsInviteModalOpen(false);
            setPrefillInviteCandidate(null);
          }}
          eventId={selectedEvent.id}
          teamId={team.id}
          currentTeamSize={teamConstraints.currentSize}
          maxTeamSize={teamConstraints.maxSize}
          isMaxCapacityReached={teamConstraints.isMaxCapacityReached}
          prefillCandidate={prefillInviteCandidate}
          inviteCode={team?.invite_code}
          onMemberAdded={(newMember) => {
            setTeamMembers([...teamMembers, newMember]);
          }}
          onVacancyPublished={(newVacancy) => {
            setJobPostsList([...jobPostsList, newVacancy]);
          }}
        />

        {/* TEAM SIZE REQUIREMENT ACTION MODAL */}
        <AnimatePresence>
          {showTeamSizeActionModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/40 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-white rounded-3xl border-2 border-[#D8CFBC] shadow-2xl p-6 max-w-md w-full space-y-5"
              >
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-stone-900 uppercase tracking-wide">
                        Recruit Team Members
                      </h3>
                      <p className="text-xs text-stone-500 font-medium">
                        Select how you want to discover or invite teammates
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTeamSizeActionModal(false)}
                    className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed">
                  Your team currently has{" "}
                  <strong className="text-stone-900 font-black">
                    {teamConstraints.currentSize}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-stone-900 font-black">
                    {teamConstraints.minSize}
                  </strong>{" "}
                  required members. You can directly invite candidates via their
                  registered email, or explore the live opportunity feed.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTeamSizeActionModal(false);
                      setPrefillInviteCandidate(null);
                      setIsInviteModalOpen(true);
                    }}
                    className="p-4 rounded-2xl border-2 border-[#1B4332] bg-[#1B4332] hover:bg-[#123124] text-white flex flex-col items-center text-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                  >
                    <UserPlus className="w-5 h-5" />
                    <span className="text-xs font-black uppercase tracking-wider">
                      Invite Member
                    </span>
                    <span className="text-[10px] text-white/80 font-medium">
                      Direct email invitation
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowTeamSizeActionModal(false);
                      navigate("/job-feed");
                    }}
                    className="p-4 rounded-2xl border-2 border-[#C9BDAB] bg-[#FAF7F2] hover:bg-white text-[#1B4332] flex flex-col items-center text-center gap-2 transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
                  >
                    <Briefcase className="w-5 h-5 text-[#993300]" />
                    <span className="text-xs font-black uppercase tracking-wider">
                      Job Feed
                    </span>
                    <span className="text-[10px] text-stone-500 font-medium">
                      Browse opportunity feed
                    </span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </Layout>
    );
  }

  const activeProjectId =
    (team as any)?.id || selectedEvent?.id || eventId || "";

  return (
    <Layout>
      {renderInvitationsModal()}
      {renderAssignRoleModal()}
      {renderDeletionModals()}

      <div className="w-full px-1 sm:px-3 py-3 space-y-6">
        {/* TAB 1: ACTIVE TEAM WORKSPACE */}
        {activeTab === "team" && (
          <div className="space-y-6">
            {/* PERSISTENT TEAM & PROJECT CONTEXT HEADER */}
            <div className="bg-white rounded-3xl border-2 border-[#E8DFD1] p-4 sm:p-5 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="p-1.5 px-2.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300 font-black text-xs">
                      {(team as any)?.ps_id ||
                        (team as any)?.TeamProblemStatements?.[0]
                          ?.ProblemStatement?.ps_id ||
                        "SIH1634"}
                    </span>
                    <h1 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight">
                      {team.name}
                    </h1>
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[#FAF6F0] text-stone-700 border border-stone-300">
                      Code: {isCurrentUserLeader ? team.invite_code : "••••••"}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        isCurrentUserLeader
                          ? "bg-amber-100 text-amber-900 border border-amber-300"
                          : "bg-emerald-100 text-emerald-900 border border-emerald-300"
                      }`}
                    >
                      {isCurrentUserLeader
                        ? "👑 Team Leader"
                        : "👤 Team Member"}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-stone-600 line-clamp-1">
                    {(team as any)?.ps_title ||
                      (team as any)?.TeamProblemStatements?.[0]
                        ?.ProblemStatement?.title ||
                      selectedPS?.title ||
                      "Selected Problem Statement"}
                  </p>
                </div>

                <div className="flex items-center gap-4 flex-wrap shrink-0">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-xs">
                    <GraduationCap className="w-4 h-4 text-[#1B4332]" />
                    <div>
                      <span className="text-[10px] uppercase font-black text-stone-400 block leading-tight">
                        Faculty Advisor
                      </span>
                      <span className="font-bold text-stone-800">
                        {team.mentor_name ||
                          (team as any).mentor?.display_name ||
                          onboardedMentor?.name ||
                          "Assigned Mentor"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-xs">
                    <Users className="w-4 h-4 text-[#1B4332]" />
                    <div>
                      <span className="text-[10px] uppercase font-black text-stone-400 block leading-tight">
                        Team Size
                      </span>
                      <span className="font-bold text-stone-800">
                        {allTeamMembers.length} Members
                      </span>
                    </div>
                  </div>

                  {/* Switch Team Button (for multi-team participants) */}
                  {userTeams && userTeams.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/events/${selectedEvent?.id || eventId}/my-teams`,
                        )
                      }
                      className="px-3.5 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <Layers className="w-3.5 h-3.5 text-amber-700" />
                      <span>Switch Team</span>
                    </button>
                  )}

                  {/* Team Settings Button (Accessible to BOTH Leader and Members) */}
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/events/${selectedEvent?.id || eventId}/team-settings`,
                      )
                    }
                    className="px-4 py-2 rounded-2xl bg-[#FAF8F5] hover:bg-stone-100 border border-[#E8DFD1] text-xs font-bold text-stone-700 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
                    <span>Team Settings {isCurrentUserLeader ? "" : "(View Only)"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* WORKSPACE SUB-NAVBAR: EXACT 5 TABS */}
            <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-[#E8DFD1] shadow-sm overflow-x-auto scrollbar-none flex-nowrap">
              {[
                { id: "tasks", label: "1. Tasks", icon: CheckSquare },
                {
                  id: "problem_canvas",
                  label: "2. Problem Inquiry Canvas",
                  icon: Compass,
                },
                {
                  id: "submissions_feedback",
                  label: "3. Submissions & Feedback",
                  icon: FileText,
                },
                {
                  id: "discussions",
                  label: "4. Team Discussions",
                  icon: MessageSquare,
                },
                { id: "notice_board", label: "5. Notice Board", icon: Bell },
              ].map((subTab) => {
                const Icon = subTab.icon;
                const isActive = workspaceSubTab === subTab.id;
                return (
                  <button
                    key={subTab.id}
                    type="button"
                    onClick={() => setWorkspaceSubTab(subTab.id as any)}
                    className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
                      isActive
                        ? "bg-[#1B4332] text-white shadow-md"
                        : "bg-[#FAF8F5] text-stone-700 border border-stone-200 hover:bg-stone-100"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{subTab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ══════════════ TAB 1: TASKS (DEFAULT VIEW) ══════════════ */}
            {workspaceSubTab === "tasks" && (
              <div className="w-full">
                {isCurrentUserLeader ? (
                  <LeaderTasksTab
                    eventId={selectedEvent?.id || eventId}
                    teamId={(team as any)?.id}
                    teamMembers={allTeamMembers}
                    isHackathon={true}
                    isLeader={true}
                  />
                ) : (
                  <TeamMemberDashboard
                    projectId={(team as any)?.id}
                    isLeaderView={false}
                    initialMembers={allTeamMembers}
                    isHackathon={true}
                  />
                )}
              </div>
            )}

            {/* ══════════════ TAB 2: Problem Inquiry Canvas (SHARED LIVE SIMULTANEOUS WORKSPACE) ══════════════ */}
            {workspaceSubTab === "problem_canvas" && (
              <div className="w-full">
                <ProblemEnquiryCanvas
                  teamId={(team as any)?.id || activeProjectId}
                  eventId={selectedEvent?.id || eventId}
                  initialProblemStatement={
                    (team as any)?.ps_title ||
                    (team as any)?.TeamProblemStatements?.[0]?.ProblemStatement
                      ?.title ||
                    ""
                  }
                  currentUserDisplayName={
                    user?.display_name ||
                    user?.name ||
                    (isCurrentUserLeader ? "Team Leader" : "Team Member")
                  }
                  exportMeta={{
                    teamName: team?.name,
                    inviteCode: team?.invite_code,
                    problemTitle:
                      (team as any)?.ps_title ||
                      (team as any)?.TeamProblemStatements?.[0]
                        ?.ProblemStatement?.title ||
                      selectedPS?.title,
                    psId:
                      (team as any)?.ps_id ||
                      (team as any)?.TeamProblemStatements?.[0]
                        ?.ProblemStatement?.ps_id,
                    mentorName:
                      team?.mentor_name || (team as any)?.mentor?.display_name,
                  }}
                />
              </div>
            )}

            {/* ══════════════ TAB 3: SUBMISSIONS & FEEDBACK (RESTFUL DELIVERABLES PORTAL) ══════════════ */}
            {workspaceSubTab === "submissions_feedback" && (
              <div className="w-full">
                <SubmissionsFeedbackTab
                  teamId={(team as any)?.id || ""}
                  eventId={selectedEvent?.id || eventId}
                  isLeader={isCurrentUserLeader}
                  isMentor={false}
                />
              </div>
            )}

            {/* ══════════════ TAB 4: CONFIDENTIAL TEAM & MENTOR DISCUSSIONS FORUM ══════════════ */}
            {workspaceSubTab === "discussions" && (
              <div className="w-full">
                <div className="w-full bg-white border-2 border-[#E8DFD1] rounded-2xl sm:rounded-3xl shadow-sm overflow-hidden flex flex-col h-[calc(100dvh-220px)] min-h-[460px] max-h-[740px] sm:h-[680px]">
                  {/* Top Bar of Forum */}
                  <div className="px-3 sm:px-5 py-2.5 sm:py-3.5 bg-white border-b border-[#E8DFD1] flex items-center justify-between gap-2 sm:gap-4 shrink-0">
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] flex items-center justify-center font-black text-xs sm:text-sm shrink-0">
                        #
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <h3 className="text-xs sm:text-sm font-black text-stone-900 tracking-tight truncate max-w-[130px] sm:max-w-xs md:max-w-md">
                            {team.name} • Team Forum
                          </h3>
                          <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9px] sm:text-[10px] font-black uppercase shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                            Live Sync
                          </span>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-stone-500 font-medium flex items-center gap-1 sm:gap-1.5 truncate">
                          <span className="truncate">Team & Mentor Only</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-[#1B4332] font-bold shrink-0">
                            <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            Encrypted
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => loadTeamDiscussions(false)}
                      className="p-1.5 sm:p-2 rounded-xl bg-[#FAF8F5] border border-stone-200 text-stone-600 hover:text-stone-900 transition-all cursor-pointer shrink-0"
                      title="Refresh discussions"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isDiscussionsLoading ? "animate-spin" : ""}`}
                      />
                    </button>
                  </div>

                  {/* Messages Scroll Area */}
                  <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-3 sm:py-4 space-y-3 sm:space-y-3.5 bg-[#FAF8F5]/60">
                    {isDiscussionsLoading && teamDiscussions.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center py-20 text-center space-y-2">
                        <Loader2 className="w-6 h-6 animate-spin text-[#1B4332]" />
                        <p className="text-xs font-bold text-stone-500">
                          Loading team discussions...
                        </p>
                      </div>
                    ) : teamDiscussions.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center py-20 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] text-[#1B4332] flex items-center justify-center shadow-2xs">
                          <MessageSquare className="w-6 h-6 text-[#1B4332]" />
                        </div>
                        <h4 className="text-sm font-black text-stone-900">
                          Confidential Team Discussion Space
                        </h4>
                        <p className="text-xs text-stone-500 max-w-sm leading-relaxed font-medium">
                          This discussion channel is cryptographically isolated
                          and confidential strictly to Team "{team.name}" and
                          your assigned faculty mentor.
                        </p>
                      </div>
                    ) : (
                      teamDiscussions.map((msg: any) => {
                        const isMe =
                          msg.sender_id === user?.id ||
                          (user?.display_name &&
                            msg.sender_name === user.display_name);
                        const isMentor =
                          msg.sender_role === "mentor" ||
                          msg.sender_role === "faculty";
                        const isLeader =
                          msg.sender_role === "leader" ||
                          msg.sender_role === "team_leader";

                        return (
                          <div
                            key={msg.id || `${msg.team_id}-${msg.created_at}`}
                            className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                          >
                            <div className="flex items-center gap-1.5 mb-1 px-1">
                              <span className="text-[11px] font-bold text-stone-800">
                                {msg.sender_name}
                              </span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[9px] font-black uppercase ${
                                  isMentor
                                    ? "bg-emerald-100 text-[#1B4332] border border-emerald-200"
                                    : isLeader
                                      ? "bg-amber-100 text-amber-900 border border-amber-200"
                                      : "bg-stone-100 text-stone-700 border border-stone-200"
                                }`}
                              >
                                {isMentor
                                  ? "Faculty Mentor"
                                  : isLeader
                                    ? "Team Leader"
                                    : "Team Member"}
                              </span>
                              <span className="text-[10px] text-stone-400 font-mono">
                                {msg.timestamp ||
                                  (msg.created_at
                                    ? new Date(
                                        msg.created_at,
                                      ).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })
                                    : "")}
                              </span>
                            </div>

                            <div
                              className={`max-w-[88%] sm:max-w-xl px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl text-xs font-medium leading-relaxed shadow-2xs ${
                                isMe
                                  ? "bg-[#1B4332] text-white rounded-tr-none"
                                  : "bg-white text-stone-900 border border-[#E8DFD1] rounded-tl-none"
                              }`}
                            >
                              {msg.text}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={discussionBottomRef} />
                  </div>

                  {/* Chat Input Bar */}
                  <form
                    onSubmit={handleSendTeamDiscussion}
                    className="p-2.5 sm:p-4 bg-white border-t border-[#E8DFD1] flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={newDiscussionText}
                      onChange={(e) => setNewDiscussionText(e.target.value)}
                      placeholder="Message team and faculty mentor..."
                      className="flex-1 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-stone-200 text-xs font-medium text-stone-900 bg-[#FAF8F5] focus:bg-white outline-none focus:border-[#1B4332] transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={
                        !newDiscussionText.trim() || isSendingDiscussion
                      }
                      className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0"
                    >
                      {isSendingDiscussion ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span className="hidden sm:inline">Send</span>
                          <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* ══════════════ TAB 5: NOTICE BOARD (EXACT LIVE NOTICE BOARD COMPONENT - READ ONLY) ══════════════ */}
            {workspaceSubTab === "notice_board" && (
              <div className="w-full">
                <NoticeBoardView
                  event={
                    selectedEvent || {
                      id: eventId || (team as any)?.event_id || "",
                      name:
                        (selectedEvent as any)?.name ||
                        (team as any)?.name ||
                        "Official Event Notice Board",
                    }
                  }
                  readOnly={true}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TEAMMATE MATCHMAKER */}
        {activeTab === "matchmaker" && selectedEvent && (
          <div className="p-6 rounded-2xl border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8DFD1] pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#2C2523] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#2D5A27]" />
                  <span>Teammate Matchmaker & Collaboration Directory</span>
                </h3>
                <p className="text-xs text-[#6C5F56] mt-0.5">
                  Browse unassigned registered students looking for teams or
                  explore active teams seeking new members.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 bg-[#F4EFE6] p-1.5 rounded-xl border border-[#E8DFD1]">
                <button
                  type="button"
                  onClick={handleToggleMatching}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isMatchingVisible
                      ? "bg-[#2D5A27] text-white shadow-sm"
                      : "bg-[#E8DFD1] text-[#6C5F56]"
                  }`}
                >
                  {isMatchingVisible ? "Profile Visible" : "Profile Hidden"}
                </button>
                <button
                  onClick={() => setMatchmakerSubTab("free_agents")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${
                    matchmakerSubTab === "free_agents"
                      ? "bg-[#2D5A27] text-white shadow-sm"
                      : "text-[#6C5F56] hover:text-[#2C2523]"
                  }`}
                >
                  Free-Agents ({freeAgents.length})
                </button>
                <button
                  onClick={() => setMatchmakerSubTab("teams")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${
                    matchmakerSubTab === "teams"
                      ? "bg-[#2D5A27] text-white shadow-sm"
                      : "text-[#6C5F56] hover:text-[#2C2523]"
                  }`}
                >
                  Solo Registrations ({matchmakerList.length})
                </button>
              </div>
            </div>

            {/* Real-time Search Input */}
            <div className="relative max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#6C5F56]" />
              <input
                type="text"
                value={matchmakerSearch}
                onChange={(e) => setMatchmakerSearch(e.target.value)}
                placeholder="Search by student name, skill (e.g. React), department..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
              />
            </div>

            {matchmakerSubTab === "free_agents" &&
              (filteredFreeAgents.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1]">
                  <p className="text-[#6C5F56] text-xs font-bold">
                    No free-agent students matching your search criteria.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredFreeAgents.map((agent) => (
                    <div
                      key={agent.id}
                      className="p-5 rounded-2xl bg-white border border-[#E8DFD1] space-y-4 hover:border-[#2D5A27] hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-extrabold text-[#2C2523] text-sm">
                              {agent.display_name || agent.username}
                            </h4>
                            <p className="text-xs text-[#6C5F56]">
                              {agent.department || "Student"} •{" "}
                              {agent.program_year ||
                                agent.academic_year ||
                                "Participant"}
                            </p>
                          </div>
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-[#2D5A27] border border-emerald-200">
                            {agent.availability_status || "Active"}
                          </span>
                        </div>

                        {agent.college_institution && (
                          <p className="text-xs text-[#6C5F56] font-bold">
                            🏫 {agent.college_institution}
                          </p>
                        )}

                        {Array.isArray(agent.technical_skills) &&
                          agent.technical_skills.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-[#6C5F56] uppercase">
                                Technical Skills
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {agent.technical_skills.map((s: string) => (
                                  <span
                                    key={s}
                                    className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FAF6F0] text-[#2D5A27] border border-[#E8DFD1]"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                        {Array.isArray(agent.domain_expertise) &&
                          agent.domain_expertise.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-[#6C5F56] uppercase">
                                Domain Focus
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {agent.domain_expertise.map((d: string) => (
                                  <span
                                    key={d}
                                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F4EFE6] text-[#4A3B32] border border-[#E8DFD1]"
                                  >
                                    {d}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                      </div>

                      <button
                        onClick={() => {
                          if (team?.invite_code) {
                            navigator.clipboard.writeText(team.invite_code);
                            toast.success(
                              `Invitation code copied! Share code ${team.invite_code} with ${agent.display_name || agent.username}`,
                            );
                          } else {
                            toast.success(
                              `Invite request logged for ${agent.display_name || agent.username}!`,
                            );
                          }
                        }}
                        className="w-full py-2 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 mt-2"
                      >
                        <UserCheck className="w-4 h-4" /> Invite to Team
                      </button>
                    </div>
                  ))}
                </div>
              ))}

            {matchmakerSubTab === "teams" &&
              (matchmakerList.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1]">
                  <p className="text-[#6C5F56] text-xs font-bold">
                    No solo registrees logged yet.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {matchmakerList.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-white border border-[#E8DFD1] space-y-4 hover:border-[#2D5A27] transition-all"
                    >
                      <div>
                        <h4 className="font-bold text-[#2C2523] text-sm">
                          {m.display_name || m.name}
                        </h4>
                        <p className="text-xs text-[#6C5F56]">{m.email}</p>
                      </div>
                      {m.bio && (
                        <p className="text-xs text-[#6C5F56] italic line-clamp-2 leading-relaxed">
                          {m.bio}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ))}
          </div>
        )}

        {/* TAB 3: FORUMS & Q&A */}
        {activeTab === "qa" && selectedEvent && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 p-6 rounded-2xl space-y-6 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
              <h3 className="text-base font-extrabold text-[#2C2523] uppercase">
                Discussion Board
              </h3>

              <form
                onSubmit={handleCreateThread}
                className="space-y-4 border-b border-[#E8DFD1] pb-6"
              >
                <h4 className="text-xs font-bold text-[#2D5A27] uppercase">
                  Post New Question
                </h4>
                <div>
                  <input
                    type="text"
                    value={newThreadTitle}
                    onChange={(e) => setNewThreadTitle(e.target.value)}
                    placeholder="Question Title (5+ chars)"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                    required
                  />
                </div>
                <div>
                  <textarea
                    value={newThreadContent}
                    onChange={(e) => setNewThreadContent(e.target.value)}
                    placeholder="Explain issue or details..."
                    className="w-full p-3 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523] h-20 resize-none"
                    required
                  />
                </div>
                <div className="flex justify-between items-center gap-2">
                  <select
                    value={newThreadCat}
                    onChange={(e) => setNewThreadCat(e.target.value)}
                    className="p-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523] font-bold"
                  >
                    <option value="General">General</option>
                    <option value="Technical">Technical</option>
                    <option value="Logistics">Logistics</option>
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <span>Post Question</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>

              {/* Category Filter Pills & Search */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {["All", "General", "Technical", "Logistics"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setQaCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all shrink-0 ${
                        qaCategoryFilter === cat
                          ? "bg-[#2D5A27] text-white shadow-sm"
                          : "bg-white text-[#6C5F56] border border-[#E8DFD1] hover:bg-[#FAF6F0]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#6C5F56]" />
                  <input
                    type="text"
                    value={qaSearchQuery}
                    onChange={(e) => setQaSearchQuery(e.target.value)}
                    placeholder="Filter threads..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                  />
                </div>

                <div className="space-y-2.5 max-h-[40vh] overflow-y-auto pr-1 pt-1">
                  {filteredThreads.length === 0 ? (
                    <p className="text-xs text-[#6C5F56] italic">
                      No threads found in this category.
                    </p>
                  ) : (
                    filteredThreads.map((th) => (
                      <div
                        key={th.id}
                        onClick={() => setSelectedThread(th)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          selectedThread?.id === th.id
                            ? "bg-[#FAF6F0] border-[#2D5A27] text-[#2C2523] shadow-sm"
                            : "bg-white border-[#E8DFD1] text-[#6C5F56] hover:border-amber-300"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h4 className="font-black text-[#2C2523] text-xs line-clamp-1">
                            {th.title}
                          </h4>
                          {th.is_resolved && (
                            <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded uppercase font-bold">
                              Resolved
                            </span>
                          )}
                        </div>
                        <div className="flex justify-between text-[10px] text-[#6C5F56] font-bold">
                          <span className="uppercase text-[#2D5A27]">
                            {th.category}
                          </span>
                          <span>
                            {new Date(th.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 p-6 rounded-2xl flex flex-col justify-between min-h-[50vh] border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
              {selectedThread ? (
                <>
                  <div className="space-y-6">
                    <div className="border-b border-[#E8DFD1] pb-4">
                      <span className="text-[10px] font-black text-[#2D5A27] bg-[#FAF6F0] px-2.5 py-1 rounded-lg uppercase border border-[#E8DFD1]">
                        {selectedThread.category}
                      </span>
                      <h2 className="text-xl font-black text-[#2C2523] mt-3 mb-1">
                        {selectedThread.title}
                      </h2>
                      <p className="text-xs text-[#6C5F56] font-bold">
                        Posted by{" "}
                        {selectedThread.author?.display_name || "Participant"}
                      </p>
                      <p className="text-xs text-[#2C2523] mt-4 bg-white p-4 rounded-xl border border-[#E8DFD1] leading-relaxed shadow-sm">
                        {selectedThread.content}
                      </p>
                    </div>

                    <div className="space-y-4 max-h-[30vh] overflow-y-auto pr-2">
                      <h4 className="text-xs font-bold text-[#6C5F56] uppercase">
                        Responses ({selectedThread.QAReplies?.length || 0})
                      </h4>
                      {selectedThread.QAReplies &&
                        selectedThread.QAReplies.map((rep) => (
                          <div
                            key={rep.id}
                            className={`p-4 rounded-xl border ${rep.is_official ? "bg-emerald-50/80 border-emerald-200" : "bg-white border-[#E8DFD1]"}`}
                          >
                            <div className="flex justify-between items-center text-xs mb-1.5">
                              <span className="font-bold text-[#2C2523] flex items-center gap-1.5">
                                {rep.replier?.display_name}
                                {rep.is_official && (
                                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-700 text-white font-bold uppercase">
                                    Official Response
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-[#6C5F56]">
                                {new Date(rep.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-xs text-[#6C5F56] leading-relaxed">
                              {rep.content}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>

                  <form
                    onSubmit={handleCreateReply}
                    className="border-t border-[#E8DFD1] pt-4 mt-6"
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newReplyContent}
                        onChange={(e) => setNewReplyContent(e.target.value)}
                        placeholder="Write a response..."
                        className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                        required
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors"
                      >
                        <span>Reply</span>
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="text-center py-20 my-auto space-y-2">
                  <HelpCircle className="w-10 h-10 text-[#6C5F56]/40 mx-auto" />
                  <p className="text-[#6C5F56] text-xs font-bold">
                    Select a thread from the left panel to view the discussion
                    or post a reply.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PROFILE & SETTINGS */}
        {activeTab === "settings" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <div className="lg:col-span-2 p-6 rounded-2xl space-y-6 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
              <h3 className="text-base font-extrabold text-[#2C2523] uppercase">
                Profile Customization
              </h3>

              <form onSubmit={handleSaveProfileSettings} className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-[#6C5F56] uppercase mb-2">
                    Short Bio
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Briefly describe your background or project goals..."
                    className="w-full p-3 text-sm rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523] h-28 resize-none"
                  />
                </div>

                <div className="border-t border-[#E8DFD1] pt-4">
                  <label className="block text-xs font-semibold text-[#6C5F56] uppercase mb-2">
                    Skills & Technologies
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3 min-h-[36px]">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="flex items-center gap-1 text-xs font-bold bg-[#FAF6F0] border border-[#E8DFD1] text-[#2D5A27] px-3 py-1 rounded-full"
                      >
                        <span>{s}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(s)}
                          className="hover:text-red-600 ml-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2 max-w-sm">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="e.g. Next.js"
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="px-4 py-2 bg-[#2D5A27] text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Tag</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-[#E8DFD1] pt-4 space-y-4">
                  <label className="block text-xs font-semibold text-[#6C5F56] uppercase">
                    Demographic & Department Info
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-[#6C5F56] uppercase mb-1">
                        Gender
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full p-2.5 text-xs rounded-xl bg-white border border-[#E8DFD1] text-[#2C2523]"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-[#6C5F56] uppercase mb-1">
                        Department
                      </label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full p-2.5 text-xs rounded-xl bg-white border border-[#E8DFD1] text-[#2C2523]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-[#6C5F56] uppercase mb-1">
                        Academic Year
                      </label>
                      <input
                        type="text"
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        className="w-full p-2.5 text-xs rounded-xl bg-white border border-[#E8DFD1] text-[#2C2523]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                >
                  Save Profile Details
                </button>
              </form>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <div className="p-6 rounded-2xl space-y-4 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
                <h3 className="text-md font-extrabold text-[#2C2523] uppercase">
                  Security & Credentials
                </h3>

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#6C5F56] uppercase mb-1">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#6C5F56] uppercase mb-1">
                      New Password (6+ chars)
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#6C5F56] uppercase mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#785340] hover:bg-[#5C3F30] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    Update Password
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {/* MODAL: CANDIDATE PROFILE DOSSIER */}
        <CandidateProfileModal
          isOpen={isCandidateModalOpen}
          onClose={() => setIsCandidateModalOpen(false)}
          candidate={selectedCandidateForModal}
          onInvite={
            isCurrentUserLeader
              ? (cand) => {
                  setPrefillInviteCandidate(cand);
                  setIsInviteModalOpen(true);
                }
              : undefined
          }
        />

        {/* MODAL: FACULTY ADVISOR PROFILE DOSSIER */}
        <FacultyProfileModal
          isOpen={isFacultyModalOpen}
          onClose={() => setIsFacultyModalOpen(false)}
          faculty={selectedFacultyForModal}
          onOnboard={
            isCurrentUserLeader ? handleOnboardFacultyMentor : undefined
          }
          actionButtonLabel="Send Mentorship Invitation"
        />

        {/* RECRUITMENT & VACANCY INVITE MODAL */}
        <RoleVacancyInviteModal
          isOpen={isInviteModalOpen}
          onClose={() => {
            setIsInviteModalOpen(false);
            setPrefillInviteCandidate(null);
          }}
          eventId={selectedEvent?.id || ""}
          teamId={team?.id || ""}
          currentTeamSize={teamConstraints.currentSize}
          maxTeamSize={teamConstraints.maxSize}
          isMaxCapacityReached={teamConstraints.isMaxCapacityReached}
          prefillCandidate={prefillInviteCandidate}
          inviteCode={team?.invite_code}
          onMemberAdded={(newMember) => {
            setTeamMembers((prev) => [...prev, newMember]);
          }}
        />
      </div>
    </Layout>
  );
};

export default ParticipantDashboard;
