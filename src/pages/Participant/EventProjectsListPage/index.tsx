import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import Layout from '@/components/layout';
import { EventService } from '@/services/event.service';
import { toast, Toaster } from 'react-hot-toast';
import {
  ArrowLeft, Search, Filter, KeyRound, Users, Target,
  CheckCircle2, ChevronRight, UserPlus, Clock, ExternalLink,
  Loader2, X
} from 'lucide-react';

export const EventProjectsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId: string }>();

  const [eventDetails, setEventDetails] = useState<any | null>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const [requestingTeamId, setRequestingTeamId] = useState<string | null>(null);

  // Join Using Code Modal State
  const [isCodeModalOpen, setIsCodeModalOpen] = useState<boolean>(false);
  const [codeInput, setCodeInput] = useState<string>('');
  const [isSearchingCode, setIsSearchingCode] = useState<boolean>(false);
  const [searchedTeam, setSearchedTeam] = useState<any | null>(null);
  const [codeSearchError, setCodeSearchError] = useState<string | null>(null);

  const loadData = async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      const [ev, projs] = await Promise.all([
        EventService.getEventDetails(eventId).catch(() => null),
        EventService.getActiveProjectsForEvent(eventId).catch(() => []),
      ]);
      setEventDetails(ev);
      setProjects(Array.isArray(projs) ? projs : []);
    } catch (err) {
      console.error('Failed to load event projects:', err);
      toast.error('Failed to load projects for this event');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId]);

  // Extract unique tracks
  const tracks = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      const trk = p.Challenge?.track || p.track || 'General';
      if (trk) set.add(trk);
    });
    return ['all', ...Array.from(set)];
  }, [projects]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      const name = (p.name || '').toLowerCase();
      const psTitle = (p.Challenge?.title || p.project_title || p.ps_title || '').toLowerCase();
      const track = (p.Challenge?.track || p.track || 'General').toLowerCase();
      const leaderName = (p.leader?.name || p.leader_name || '').toLowerCase();

      const matchesSearch = !q || name.includes(q) || psTitle.includes(q) || track.includes(q) || leaderName.includes(q);
      const matchesTrack = selectedTrack === 'all' || (p.Challenge?.track || p.track || 'General').toLowerCase() === selectedTrack.toLowerCase();

      return matchesSearch && matchesTrack;
    });
  }, [projects, searchQuery, selectedTrack]);

  // Request to mentor action
  const handleRequestToMentor = async (teamId: string, teamName: string) => {
    try {
      setRequestingTeamId(teamId);
      const res = await EventService.requestToMentorTeam(teamId);
      toast.success(res?.message || `Mentorship request sent to Team "${teamName}" leader!`);
      setProjects((prev) =>
        prev.map((p) => (p.id === teamId ? { ...p, has_pending_request: true } : p))
      );
      if (searchedTeam && searchedTeam.id === teamId) {
        setSearchedTeam({ ...searchedTeam, has_pending_request: true });
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to submit mentorship request';
      toast.error(msg);
    } finally {
      setRequestingTeamId(null);
    }
  };

  // Search Team by Code
  const handleSearchCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = codeInput.trim().toUpperCase();
    if (!clean) {
      setCodeSearchError('Please enter a team invite code');
      return;
    }

    setIsSearchingCode(true);
    setCodeSearchError(null);
    setSearchedTeam(null);

    try {
      const foundTeam = await EventService.getTeamByInviteCode(clean);
      if (foundTeam && foundTeam.id) {
        setSearchedTeam(foundTeam);
      } else {
        setCodeSearchError('No active team found matching this invite code.');
      }
    } catch (err: any) {
      setCodeSearchError(err?.response?.data?.message || 'Invalid invite code or team not found.');
    } finally {
      setIsSearchingCode(false);
    }
  };

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-screen bg-[#FAF8F5] text-stone-900 font-sans pb-20">
        
        {/* ══════════ UNIFIED TOP HEADER: HEADING + SEARCH + JOIN USING CODE IN SAME LINE ══════════ */}
        <div className="w-full bg-white border-b border-[#E8DFD1] sticky top-0 z-30 shadow-2xs px-4 sm:px-6 lg:px-8 py-4">
          <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            {/* LEFT: BACK + PAGE HEADING */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate(eventId ? `/events/${eventId}` : '/participant-dashboard')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-700 transition-all cursor-pointer shadow-2xs shrink-0"
                title="Back to Overview"
              >
                <ArrowLeft className="w-4 h-4 text-[#1B4332]" />
                <span className="hidden sm:inline">Back</span>
              </button>

              <div className="border-l border-stone-200 pl-3">
                <h1 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight flex items-center gap-2">
                  <span>Event Projects Directory</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B4332] text-xs font-black border border-[#C8E6C9]">
                    {projects.length}
                  </span>
                </h1>
                <span className="text-[11px] font-mono font-bold text-stone-500 block truncate max-w-xs">
                  {eventDetails?.name || 'Event Projects'}
                </span>
              </div>
            </div>

            {/* MIDDLE: SEARCH BAR IN SAME LINE */}
            <div className="relative flex-1 max-w-2xl">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects by title, team name, problem statement, or track..."
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-[#D8CFBC] bg-[#FAF8F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 font-medium placeholder:text-stone-400"
              />
            </div>

            {/* RIGHT: JOIN USING CODE BUTTON IN SAME LINE */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCodeInput('');
                  setSearchedTeam(null);
                  setCodeSearchError(null);
                  setIsCodeModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-2 shrink-0"
              >
                <KeyRound className="w-4 h-4 text-emerald-300" />
                <span>Join Using Code</span>
              </button>
            </div>
          </div>

          {/* TRACK FILTER PILLS */}
          {tracks.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pt-3 pb-1 scrollbar-none border-t border-stone-100 mt-3">
              <span className="text-[11px] font-bold text-stone-400 shrink-0 mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Tracks:
              </span>
              {tracks.map((trk) => (
                <button
                  key={trk}
                  type="button"
                  onClick={() => setSelectedTrack(trk)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedTrack === trk
                      ? 'bg-[#1B4332] text-white shadow-xs'
                      : 'bg-[#FAF6F0] text-stone-600 border border-[#E8DFD1] hover:border-stone-400'
                  }`}
                >
                  {trk === 'all' ? 'All Tracks' : trk}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ══════════ FULL VIEWPORT MAIN CONTENT ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Showing <strong className="text-[#1B4332]">{filteredProjects.length}</strong> of {projects.length} Projects</span>
          </div>

          {/* PROJECTS GRID */}
          {loading ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#1B4332] mx-auto" />
              <p className="text-xs font-bold text-stone-500">Loading verified projects from event registry...</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3">
              <Target className="w-8 h-8 text-stone-400 mx-auto" />
              <h4 className="text-sm font-black text-stone-800">No Projects Found</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                No active teams match your search or filter query. Try searching with different keywords.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProjects.map((proj) => {
                const challengeTitle =
                  proj.Challenge?.title || proj.project_title || proj.ps_title || 'Selected Problem Statement';
                const track = proj.Challenge?.track || proj.track || 'General';
                const studentMembers = (proj.TeamMembers || []).filter(
                  (m: any) => m.role !== 'mentor' && m.role !== 'advisor' && !m.User?.mentor_type
                );
                const isMentoredByMe = proj.is_mentored_by_me;
                const hasPending = proj.has_pending_request;
                const isAssigned = proj.mentor_status === 'assigned' || proj.mentor_id;

                return (
                  <div
                    key={proj.id}
                    className="p-5 rounded-3xl bg-white border border-[#E8DFD1] hover:border-[#1B4332] transition-all shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3.5">
                      {/* CARD TOP HEADER */}
                      <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
                        <div>
                          <span className="px-2 py-0.5 rounded-md bg-[#FAF6F0] text-stone-600 border border-[#E8DFD1] text-[9px] font-mono font-bold">
                            CODE: {proj.invite_code || 'N/A'}
                          </span>
                          <h3 className="text-base font-black text-stone-900 mt-1 line-clamp-1">
                            {proj.name}
                          </h3>
                        </div>

                        {isMentoredByMe ? (
                          <span className="px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#1B4332] text-[9px] font-black uppercase tracking-wider border border-[#C8E6C9] flex items-center gap-1 shrink-0">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Your Team</span>
                          </span>
                        ) : hasPending ? (
                          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[9px] font-black uppercase tracking-wider border border-amber-300 flex items-center gap-1 shrink-0">
                            <Clock className="w-3 h-3 text-amber-700" />
                            <span>Pending</span>
                          </span>
                        ) : isAssigned ? (
                          <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 text-[9px] font-black uppercase tracking-wider border border-stone-200 shrink-0">
                            Mentored
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 text-[9px] font-black uppercase tracking-wider border border-blue-200 shrink-0">
                            Open
                          </span>
                        )}
                      </div>

                      {/* PROBLEM STATEMENT DOSSIER */}
                      <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-stone-400">
                          <span>Problem Statement</span>
                          <span className="text-[#1B4332]">{track}</span>
                        </div>
                        <p className="text-xs font-black text-stone-900 line-clamp-2">
                          {challengeTitle}
                        </p>
                        {proj.Challenge?.submitting_entity && (
                          <span className="text-[10px] text-[#8B5A2B] font-bold block pt-0.5">
                            Org: {proj.Challenge.submitting_entity}
                          </span>
                        )}
                      </div>

                      {/* ROSTER PREVIEW */}
                      <div className="flex items-center justify-between text-xs text-stone-600 pt-1">
                        <div className="flex items-center gap-1.5 font-bold">
                          <Users className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>{studentMembers.length} Student Members</span>
                        </div>
                        <span className="text-[10px] text-stone-400 font-medium">
                          {proj.created_at ? new Date(proj.created_at).toLocaleDateString() : 'Active'}
                        </span>
                      </div>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="pt-3 border-t border-stone-100 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/events/${eventId}/teams/${proj.id}`)}
                        className="flex-1 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-800 transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1"
                      >
                        <span>View Profile</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      {!isMentoredByMe && (
                        <button
                          type="button"
                          disabled={hasPending || requestingTeamId === proj.id}
                          onClick={() => handleRequestToMentor(proj.id, proj.name)}
                          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1 ${
                            hasPending
                              ? 'bg-amber-50 text-amber-800 border border-amber-300 cursor-default'
                              : 'bg-[#1B4332] hover:bg-[#123124] text-white'
                          }`}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{hasPending ? 'Requested' : requestingTeamId === proj.id ? 'Sending...' : 'Apply'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ══════════ JOIN USING CODE MODAL ══════════ */}
      {isCodeModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity"
              onClick={() => setIsCodeModalOpen(false)}
            />
            <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[#FAF8F5] border border-[#E8DFD1] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              {/* MODAL HEADER */}
              <div className="p-5 bg-white border-b border-[#E8DFD1] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#E8F5E9] border border-[#C8E6C9] flex items-center justify-center text-[#1B4332]">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-stone-900">Find Team via Invite Code</h3>
                    <p className="text-xs text-stone-500 font-medium">
                      Enter the 6-character code provided by the student team leader.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCodeModalOpen(false)}
                  className="p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* MODAL BODY */}
              <div className="p-6 space-y-4 overflow-y-auto">
                <form onSubmit={handleSearchCode} className="space-y-3">
                  <label className="block text-xs font-black uppercase tracking-wider text-stone-700">
                    Team Invite Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="e.g. JHKM09"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#D8CFBC] font-mono font-bold text-xs uppercase tracking-wider text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332]"
                      maxLength={12}
                      autoFocus
                    />
                    <button
                      type="submit"
                      disabled={isSearchingCode}
                      className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-2xs flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {isSearchingCode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                      <span>Search</span>
                    </button>
                  </div>
                </form>

                {codeSearchError && (
                  <p className="text-xs text-rose-700 font-bold bg-rose-50 p-3 rounded-xl border border-rose-200">
                    {codeSearchError}
                  </p>
                )}

                {/* SEARCH RESULT PREVIEW CARD */}
                {searchedTeam && (
                  <div className="p-4 rounded-2xl bg-white border border-emerald-300 shadow-xs space-y-3.5">
                    <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-2.5">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono font-bold text-[10px]">
                          CODE: {searchedTeam.invite_code}
                        </span>
                        <h4 className="text-sm font-black text-stone-900 mt-1">
                          {searchedTeam.name}
                        </h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B4332] text-[10px] font-black uppercase">
                        Verified Team
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-1">
                      <span className="text-[10px] font-black uppercase text-stone-400 block">
                        Problem Statement
                      </span>
                      <p className="text-xs font-bold text-stone-900">
                        {searchedTeam.Challenge?.title || searchedTeam.project_title || 'Problem Statement Selected'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-stone-600">
                      <span>Roster: <strong>{searchedTeam.TeamMembers?.length || searchedTeam.member_count || 1} Members</strong></span>
                      <span>Formed: {searchedTeam.created_at ? new Date(searchedTeam.created_at).toLocaleDateString() : 'Active'}</span>
                    </div>

                    {/* ACTIONS FOR SEARCHED TEAM */}
                    <div className="flex gap-2 pt-2 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCodeModalOpen(false);
                          navigate(`/events/${eventId}/teams/${searchedTeam.id}`);
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-800 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                        <span>View Team Profile</span>
                      </button>

                      <button
                        type="button"
                        disabled={searchedTeam.has_pending_request || requestingTeamId === searchedTeam.id}
                        onClick={() => handleRequestToMentor(searchedTeam.id, searchedTeam.name)}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5 ${
                          searchedTeam.has_pending_request
                            ? 'bg-amber-100 text-amber-900 border border-amber-300 cursor-default'
                            : 'bg-[#1B4332] hover:bg-[#123124] text-white'
                        }`}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>{searchedTeam.has_pending_request ? 'Request Sent' : 'Apply to Mentor'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </Layout>
  );
};

export default EventProjectsListPage;
