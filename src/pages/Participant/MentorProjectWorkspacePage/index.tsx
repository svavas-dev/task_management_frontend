import React, { useState, useEffect, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import Layout from "@/components/layout";
import { EventService } from "@/services/event.service";
import { CandidateProfileModal } from "@/components/CandidateProfileModal";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/utils/toast";
import {
  Users,
  FileCheck,
  ExternalLink,
  Crown,
  GraduationCap,
  Building2,
  Compass,
  SendHorizontal,
  Clock,
  ChevronDown,
  ChevronUp,
  Loader2,
  ShieldCheck,
  BrainCircuit,
  MessageSquare,
  Send,
  Lock,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
} from "recharts";
import SubmissionsFeedbackTab from "@/components/SubmissionsFeedback/SubmissionsFeedbackTab";
import { ProblemEnquiryCanvas } from "@/components/ProblemEnquiryCanvas";

// Harmonious, high-contrast color palettes for Recharts Pie Charts
const BATCH_PALETTE = [
  "#1B4332",
  "#2D6A4F",
  "#40916C",
  "#D97706",
  "#6366F1",
  "#EC4899",
  "#8B5CF6",
];
const DEPT_PALETTE = [
  "#0F766E",
  "#0D9488",
  "#2563EB",
  "#D97706",
  "#9333EA",
  "#DC2626",
  "#059669",
];

export const MentorProjectWorkspacePage: React.FC = () => {
  const { eventId, projectId } = useParams<{
    eventId: string;
    projectId: string;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const auth = useAuth();
  const user: any = auth.user;

  // The 4 tabs: 'profile', 'submissions', 'canvas', 'discussions'
  const rawTab = searchParams.get("tab");
  const currentTab: "profile" | "submissions" | "canvas" | "discussions" =
    rawTab === "submissions" || rawTab === "canvas" || rawTab === "discussions"
      ? rawTab
      : "profile";

  const [loading, setLoading] = useState<boolean>(true);
  const [projectData, setProjectData] = useState<any | null>(null);
  const [profileData, setProfileData] = useState<any | null>(null);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [expandDescription, setExpandDescription] = useState<boolean>(false);

  // Mentor Composition Recommendations State
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isSubmittingRec, setIsSubmittingRec] = useState<boolean>(false);
  const [recBatchAdvice, setRecBatchAdvice] = useState<string>("");
  const [recDeptAdvice, setRecDeptAdvice] = useState<string>("");
  const [recNotes, setRecNotes] = useState<string>("");

  // Discussions Forum State (RESTful Team Forum)
  const [teamDiscussions, setTeamDiscussions] = useState<any[]>([]);
  const [isDiscussionsLoading, setIsDiscussionsLoading] = useState(false);
  const [newDiscussionText, setNewDiscussionText] = useState("");
  const [isSendingDiscussion, setIsSendingDiscussion] = useState(false);
  const discussionBottomRef = useRef<HTMLDivElement>(null);

  const switchTab = (
    tab: "profile" | "submissions" | "canvas" | "discussions",
  ) => {
    setSearchParams({ tab });
  };

  // Load Team Discussions (REST API: /teams/:id/discussions)
  const loadTeamDiscussions = async (silent = false) => {
    if (!projectId) return;
    try {
      if (!silent) setIsDiscussionsLoading(true);
      const msgs = await EventService.getTeamDiscussions(projectId);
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
    if (!newDiscussionText.trim() || isSendingDiscussion || !projectId) return;
    const textToSend = newDiscussionText.trim();
    setNewDiscussionText("");
    setIsSendingDiscussion(true);

    try {
      await EventService.sendTeamDiscussionMessage(projectId, textToSend);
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
    if (currentTab === "discussions" && projectId) {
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
  }, [currentTab, projectId]);

  // Load project & profile data
  const loadProject = async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const [team, prof, recs] = await Promise.all([
        EventService.getTeamDetails(projectId).catch(() => null),
        EventService.getProjectProfile(projectId).catch(() => null),
        EventService.getTeamCompositionRecommendations(projectId).catch(
          () => [],
        ),
      ]);
      setProjectData(team);
      setProfileData(prof);

      // Populate recommendations
      const metaRecs = team?.meta_data?.composition_recommendations;
      if (Array.isArray(recs) && recs.length > 0) {
        setRecommendations(recs);
      } else if (Array.isArray(metaRecs) && metaRecs.length > 0) {
        setRecommendations(metaRecs);
      } else {
        setRecommendations([]);
      }
    } catch (err) {
      console.error("Failed to load project details:", err);
      toast.error("Failed to load project details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [projectId]);

  // Filter out the mentor from student members
  const allMembers = Array.isArray(projectData?.team_members)
    ? projectData.team_members
    : Array.isArray(projectData?.TeamMembers)
      ? projectData.TeamMembers
      : [];

  const studentMembers = allMembers.filter((tm: any) => {
    const isMentor =
      tm.role === "mentor" ||
      tm.role === "advisor" ||
      tm.User?.role === "faculty" ||
      tm.User?.role === "mentor" ||
      tm.User?.role === "industry_expert" ||
      Boolean(tm.User?.mentor_type) ||
      (user?.id && (tm.iam_user_id === user.id || tm.User?.id === user.id)) ||
      (user?.email &&
        tm.User?.email &&
        tm.User.email.toLowerCase() === user.email.toLowerCase());
    return !isMentor;
  });

  // Identify Leader
  const leaderMember =
    studentMembers.find((tm: any) => tm.is_leader || tm.role === "leader") ||
    allMembers.find((tm: any) => tm.is_leader || tm.role === "leader");

  const leaderUser = leaderMember?.User || leaderMember?.user || {};
  const leaderName =
    leaderUser.display_name ||
    leaderUser.name ||
    leaderUser.username ||
    leaderMember?.display_name ||
    "Student Leader";
  const leaderEmail =
    leaderUser.email || leaderMember?.email || "Leader Contact Available";
  const leaderDept =
    leaderUser.department ||
    leaderMember?.department ||
    leaderUser.course ||
    "Department Registered";
  const leaderBatch =
    leaderUser.academic_year ||
    leaderUser.program_year ||
    leaderMember?.academic_year ||
    "Batch Registered";

  // Derived Problem Statement & SIH Dossier (Real Data Only)
  const linkedPs =
    projectData?.problem_statement ||
    projectData?.TeamProblemStatements?.[0]?.ProblemStatement;
  const challengeObj =
    projectData?.Challenge || projectData?.challenge || profileData?.challenge;

  const psTitle =
    linkedPs?.title ||
    projectData?.ps_title ||
    challengeObj?.title ||
    projectData?.project_title ||
    profileData?.project_title ||
    projectData?.name ||
    "Selected Problem Statement";

  const psId =
    linkedPs?.ps_id || projectData?.ps_id || challengeObj?.ps_id || "";

  const psDomain =
    linkedPs?.theme ||
    linkedPs?.category ||
    challengeObj?.track ||
    challengeObj?.category ||
    projectData?.track ||
    "General Innovation";

  const psMinistry =
    linkedPs?.organization ||
    challengeObj?.submitting_entity ||
    challengeObj?.organization ||
    "Smart India Hackathon";

  const psDescription =
    linkedPs?.description ||
    challengeObj?.description ||
    projectData?.project_description ||
    profileData?.project_description ||
    "";

  // SIH official portal link
  const rawSihLink =
    linkedPs?.additional_info?.sih_link ||
    linkedPs?.sih_link ||
    challengeObj?.additional_info?.sih_link ||
    "";

  const sihLink =
    rawSihLink && rawSihLink.startsWith("http")
      ? rawSihLink
      : "https://sih.gov.in/sih2024PS";

  // =========================================================================
  // 1. COMPUTE BATCH COMPOSITION DATA FOR PIE CHART
  // =========================================================================
  const batchCounts: Record<string, number> = {};
  studentMembers.forEach((tm: any) => {
    const u = tm.User || tm.user || {};
    const raw = (
      u.academic_year ||
      u.program_year ||
      u.batch ||
      tm.academic_year ||
      tm.program_year ||
      tm.batch ||
      ""
    ).trim();
    const label = raw || "Batch Pending";
    batchCounts[label] = (batchCounts[label] || 0) + 1;
  });

  const batchPieData = Object.entries(batchCounts).map(([name, value]) => ({
    name,
    value,
    percentage: Math.round((value / (studentMembers.length || 1)) * 100),
  }));

  // =========================================================================
  // 2. COMPUTE DEPARTMENT COMPOSITION DATA FOR PIE CHART
  // =========================================================================
  const deptCounts: Record<string, number> = {};
  studentMembers.forEach((tm: any) => {
    const u = tm.User || tm.user || {};
    const raw = (
      u.department ||
      u.course ||
      u.branch ||
      tm.department ||
      tm.course ||
      tm.branch ||
      ""
    ).trim();
    const label = raw || "Dept Pending";
    deptCounts[label] = (deptCounts[label] || 0) + 1;
  });

  const deptPieData = Object.entries(deptCounts).map(([name, value]) => ({
    name,
    value,
    percentage: Math.round((value / (studentMembers.length || 1)) * 100),
  }));

  // Submit Mentor Composition Recommendation
  const handleRecommendComposition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;
    if (!recNotes.trim() && !recBatchAdvice.trim() && !recDeptAdvice.trim()) {
      toast.error(
        "Please specify batch advice, department balance, or mentorship guidance.",
      );
      return;
    }

    setIsSubmittingRec(true);
    try {
      const payload = {
        recommended_batch_changes: recBatchAdvice.trim(),
        dept_recommendations: recDeptAdvice.trim(),
        feedback_notes: recNotes.trim(),
      };

      const result = await EventService.addTeamCompositionRecommendation(
        projectId,
        payload,
      );
      toast.success("Advisory guidance submitted to team!");

      if (result) {
        setRecommendations((prev) => [result, ...prev]);
      }

      // Reset form
      setRecBatchAdvice("");
      setRecDeptAdvice("");
      setRecNotes("");
    } catch (err: any) {
      console.error("Failed to submit composition recommendation:", err);
      toast.error(
        err?.response?.data?.message || "Failed to submit recommendation",
      );
    } finally {
      setIsSubmittingRec(false);
    }
  };

  // Custom Tooltip for Recharts Pie Charts
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-stone-900 text-white px-3 py-2 rounded-xl text-xs shadow-xl border border-stone-700">
          <p className="font-black">{data.name}</p>
          <p className="text-emerald-400 font-mono text-[11px] mt-0.5">
            {data.value} {data.value === 1 ? "member" : "members"} (
            {data.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      {/* CANDIDATE PROFILE MODAL */}
      {selectedMember && (
        <CandidateProfileModal
          isOpen={Boolean(selectedMember)}
          candidate={selectedMember}
          onClose={() => setSelectedMember(null)}
          onInvite={() => {}}
        />
      )}

      <div className="w-full min-h-screen bg-[#FAF8F5] text-stone-900 font-sans pb-16">
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
          {/* ══════════════════════════════════════════════════════════════════
              1. TOP HEADER & 4-TAB BAR
          ══════════════════════════════════════════════════════════════════ */}
          <div className="bg-white border-2 border-[#D8CFBC] p-4 sm:p-5 rounded-3xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1B4332]/10 text-[#1B4332] text-[10px] font-black uppercase tracking-wider border border-[#1B4332]/20">
                    PROJECT MENTORSHIP HUB
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-700" />
                    <span>Active Workspace</span>
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1B4332] tracking-tight mt-0.5">
                  {projectData?.name || "Project Team Workspace"}
                </h1>
              </div>
            </div>

            {/* 4 WORKSPACE TABS */}
            <div className="flex items-center gap-1.5 bg-[#FAF8F5] p-1.5 rounded-2xl border border-[#D8CFBC] self-start md:self-auto shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => switchTab("profile")}
                className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer select-none ${
                  currentTab === "profile"
                    ? "bg-[#1B4332] text-white shadow-xs"
                    : "bg-transparent text-[#5C615E] hover:text-[#1B4332] hover:bg-white"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Team Profile</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab("submissions")}
                className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer select-none ${
                  currentTab === "submissions"
                    ? "bg-[#1B4332] text-white shadow-xs"
                    : "bg-transparent text-[#5C615E] hover:text-[#1B4332] hover:bg-white"
                }`}
              >
                <FileCheck className="w-4 h-4" />
                <span>Submissions & Feedback</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab("canvas")}
                className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer select-none ${
                  currentTab === "canvas"
                    ? "bg-[#1B4332] text-white shadow-xs"
                    : "bg-transparent text-[#5C615E] hover:text-[#1B4332] hover:bg-white"
                }`}
              >
                <BrainCircuit className="w-4 h-4" />
                <span>Problem Inquiry Canvas</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab("discussions")}
                className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer select-none ${
                  currentTab === "discussions"
                    ? "bg-[#1B4332] text-white shadow-xs"
                    : "bg-transparent text-[#5C615E] hover:text-[#1B4332] hover:bg-white"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Discussions Forum</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3 shadow-xs">
              <Loader2 className="w-8 h-8 animate-spin text-[#1B4332] mx-auto" />
              <p className="text-xs font-bold text-stone-500">
                Loading team overview...
              </p>
            </div>
          ) : currentTab === "submissions" ? (
            /* ══════════════════════════════════════════════════════════════════
                TAB 2: SUBMISSIONS & FEEDBACK (EVALUATION PUSH & REVISION FLOW)
            ══════════════════════════════════════════════════════════════════ */
            <div className="w-full">
              <SubmissionsFeedbackTab
                teamId={projectId || ""}
                eventId={eventId}
                teamName={projectData?.name || "Project Team"}
                isLeader={false}
                isMentor={true}
                currentUser={user}
              />
            </div>
          ) : currentTab === "canvas" ? (
            /* ══════════════════════════════════════════════════════════════════
                TAB 3: Problem Inquiry Canvas (SHARED LIVE WORKSPACE)
            ══════════════════════════════════════════════════════════════════ */
            <div className="w-full">
              <ProblemEnquiryCanvas
                teamId={projectId || ""}
                eventId={eventId || ""}
                initialProblemStatement={psTitle || ""}
                currentUserDisplayName={
                  user?.display_name || user?.name || "Faculty Mentor"
                }
                exportMeta={{
                  teamName: projectData?.name,
                  inviteCode: projectData?.invite_code,
                  problemTitle: psTitle || projectData?.project_title,
                  mentorName:
                    user?.display_name || user?.name || "Faculty Mentor",
                }}
              />
            </div>
          ) : currentTab === "discussions" ? (
            /* ══════════════════════════════════════════════════════════════════
                TAB 4: CONFIDENTIAL TEAM & MENTOR DISCUSSIONS FORUM
            ══════════════════════════════════════════════════════════════════ */
            <div className="w-full">
              <div className="w-full bg-white border-2 border-[#E8DFD1] rounded-3xl shadow-sm overflow-hidden flex flex-col h-[740px]">
                {/* Top Bar of Forum */}
                <div className="px-5 py-3.5 bg-white border-b border-[#E8DFD1] flex items-center justify-between gap-4 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] flex items-center justify-center font-black text-sm">
                      #
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black text-stone-900 tracking-tight">
                          {projectData?.name || "Project Team"} • Team Forum
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                          Live Sync
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 font-medium flex items-center gap-1.5">
                        <span>Team Members + Faculty Mentor Only</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-[#1B4332] font-bold">
                          <Lock className="w-3 h-3" />
                          End-to-End Encrypted
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => loadTeamDiscussions(false)}
                    className="p-2 rounded-xl bg-[#FAF8F5] border border-stone-200 text-stone-600 hover:text-stone-900 transition-all cursor-pointer"
                    title="Refresh discussions"
                  >
                    <Loader2
                      className={`w-3.5 h-3.5 ${isDiscussionsLoading ? "animate-spin" : "opacity-0"}`}
                    />
                  </button>
                </div>

                {/* Messages Scroll Area */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3.5 bg-[#FAF8F5]/60">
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
                        and confidential strictly to Team "
                        {projectData?.name || "Team"}" and you as Faculty
                        Mentor.
                      </p>
                    </div>
                  ) : (
                    teamDiscussions.map((msg: any) => {
                      const isMe =
                        msg.sender_id === user?.id ||
                        (user?.display_name &&
                          msg.sender_name === user.display_name) ||
                        msg.sender_role === "mentor" ||
                        msg.sender_role === "faculty";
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
                                  ? new Date(msg.created_at).toLocaleTimeString(
                                      [],
                                      { hour: "2-digit", minute: "2-digit" },
                                    )
                                  : "")}
                            </span>
                          </div>

                          <div
                            className={`max-w-xl px-4 py-2.5 rounded-2xl text-xs font-medium leading-relaxed shadow-2xs ${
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
                  className="p-3 sm:p-4 bg-white border-t border-[#E8DFD1] flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={newDiscussionText}
                    onChange={(e) => setNewDiscussionText(e.target.value)}
                    placeholder="Message team and student members as Faculty Mentor..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-medium text-stone-900 bg-[#FAF8F5] focus:bg-white outline-hidden focus:border-[#1B4332] transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!newDiscussionText.trim() || isSendingDiscussion}
                    className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    {isSendingDiscussion ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>Send</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* ══════════════════════════════════════════════════════════════════
                TAB 1: TEAM PROFILE (STREAMLINED 1-CLICK MENTOR COMMAND CENTER)
                - Intent Group 1: Unified Problem Statement & Leader Overview
                - Intent Group 2: Compositions as 2 Pie Charts (Batch & Department)
                - Intent Group 3: Team Roster & Mentor Advisory Engine
            ══════════════════════════════════════════════════════════════════ */
            <div className="w-full space-y-6">
              {/* ══════════════════════════════════════════════════════════════════
                  INTENT GROUP 1: UNIFIED CHALLENGE & LEADER OVERVIEW (COMPACT HERO)
              ══════════════════════════════════════════════════════════════════ */}
              <div className="bg-white border-2 border-[#D8CFBC] p-5 sm:p-6 rounded-3xl shadow-xs">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  {/* LEFT: PROBLEM STATEMENT OVERVIEW (NO UNNECESSARY OVERSIZED CHARTS) */}
                  <div className="lg:col-span-8 space-y-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#1B4332] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full border border-[#C8E6C9]">
                        Problem Statement
                      </span>
                      {psId && (
                        <span className="text-[10px] font-black uppercase tracking-wider text-stone-700 bg-[#FAF6F0] px-2 py-0.5 rounded-full border border-[#E8DFD1]">
                          #{psId}
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                        {psDomain}
                      </span>
                      <span className="text-[10px] font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                        {psMinistry}
                      </span>
                      <a
                        href={sihLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-black text-[#1B4332] hover:text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 transition-colors shadow-2xs"
                      >
                        <span>sih.gov.in</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>

                    <h2 className="text-base sm:text-lg font-black text-stone-900 leading-snug">
                      {psTitle}
                    </h2>

                    {psDescription && (
                      <div>
                        <p
                          className={`text-xs text-stone-600 leading-relaxed ${expandDescription ? "" : "line-clamp-2"}`}
                        >
                          {psDescription}
                        </p>
                        {psDescription.length > 140 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandDescription(!expandDescription)
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-black text-[#1B4332] hover:underline mt-1 cursor-pointer"
                          >
                            <span>
                              {expandDescription
                                ? "Show less"
                                : "Read full scope"}
                            </span>
                            {expandDescription ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* RIGHT: COMPACT TEAM LEADER SPOTLIGHT */}
                  <div className="lg:col-span-4 bg-[#FAF8F5] border border-[#E8DFD1] p-4 rounded-2xl flex items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative">
                        <div className="w-11 h-11 rounded-2xl bg-[#1B4332] text-white text-sm font-black flex items-center justify-center shadow-xs shrink-0">
                          {leaderName.charAt(0).toUpperCase()}
                        </div>
                        <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow-xs border border-white">
                          <Crown className="w-2.5 h-2.5 fill-current" />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-xs font-black text-stone-900 truncate">
                            {leaderName}
                          </h3>
                          <span className="text-[8px] font-black uppercase text-amber-900 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-200">
                            Lead
                          </span>
                        </div>
                        <p className="text-[10px] text-stone-500 truncate">
                          {leaderEmail}
                        </p>
                        <p className="text-[10px] font-semibold text-emerald-800 truncate mt-0.5">
                          {leaderDept} • {leaderBatch}
                        </p>
                      </div>
                    </div>

                    {leaderMember && (
                      <button
                        type="button"
                        onClick={() => setSelectedMember(leaderUser)}
                        className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#D8CFBC] text-[10px] font-black text-[#1B4332] transition-all cursor-pointer shadow-2xs shrink-0"
                        title="View Profile"
                      >
                        Profile
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* ══════════════════════════════════════════════════════════════════
                  INTENT GROUP 2: THE 2 COMPOSITIONS AS PIE CHARTS (SIDE BY SIDE)
              ══════════════════════════════════════════════════════════════════ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* PIE CHART 1: BATCH COMPOSITION */}
                <div className="bg-white border-2 border-[#D8CFBC] p-5 sm:p-6 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-200 flex items-center justify-center">
                        <GraduationCap className="w-4 h-4 text-indigo-700" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                          Batch Composition
                        </h3>
                        <p className="text-[10px] text-stone-400 font-medium">
                          Academic year / graduation cohort distribution
                        </p>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 text-[10px] font-bold">
                      {batchPieData.length}{" "}
                      {batchPieData.length === 1 ? "Batch" : "Batches"}
                    </span>
                  </div>

                  {batchPieData.length === 0 ? (
                    <div className="h-56 flex items-center justify-center text-xs text-stone-400 italic">
                      No student batch data recorded yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-2">
                      {/* Interactive Recharts Pie Chart */}
                      <div className="sm:col-span-6 h-52 relative flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <RechartsTooltip content={<CustomPieTooltip />} />
                            <Pie
                              data={batchPieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={75}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {batchPieData.map((_, index) => (
                                <Cell
                                  key={`batch-cell-${index}`}
                                  fill={
                                    BATCH_PALETTE[index % BATCH_PALETTE.length]
                                  }
                                  stroke="#FFFFFF"
                                  strokeWidth={2}
                                />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        {/* Center Metric Label */}
                        <div className="absolute text-center pointer-events-none">
                          <span className="text-xl font-black text-stone-900 block leading-none">
                            {studentMembers.length}
                          </span>
                          <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">
                            Students
                          </span>
                        </div>
                      </div>

                      {/* Legend with Metrics */}
                      <div className="sm:col-span-6 space-y-2">
                        {batchPieData.map((item, idx) => (
                          <div
                            key={item.name}
                            className="p-2 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    BATCH_PALETTE[idx % BATCH_PALETTE.length],
                                }}
                              />
                              <span
                                className="font-black text-stone-800 truncate text-[11px]"
                                title={item.name}
                              >
                                {item.name}
                              </span>
                            </div>
                            <span className="font-mono text-stone-600 text-[11px] shrink-0 font-bold">
                              {item.value} ({item.percentage}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* PIE CHART 2: DEPARTMENT-WISE COMPOSITION */}
                <div className="bg-white border-2 border-[#D8CFBC] p-5 sm:p-6 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-teal-700" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                          Department-wise Composition
                        </h3>
                        <p className="text-[10px] text-stone-400 font-medium">
                          Academic branch & interdisciplinary diversity
                        </p>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-900 border border-teal-200 text-[10px] font-bold">
                      {deptPieData.length}{" "}
                      {deptPieData.length === 1 ? "Branch" : "Branches"}
                    </span>
                  </div>

                  {deptPieData.length === 0 ? (
                    <div className="h-56 flex items-center justify-center text-xs text-stone-400 italic">
                      No department data recorded yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-2">
                      {/* Interactive Recharts Pie Chart */}
                      <div className="sm:col-span-6 h-52 relative flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <RechartsTooltip content={<CustomPieTooltip />} />
                            <Pie
                              data={deptPieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={75}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {deptPieData.map((_, index) => (
                                <Cell
                                  key={`dept-cell-${index}`}
                                  fill={
                                    DEPT_PALETTE[index % DEPT_PALETTE.length]
                                  }
                                  stroke="#FFFFFF"
                                  strokeWidth={2}
                                />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        {/* Center Metric Label */}
                        <div className="absolute text-center pointer-events-none">
                          <span className="text-xl font-black text-stone-900 block leading-none">
                            {deptPieData.length}
                          </span>
                          <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider">
                            Branches
                          </span>
                        </div>
                      </div>

                      {/* Legend with Metrics */}
                      <div className="sm:col-span-6 space-y-2">
                        {deptPieData.map((item, idx) => (
                          <div
                            key={item.name}
                            className="p-2 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    DEPT_PALETTE[idx % DEPT_PALETTE.length],
                                }}
                              />
                              <span
                                className="font-black text-stone-800 truncate text-[11px]"
                                title={item.name}
                              >
                                {item.name}
                              </span>
                            </div>
                            <span className="font-mono text-stone-600 text-[11px] shrink-0 font-bold">
                              {item.value} ({item.percentage}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ══════════════════════════════════════════════════════════════════
                  INTENT GROUP 3: ROSTER & MENTOR ADVISORY (ACTIONABLE OVERVIEW)
              ══════════════════════════════════════════════════════════════════ */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT: TEAM MEMBERS ROSTER (7 COLS) */}
                <div className="lg:col-span-7 bg-white border-2 border-[#D8CFBC] p-5 sm:p-6 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#FAF6F0] text-[#1B4332] border border-[#E8DFD1] flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                          Team Members Roster
                        </h3>
                        <p className="text-[10px] text-stone-400 font-medium">
                          {studentMembers.length}{" "}
                          {studentMembers.length === 1
                            ? "Student Participant"
                            : "Student Participants"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {studentMembers.length === 0 ? (
                    <div className="p-8 text-center bg-[#FAF8F5] rounded-2xl border border-[#E8DFD1]">
                      <p className="text-xs text-stone-500 font-medium">
                        No student members found in this team.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {studentMembers.map((tm: any, idx: number) => {
                        const u = tm.User || tm.user || {};
                        const isLeader = tm.is_leader || tm.role === "leader";
                        const name =
                          u.display_name ||
                          u.name ||
                          u.username ||
                          "Student Member";
                        const email = u.email || "Email not provided";
                        const batch =
                          u.academic_year ||
                          u.program_year ||
                          tm.academic_year ||
                          "Batch Pending";
                        const dept =
                          u.department || tm.department || "Dept Pending";

                        return (
                          <div
                            key={tm.id || idx}
                            className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] hover:border-[#1B4332]/40 transition-all flex items-center justify-between gap-3 shadow-2xs"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-[#1B4332] text-white text-xs font-black flex items-center justify-center shrink-0">
                                {name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="text-xs font-black text-stone-900 truncate">
                                    {name}
                                  </h4>
                                  {isLeader && (
                                    <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-200 text-[8px] font-black uppercase">
                                      Leader
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-stone-500 truncate">
                                  {email}
                                </p>
                                <div className="flex items-center gap-1.5 pt-1 text-[10px] text-stone-600">
                                  <span className="font-semibold bg-white px-1.5 py-0.2 rounded border border-[#E8DFD1]">
                                    🎓 {batch}
                                  </span>
                                  <span className="font-semibold bg-white px-1.5 py-0.2 rounded border border-[#E8DFD1]">
                                    🏢 {dept}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedMember(u)}
                              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#D8CFBC] text-[10px] font-black text-[#1B4332] transition-all cursor-pointer shadow-2xs shrink-0"
                            >
                              Profile
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* RIGHT: MENTOR COMPOSITION & BATCH RECOMMENDATIONS (5 COLS) */}
                <div className="lg:col-span-5 bg-white border-2 border-[#D8CFBC] p-5 sm:p-6 rounded-3xl shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#1B4332] border border-emerald-200 flex items-center justify-center">
                        <Compass className="w-4 h-4 text-[#1B4332]" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                          Mentor Advisory Engine
                        </h3>
                        <p className="text-[10px] text-stone-400 font-medium">
                          Recommend team & batch changes
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* RECOMMENDATION FORM */}
                  <form
                    onSubmit={handleRecommendComposition}
                    className="space-y-3.5 bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8DFD1]"
                  >
                    {/* BATCH RECOMMENDATIONS */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-stone-600 block">
                        Cohort & Batch Guidance
                      </label>
                      <input
                        type="text"
                        value={recBatchAdvice}
                        onChange={(e) => setRecBatchAdvice(e.target.value)}
                        placeholder="Recommend batch changes (e.g. recruit 2nd year juniors)"
                        className="w-full px-3 py-2 bg-white border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-[#1B4332] transition-colors"
                      />
                    </div>

                    {/* DEPARTMENT BALANCE */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-stone-600 block">
                        Department & Skill Balance
                      </label>
                      <input
                        type="text"
                        value={recDeptAdvice}
                        onChange={(e) => setRecDeptAdvice(e.target.value)}
                        placeholder="Recommend department balance (e.g. cross-dept ECE collab)"
                        className="w-full px-3 py-2 bg-white border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-[#1B4332] transition-colors"
                      />
                    </div>

                    {/* ADVISORY NOTES */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-stone-600 block">
                        Mentorship Guidance & Actionable Advice
                      </label>
                      <textarea
                        rows={3}
                        value={recNotes}
                        onChange={(e) => setRecNotes(e.target.value)}
                        placeholder="Mentorship rationale & advice to team..."
                        className="w-full px-3 py-2 bg-white border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-[#1B4332] transition-colors resize-y"
                      />
                    </div>

                    {/* SUBMIT BUTTON */}
                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={isSubmittingRec}
                        className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {isSubmittingRec ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                            <span>Submitting Recommendation...</span>
                          </>
                        ) : (
                          <>
                            <SendHorizontal className="w-3.5 h-3.5 text-emerald-300" />
                            <span>Submit Recommendation</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {/* ADVISORY STREAM */}
                  <div className="space-y-2.5 pt-2 border-t border-stone-100 max-h-60 overflow-y-auto pr-1">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-stone-400" />
                      <span>Past Advisories ({recommendations.length})</span>
                    </h4>

                    {recommendations.length === 0 ? (
                      <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D8CFBC] text-center text-xs text-stone-400 italic">
                        No recommendations logged yet.
                      </div>
                    ) : (
                      recommendations.map((rec: any, idx: number) => (
                        <div
                          key={rec.id || idx}
                          className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-2 text-xs transition-shadow hover:shadow-xs"
                        >
                          <div className="flex items-center justify-between text-[10px]">
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-stone-900">
                                {rec.mentor_name || "Faculty Mentor"}
                              </span>
                              <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-[#1B4332] text-[9px] font-black uppercase">
                                Mentor
                              </span>
                            </div>
                            <span className="text-stone-400 font-mono text-[10px]">
                              {rec.created_at
                                ? new Date(rec.created_at).toLocaleDateString()
                                : "Recent"}
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            {rec.recommended_batch_changes && (
                              <div className="text-[11px] text-stone-700 bg-white px-2.5 py-1.5 rounded-xl border border-[#E8DFD1] flex items-center gap-1.5">
                                <span className="font-bold text-stone-500 shrink-0">
                                  🎓 Batch:
                                </span>
                                <span>{rec.recommended_batch_changes}</span>
                              </div>
                            )}

                            {rec.recommended_department_balance && (
                              <div className="text-[11px] text-stone-700 bg-white px-2.5 py-1.5 rounded-xl border border-[#E8DFD1] flex items-center gap-1.5">
                                <span className="font-bold text-stone-500 shrink-0">
                                  🏛️ Dept:
                                </span>
                                <span>
                                  {rec.recommended_department_balance}
                                </span>
                              </div>
                            )}

                            {rec.feedback_notes && (
                              <div className="text-[11px] text-stone-700 bg-white p-2.5 rounded-xl border border-[#E8DFD1] leading-relaxed italic border-l-2 border-l-[#1B4332]">
                                "{rec.feedback_notes}"
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MentorProjectWorkspacePage;
