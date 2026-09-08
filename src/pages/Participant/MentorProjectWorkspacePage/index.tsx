import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout';
import { EventService } from '@/services/event.service';
import { CandidateProfileModal } from '@/components/CandidateProfileModal';
import { useAuth } from '@/hooks/useAuth';
import { toast, Toaster } from 'react-hot-toast';
import {
  Users,
  FileCheck,
  ExternalLink,
  Crown,
  GraduationCap,
  Building2,
  Sparkles,
  SendHorizontal,
  Plus,
  X,
  Clock,
  ChevronDown,
  ChevronUp,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip
} from 'recharts';
import SubmissionsFeedbackTab from '@/components/SubmissionsFeedback/SubmissionsFeedbackTab';

// Harmonious, high-contrast color palettes for Recharts Pie Charts
const BATCH_PALETTE = ['#1B4332', '#2D6A4F', '#40916C', '#D97706', '#6366F1', '#EC4899', '#8B5CF6'];
const DEPT_PALETTE = ['#0F766E', '#0D9488', '#2563EB', '#D97706', '#9333EA', '#DC2626', '#059669'];

export const MentorProjectWorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId, projectId } = useParams<{ eventId: string; projectId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const auth = useAuth();
  const user: any = auth.user;

  // The 2 tabs: 'profile' (default) and 'submissions'
  const currentTab = searchParams.get('tab') === 'submissions' ? 'submissions' : 'profile';

  const [loading, setLoading] = useState<boolean>(true);
  const [projectData, setProjectData] = useState<any | null>(null);
  const [profileData, setProfileData] = useState<any | null>(null);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [expandDescription, setExpandDescription] = useState<boolean>(false);

  // Mentor Composition Recommendations State
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isSubmittingRec, setIsSubmittingRec] = useState<boolean>(false);
  const [recRoles, setRecRoles] = useState<string[]>([]);
  const [newRoleInput, setNewRoleInput] = useState<string>('');
  const [recBatchAdvice, setRecBatchAdvice] = useState<string>('');
  const [recDeptAdvice, setRecDeptAdvice] = useState<string>('');
  const [recNotes, setRecNotes] = useState<string>('');

  const switchTab = (tab: 'profile' | 'submissions') => {
    setSearchParams({ tab });
  };

  // Load project & profile data
  const loadProject = async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const [team, prof, recs] = await Promise.all([
        EventService.getTeamDetails(projectId).catch(() => null),
        EventService.getProjectProfile(projectId).catch(() => null),
        EventService.getTeamCompositionRecommendations(projectId).catch(() => []),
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
      console.error('Failed to load project details:', err);
      toast.error('Failed to load project details');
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
      tm.role === 'mentor' ||
      tm.role === 'advisor' ||
      tm.User?.role === 'faculty' ||
      tm.User?.role === 'mentor' ||
      tm.User?.role === 'industry_expert' ||
      Boolean(tm.User?.mentor_type) ||
      (user?.id && (tm.iam_user_id === user.id || tm.User?.id === user.id)) ||
      (user?.email && tm.User?.email && tm.User.email.toLowerCase() === user.email.toLowerCase());
    return !isMentor;
  });

  // Identify Leader
  const leaderMember =
    studentMembers.find((tm: any) => tm.is_leader || tm.role === 'leader') ||
    allMembers.find((tm: any) => tm.is_leader || tm.role === 'leader');

  const leaderUser = leaderMember?.User || leaderMember?.user || {};
  const leaderName =
    leaderUser.display_name ||
    leaderUser.name ||
    leaderUser.username ||
    leaderMember?.display_name ||
    'Student Leader';
  const leaderEmail = leaderUser.email || leaderMember?.email || 'Leader Contact Available';
  const leaderDept =
    leaderUser.department ||
    leaderMember?.department ||
    leaderUser.course ||
    'Department Registered';
  const leaderBatch =
    leaderUser.academic_year ||
    leaderUser.program_year ||
    leaderMember?.academic_year ||
    'Batch Registered';

  // Derived Problem Statement & SIH Dossier (Real Data Only)
  const linkedPs = projectData?.problem_statement || projectData?.TeamProblemStatements?.[0]?.ProblemStatement;
  const challengeObj = projectData?.Challenge || projectData?.challenge || profileData?.challenge;

  const psTitle =
    linkedPs?.title ||
    projectData?.ps_title ||
    challengeObj?.title ||
    projectData?.project_title ||
    profileData?.project_title ||
    projectData?.name ||
    'Selected Problem Statement';

  const psId =
    linkedPs?.ps_id ||
    projectData?.ps_id ||
    challengeObj?.ps_id ||
    '';

  const psDomain =
    linkedPs?.theme ||
    linkedPs?.category ||
    challengeObj?.track ||
    challengeObj?.category ||
    projectData?.track ||
    'General Innovation';

  const psMinistry =
    linkedPs?.organization ||
    challengeObj?.submitting_entity ||
    challengeObj?.organization ||
    'Smart India Hackathon';

  const psDescription =
    linkedPs?.description ||
    challengeObj?.description ||
    projectData?.project_description ||
    profileData?.project_description ||
    '';

  // SIH official portal link
  const rawSihLink =
    linkedPs?.additional_info?.sih_link ||
    linkedPs?.sih_link ||
    challengeObj?.additional_info?.sih_link ||
    '';

  const sihLink = rawSihLink && rawSihLink.startsWith('http')
    ? rawSihLink
    : 'https://sih.gov.in/sih2024PS';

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
      ''
    ).trim();
    const label = raw || 'Batch Pending';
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
      ''
    ).trim();
    const label = raw || 'Dept Pending';
    deptCounts[label] = (deptCounts[label] || 0) + 1;
  });

  const deptPieData = Object.entries(deptCounts).map(([name, value]) => ({
    name,
    value,
    percentage: Math.round((value / (studentMembers.length || 1)) * 100),
  }));

  // Quick addition of recommended roles
  const handleAddRoleChip = (role: string) => {
    const clean = role.trim();
    if (clean && !recRoles.includes(clean)) {
      setRecRoles([...recRoles, clean]);
      setNewRoleInput('');
    }
  };

  const handleRemoveRoleChip = (role: string) => {
    setRecRoles(recRoles.filter((r) => r !== role));
  };

  // Submit Mentor Composition Recommendation
  const handleRecommendComposition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;
    if (!recNotes.trim() && recRoles.length === 0 && !recBatchAdvice.trim() && !recDeptAdvice.trim()) {
      toast.error('Please specify at least one recommendation note or suggested role/batch change.');
      return;
    }

    setIsSubmittingRec(true);
    try {
      const payload = {
        recommended_roles: recRoles,
        recommended_batch_changes: recBatchAdvice.trim(),
        dept_recommendations: recDeptAdvice.trim(),
        feedback_notes: recNotes.trim(),
      };

      const result = await EventService.addTeamCompositionRecommendation(projectId, payload);
      toast.success('Composition recommendation submitted to team!');

      if (result) {
        setRecommendations((prev) => [result, ...prev]);
      }

      // Reset form
      setRecRoles([]);
      setNewRoleInput('');
      setRecBatchAdvice('');
      setRecDeptAdvice('');
      setRecNotes('');
    } catch (err: any) {
      console.error('Failed to submit composition recommendation:', err);
      toast.error(err?.response?.data?.message || 'Failed to submit recommendation');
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
            {data.value} {data.value === 1 ? 'member' : 'members'} ({data.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <Toaster position="top-right" />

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
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">

          {/* ══════════════════════════════════════════════════════════════════
              1. TOP HEADER & 2-TAB BAR (TEAM PROFILE | SUBMISSIONS & FEEDBACK)
          ══════════════════════════════════════════════════════════════════ */}
          <div className="bg-white border-2 border-[#D8CFBC] p-4 sm:p-5 rounded-3xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full bg-[#1B4332]/10 text-[#1B4332] text-[10px] font-black uppercase tracking-wider">
                    MENTOR DASHBOARD
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-700" />
                    <span>Active Workspace</span>
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1B4332] tracking-tight mt-0.5">
                  {projectData?.name || 'Project Team Workspace'}
                </h1>
              </div>
            </div>

            {/* THE ONLY 2 TABS */}
            <div className="flex items-center gap-1.5 bg-[#FAF8F5] p-1.5 rounded-2xl border border-[#D8CFBC] self-start md:self-auto shrink-0">
              <button
                type="button"
                onClick={() => switchTab('profile')}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer select-none ${
                  currentTab === 'profile'
                    ? 'bg-[#1B4332] text-white shadow-xs'
                    : 'bg-transparent text-[#5C615E] hover:text-[#1B4332] hover:bg-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Team Profile</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('submissions')}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer select-none ${
                  currentTab === 'submissions'
                    ? 'bg-[#1B4332] text-white shadow-xs'
                    : 'bg-transparent text-[#5C615E] hover:text-[#1B4332] hover:bg-white'
                }`}
              >
                <FileCheck className="w-4 h-4" />
                <span>Submissions & Feedback</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3 shadow-xs">
              <Loader2 className="w-8 h-8 animate-spin text-[#1B4332] mx-auto" />
              <p className="text-xs font-bold text-stone-500">Loading team overview...</p>
            </div>
          ) : currentTab === 'submissions' ? (
            /* ══════════════════════════════════════════════════════════════════
                TAB 2: SUBMISSIONS & FEEDBACK (EVALUATION PUSH & REVISION FLOW)
            ══════════════════════════════════════════════════════════════════ */
            <div className="w-full">
              <SubmissionsFeedbackTab
                teamId={projectId || ''}
                eventId={eventId}
                teamName={projectData?.name || 'Project Team'}
                isLeader={false}
                isMentor={true}
                currentUser={user}
              />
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
                        <p className={`text-xs text-stone-600 leading-relaxed ${expandDescription ? '' : 'line-clamp-2'}`}>
                          {psDescription}
                        </p>
                        {psDescription.length > 140 && (
                          <button
                            type="button"
                            onClick={() => setExpandDescription(!expandDescription)}
                            className="inline-flex items-center gap-1 text-[11px] font-black text-[#1B4332] hover:underline mt-1 cursor-pointer"
                          >
                            <span>{expandDescription ? 'Show less' : 'Read full scope'}</span>
                            {expandDescription ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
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
                        <p className="text-[10px] text-stone-500 truncate">{leaderEmail}</p>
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
                      {batchPieData.length} {batchPieData.length === 1 ? 'Batch' : 'Batches'}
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
                                  fill={BATCH_PALETTE[index % BATCH_PALETTE.length]}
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
                                style={{ backgroundColor: BATCH_PALETTE[idx % BATCH_PALETTE.length] }}
                              />
                              <span className="font-black text-stone-800 truncate text-[11px]" title={item.name}>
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
                      {deptPieData.length} {deptPieData.length === 1 ? 'Branch' : 'Branches'}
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
                                  fill={DEPT_PALETTE[index % DEPT_PALETTE.length]}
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
                                style={{ backgroundColor: DEPT_PALETTE[idx % DEPT_PALETTE.length] }}
                              />
                              <span className="font-black text-stone-800 truncate text-[11px]" title={item.name}>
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
                          {studentMembers.length} {studentMembers.length === 1 ? 'Student Participant' : 'Student Participants'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {studentMembers.length === 0 ? (
                    <div className="p-8 text-center bg-[#FAF8F5] rounded-2xl border border-[#E8DFD1]">
                      <p className="text-xs text-stone-500 font-medium">No student members found in this team.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {studentMembers.map((tm: any, idx: number) => {
                        const u = tm.User || tm.user || {};
                        const isLeader = tm.is_leader || tm.role === 'leader';
                        const name = u.display_name || u.name || u.username || 'Student Member';
                        const email = u.email || 'Email not provided';
                        const skills = Array.isArray(u.skills) ? u.skills : [];
                        const batch = u.academic_year || u.program_year || tm.academic_year || 'Batch Pending';
                        const dept = u.department || tm.department || 'Dept Pending';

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
                                <p className="text-[10px] text-stone-500 truncate">{email}</p>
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
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-amber-600" />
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
                  <form onSubmit={handleRecommendComposition} className="space-y-3 bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#E8DFD1]">
                    {/* ROLE SUGGESTIONS */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-stone-600 block">
                        Recommend Role / Skill Additions
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newRoleInput}
                          onChange={(e) => setNewRoleInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddRoleChip(newRoleInput);
                            }
                          }}
                          placeholder="e.g. AI Specialist, Hardware Eng"
                          className="flex-1 px-2.5 py-1.5 bg-white border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-[#1B4332]"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddRoleChip(newRoleInput)}
                          className="px-2.5 py-1.5 bg-[#1B4332] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* QUICK ROLE CHIPS */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {['AI / ML Specialist', 'IoT / Embedded', 'UI/UX Designer'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleAddRoleChip(preset)}
                            className="px-2 py-0.5 rounded-lg bg-white border border-[#D8CFBC] hover:border-[#1B4332] text-[9px] font-bold text-stone-600 transition-all cursor-pointer"
                          >
                            + {preset}
                          </button>
                        ))}
                      </div>

                      {recRoles.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {recRoles.map((role) => (
                            <span
                              key={role}
                              className="px-2 py-0.5 rounded-lg bg-[#1B4332] text-white text-[10px] font-black flex items-center gap-1"
                            >
                              <span>{role}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveRoleChip(role)}
                                className="hover:text-rose-300 transition-colors"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* BATCH & DEPT ADVICE */}
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={recBatchAdvice}
                        onChange={(e) => setRecBatchAdvice(e.target.value)}
                        placeholder="Recommend batch changes (e.g. recruit 2nd year juniors)"
                        className="w-full px-2.5 py-1.5 bg-white border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-[#1B4332]"
                      />
                      <input
                        type="text"
                        value={recDeptAdvice}
                        onChange={(e) => setRecDeptAdvice(e.target.value)}
                        placeholder="Recommend department balance (e.g. cross-dept ECE collab)"
                        className="w-full px-2.5 py-1.5 bg-white border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-[#1B4332]"
                      />
                    </div>

                    {/* ADVISORY NOTES */}
                    <textarea
                      rows={2}
                      value={recNotes}
                      onChange={(e) => setRecNotes(e.target.value)}
                      placeholder="Mentorship rationale & advice to team..."
                      className="w-full px-2.5 py-1.5 bg-white border border-[#D8CFBC] rounded-xl text-xs font-medium text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-[#1B4332] resize-y"
                    />

                    {/* SUBMIT BUTTON */}
                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        disabled={isSubmittingRec}
                        className="w-full py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {isSubmittingRec ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                            <span>Submitting...</span>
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
                  <div className="space-y-2 pt-1 max-h-56 overflow-y-auto pr-1">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-stone-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-stone-400" />
                      <span>Past Advisories ({recommendations.length})</span>
                    </h4>

                    {recommendations.length === 0 ? (
                      <p className="text-[11px] text-stone-400 italic py-2">No recommendations logged yet.</p>
                    ) : (
                      recommendations.map((rec: any, idx: number) => (
                        <div
                          key={rec.id || idx}
                          className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-black text-stone-900">{rec.mentor_name || 'Mentor'}</span>
                            <span className="text-stone-400 font-mono">
                              {rec.created_at ? new Date(rec.created_at).toLocaleDateString() : 'Recent'}
                            </span>
                          </div>

                          {Array.isArray(rec.recommended_roles) && rec.recommended_roles.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {rec.recommended_roles.map((r: string) => (
                                <span
                                  key={r}
                                  className="px-1.5 py-0.2 rounded bg-[#1B4332]/10 text-[#1B4332] text-[9px] font-bold"
                                >
                                  {r}
                                </span>
                              ))}
                            </div>
                          )}

                          {rec.recommended_batch_changes && (
                            <p className="text-[11px] text-stone-700 bg-white p-1.5 rounded-lg border border-[#E8DFD1]">
                              🎓 <strong>Batch:</strong> {rec.recommended_batch_changes}
                            </p>
                          )}

                          {rec.feedback_notes && (
                            <p className="text-[11px] text-stone-600 bg-white p-1.5 rounded-lg border border-[#E8DFD1]">
                              💬 {rec.feedback_notes}
                            </p>
                          )}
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
