import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { StudentProfileService } from '@/services/studentProfile.service';
import { EventService } from '@/services/event.service';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { emitRealtimeEvent } from '@/utils/realtimeSync';
import {
  ArrowLeft, Target, Users, Check,
  FileText, Award, BookOpen, Layers,
  Building2, CheckCircle2, ExternalLink,
  Youtube, Download, ShieldCheck, Loader2
} from 'lucide-react';

export const ProblemStatementDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId, psId } = useParams<{ eventId: string; psId: string }>();

  const [challenge, setChallenge] = useState<any | null>(null);
  const [team, setTeam] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSelecting, setIsSelecting] = useState<boolean>(false);

  useEffect(() => {
    fetchDetail();
  }, [eventId, psId]);

  const fetchDetail = async () => {
    if (!eventId || !psId) return;
    setLoading(true);
    try {
      const [psDetail, userTeam] = await Promise.all([
        StudentProfileService.getProblemStatementById(eventId, psId).catch(() => null),
        EventService.getMyTeam(eventId).catch(() => null),
      ]);

      if (psDetail) {
        setChallenge(psDetail);
      } else {
        toast.error('Problem statement not found');
      }
      setTeam(userTeam);
    } catch (err) {
      console.error('Failed to load challenge detail:', err);
      toast.error('Failed to load challenge details');
    } finally {
      setLoading(false);
    }
  };

  const isCurrentSelected = Boolean(
    team && (
      team.challenge_id === challenge?.id ||
      team.project_title === challenge?.title ||
      team.ps_id === challenge?.ps_id ||
      team.ps_id === challenge?.code
    )
  );

  const handleSelectPS = async () => {
    if (!challenge) return;
    setIsSelecting(true);

    try {
      if (team?.id) {
        if (team.is_locked || team.status === 'locked') {
          toast.error('Team charter is finalized and locked. Problem statement cannot be modified.');
          setIsSelecting(false);
          return;
        }

        // Persist selection directly into DB via backend TeamService!
        await EventService.selectChallenge(
          team.id,
          challenge.id || challenge.ps_id || challenge.code,
          challenge.title || challenge.name
        );

        // Synchronize local cache for instant zero-latency feedback
        localStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(challenge));
        sessionStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(challenge));

        // Realtime cross-tab & dashboard broadcast
        emitRealtimeEvent({
          type: 'team:updated',
          teamId: team.id,
          challengeId: challenge.id,
          challengeTitle: challenge.title || challenge.name,
          problemStatement: challenge
        });
        window.dispatchEvent(new Event('storage'));

        toast.success(`Problem statement successfully saved to team "${team.name}"!`);

        setTimeout(() => {
          navigate(`/events/${eventId}`);
        }, 600);
      } else {
        // No team yet: pre-select and direct to team creation flow
        localStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(challenge));
        sessionStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(challenge));
        toast.success(`Selected "${challenge.title || challenge.name}"! Complete team formation to lock it in.`);
        navigate(`/events/${eventId}/create-team?selectedPsId=${challenge.id || challenge.ps_id}`);
      }
    } catch (err: any) {
      console.error('Failed to select problem statement:', err);
      const msg = err?.response?.data?.message || err?.message || 'Failed to link problem statement to team';
      toast.error(msg);
    } finally {
      setIsSelecting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="w-full min-h-[80vh] bg-[#FAF8F5] flex items-center justify-center p-8">
          <div className="p-8 rounded-3xl bg-white border border-[#E8DFD1] text-center space-y-4 shadow-sm max-w-sm w-full">
            <Loader2 className="w-10 h-10 text-[#1B4332] animate-spin mx-auto" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-stone-900">Loading Challenge Dossier</h4>
              <p className="text-xs text-stone-500 font-medium">Fetching verified problem statement specifications...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!challenge) {
    return (
      <Layout>
        <div className="w-full min-h-[80vh] bg-[#FAF8F5] flex items-center justify-center p-8">
          <div className="p-8 rounded-3xl bg-white border border-[#E8DFD1] text-center space-y-4 shadow-sm max-w-md w-full">
            <Target className="w-12 h-12 text-[#8B5A2B] mx-auto opacity-80" />
            <h3 className="text-base font-bold text-stone-900">Problem Statement Not Found</h3>
            <p className="text-xs text-stone-600 font-medium">
              The requested problem statement may have been updated or removed from the event catalog.
            </p>
            <button
              type="button"
              onClick={() => navigate(`/events/${eventId}/problem-statements/select`)}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold hover:bg-[#123124] transition-all cursor-pointer shadow-xs"
            >
              Back to Catalog
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const psCode = challenge.ps_id || challenge.code || challenge.psId || 'PS-OFFICIAL';
  const psCategory = challenge.category || challenge.domain || 'Software';
  const psTrack = challenge.theme || challenge.track || challenge.domain || 'General Track';
  const psOrg = challenge.organization || challenge.submittingDept || challenge.submitting_entity || 'Event Organizing Committee';

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-screen bg-[#FAF8F5] text-stone-900 font-sans pb-24">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">

          {/* ══════════ TOP BREADCRUMB ROW (EMBEDDED, NO SEPARATE STICKY BAR) ══════════ */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#E8DFD1]/60">
            <button
              type="button"
              onClick={() => navigate(`/events/${eventId}/problem-statements/select`)}
              className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-[#1B4332] transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Problem Statements Catalog</span>
            </button>

            {team && (
              <div className="flex items-center gap-2 text-xs font-medium text-stone-600">
                <span className="text-stone-400">Your Team:</span>
                <span className="font-bold text-stone-900 px-2.5 py-0.5 rounded-lg bg-white border border-[#E8DFD1]">
                  {team.name}
                </span>
              </div>
            )}
          </div>

          {/* ══════════ HERO MASTHEAD CARD ══════════ */}
          <div className="bg-white border border-[#E8DFD1] rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
            {/* Badges Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono font-bold text-xs text-[#1B4332] bg-[#E8F5E9] px-3 py-1 rounded-lg border border-[#C8E6C9]">
                {psCode}
              </span>
              <span className="px-3 py-1 rounded-lg bg-[#FAF8F5] border border-[#E8DFD1] text-xs font-bold text-[#8B5A2B]">
                {psCategory}
              </span>
              <span className="px-3 py-1 rounded-lg bg-[#FAF8F5] border border-[#E8DFD1] text-xs font-bold text-stone-700">
                {psTrack}
              </span>
              <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Published & Verified</span>
              </span>
            </div>

            {/* Title */}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-stone-900 leading-snug tracking-tight break-words">
              {challenge.title || challenge.name}
            </h1>

            {/* Submitting Entity & Quick Stats Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-[#E8DFD1]/60 text-xs font-medium text-stone-600">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#1B4332] shrink-0" />
                <span>Submitting Entity:</span>
                <strong className="text-stone-900 font-bold">{psOrg}</strong>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#8B5A2B]" />
                  <span>Max Capacity: <strong className="text-stone-900">{challenge.max_teams || 'Open'}</strong></span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#1B4332]" />
                  <span>Submissions: <strong className="text-stone-900">{challenge.allowed_submissions_per_team || challenge.allowedSubmissions || 1} per Team</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* ══════════ MAIN CONTENT 2-COLUMN GRID ══════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {/* LEFT COLUMN: DETAILED DOSSIER (8 COLS) */}
            <div className="lg:col-span-8 space-y-6">

              {/* CARD 1: CHALLENGE DESCRIPTION & CONTEXT */}
              <div className="bg-white border border-[#E8DFD1] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                  <BookOpen className="w-5 h-5 text-[#1B4332]" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
                    Challenge Context & Problem Statement
                  </h2>
                </div>

                <div className="text-sm text-stone-700 font-normal leading-relaxed whitespace-pre-line space-y-3">
                  {challenge.description || 'No detailed background description provided.'}
                </div>
              </div>

              {/* CARD 2: EXPECTED OUTCOMES & DELIVERABLES */}
              {(challenge.expected_solution || challenge.expectedSolution) && (
                <div className="bg-white border border-[#E8DFD1] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                    <Award className="w-5 h-5 text-[#8B5A2B]" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-[#8B5A2B]">
                      Expected Outcomes & Technical Deliverables
                    </h3>
                  </div>

                  <p className="text-sm text-stone-700 font-normal leading-relaxed whitespace-pre-line">
                    {challenge.expected_solution || challenge.expectedSolution}
                  </p>
                </div>
              )}

              {/* CARD 3: REFERENCE RESOURCES / DATASETS */}
              {(challenge.youtube_link || challenge.dataset_file || challenge.additional_info) && (
                <div className="bg-white border border-[#E8DFD1] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                    <Layers className="w-5 h-5 text-stone-700" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-stone-800">
                      Supplementary Resources & Reference Material
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {challenge.youtube_link && (
                      <a
                        href={challenge.youtube_link}
                        target="_blank"
                        rel="noreferrer"
                        className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] hover:border-red-500 transition-all flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                            <Youtube className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-stone-900 group-hover:text-red-600 transition-colors">Video Briefing</h5>
                            <span className="text-[10px] text-stone-500 font-medium">Watch Reference Pitch</span>
                          </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-stone-400 group-hover:text-red-500" />
                      </a>
                    )}

                    {challenge.dataset_file && (
                      <a
                        href={challenge.dataset_file}
                        target="_blank"
                        rel="noreferrer"
                        className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] hover:border-[#1B4332] transition-all flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#1B4332] flex items-center justify-center shrink-0">
                            <Download className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-stone-900 group-hover:text-[#1B4332] transition-colors">Sample Dataset</h5>
                            <span className="text-[10px] text-stone-500 font-medium">Download Resources</span>
                          </div>
                        </div>
                        <Download className="w-4 h-4 text-stone-400 group-hover:text-[#1B4332]" />
                      </a>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN: ACTION & METADATA SIDEBAR (4 COLS) */}
            <div className="lg:col-span-4 space-y-6">

              {/* CARD 1: SELECTION ACTION CARD (POSITIONED PROMINENTLY IN THE FLOW) */}
              <div className="bg-white border-2 border-[#1B4332] rounded-3xl p-6 shadow-sm space-y-5">
                <div className="space-y-1.5 border-b border-stone-100 pb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B4332] text-[10px] font-bold uppercase tracking-wider">
                    Team Charter Selection
                  </span>
                  <h3 className="text-lg font-bold text-stone-900">
                    Commit This Objective
                  </h3>
                  <p className="text-xs text-stone-500 font-medium leading-relaxed">
                    Formally select this challenge for your team. This decision is stored permanently in the database and visible across all workspace views.
                  </p>
                </div>

                {isCurrentSelected ? (
                  <div className="p-4 rounded-2xl bg-[#E8F5E9] border border-[#C8E6C9] flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1B4332] shrink-0" />
                    <div className="text-xs">
                      <strong className="font-bold text-[#1B4332] block">Active Problem Statement</strong>
                      <span className="text-stone-600 font-medium">This challenge is already linked to your team.</span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isSelecting}
                    onClick={handleSelectPS}
                    className="w-full py-3.5 px-5 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-[0.99]"
                  >
                    {isSelecting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving to Database...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Select This Problem Statement</span>
                      </>
                    )}
                  </button>
                )}

                <div className="pt-2 text-[11px] text-stone-400 font-medium text-center">
                  ℹ️ Updates sync instantly across student & mentor dashboards without requiring a refresh.
                </div>
              </div>

              {/* CARD 2: ORGANIZATION PROFILE */}
              <div className="bg-white border border-[#E8DFD1] rounded-3xl p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] flex items-center justify-center text-[#1B4332] shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900">{psOrg}</h4>
                    <span className="text-[10px] text-stone-500 font-medium">Verified Publishing Organization</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs font-medium text-stone-600">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400">Track Category:</span>
                    <span className="text-stone-800 font-bold">{psCategory}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400">Assigned Domain:</span>
                    <span className="text-stone-800 font-bold">{psTrack}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400">Validation Status:</span>
                    <span className="text-emerald-700 font-bold">Organizer Approved</span>
                  </div>
                </div>
              </div>

              {/* CARD 3: RULES & GUIDELINES */}
              <div className="bg-white border border-[#E8DFD1] rounded-3xl p-6 shadow-xs space-y-3 text-xs text-stone-600">
                <h4 className="font-bold text-stone-900 flex items-center gap-1.5 border-b border-stone-100 pb-2">
                  <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
                  <span>Submission Governance</span>
                </h4>
                <ul className="space-y-2 list-disc list-inside font-medium leading-relaxed">
                  <li>Original engineering design and code deliverables required.</li>
                  <li>Architecture and milestones must be curated in the Project Specification.</li>
                  <li>All team members and faculty mentors collaborate under this objective.</li>
                </ul>
              </div>

            </div>

          </div>

        </div>
      </div>
    </Layout>
  );
};

export default ProblemStatementDetailPage;
