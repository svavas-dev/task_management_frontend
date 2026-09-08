import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { StudentProfileService } from '@/services/studentProfile.service';
import { EventService } from '@/services/event.service';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { emitRealtimeEvent } from '@/utils/realtimeSync';
import {
  Search, Target, Users, Check,
  ArrowRight, FileText, CheckCircle2
} from 'lucide-react';

export const ProblemStatementsSelectPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [team, setTeam] = useState<any | null>(null);
  const [problemStatements, setProblemStatements] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');

  const isCurrentUserLeader = useMemo(() => {
    if (!team || !user) return true;
    if (team.leader_id === user.id || team.leader_iam_id === user.id || team.created_by === user.id) return true;
    const currentMember = team.TeamMembers?.find((m: any) => 
      m.iam_user_id === user.id || m.user_id === user.id || m.User?.id === user.id || (m.User?.email && user.email && m.User.email.toLowerCase() === user.email.toLowerCase())
    );
    return Boolean(currentMember?.is_leader || currentMember?.role === 'leader' || currentMember?.role === 'TEAM_LEADER');
  }, [team, user]);

  useEffect(() => {
    fetchProblemStatements();
  }, [eventId]);

  const fetchProblemStatements = async () => {
    if (!eventId) return;
    setLoading(true);

    try {
      const [t, data, challenges] = await Promise.all([
        EventService.getMyTeam(eventId).catch(() => null),
        StudentProfileService.getProblemStatements(eventId).catch(() => []),
        EventService.getChallenges(eventId).catch(() => []),
      ]);
      setTeam(t);

      const combined = (data && data.length > 0) ? data : challenges;
      const seen = new Set<string>();
      const publishedOnly = (combined || []).filter((ps: any) => {
        const isPub = ps.status === 'published' || ps.status === 'approved' || ps.is_published === true || !ps.status;
        if (!isPub) return false;
        const codeKey = (ps.ps_id || ps.psId || ps.code || '').trim().toUpperCase();
        const titleKey = (ps.title || ps.name || '').trim().toLowerCase();
        const key = codeKey ? `code::${codeKey}` : `title::${titleKey}`;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      setProblemStatements(publishedOnly);
    } catch (err) {
      console.error('Failed to fetch published problem statements:', err);
      setProblemStatements([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPS = async (ps: any) => {
    if (team && !isCurrentUserLeader) {
      toast.error('Only the team leader can select or modify the team problem statement.');
      return;
    }

    // Check if team charter is locked
    if ((team as any)?.is_locked || (team as any)?.status === 'locked') {
      toast.error('Team charter is finalized and locked. Problem statement cannot be modified.');
      return;
    }

    try {
      if (team?.id) {
        // Persist to database via backend
        await EventService.selectChallenge(team.id, ps.id || ps.ps_id || ps.code, ps.title || ps.name);

        localStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(ps));
        sessionStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(ps));

        // Realtime instant broadcast
        emitRealtimeEvent({
          type: 'team:updated',
          teamId: team.id,
          challengeId: ps.id,
          challengeTitle: ps.title || ps.name,
          problemStatement: ps
        });
        window.dispatchEvent(new Event('storage'));

        toast.success(`Problem statement saved to team "${team.name}"!`);
        setTimeout(() => {
          if (searchParams.get('mode') === 'edit') {
            navigate(`/events/${eventId}/create-team?mode=edit&selectedPsId=${ps.id || ps.ps_id}`);
          } else {
            navigate(`/events/${eventId}`);
          }
        }, 500);
      } else {
        localStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(ps));
        sessionStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(ps));
        toast.success(`Selected "${ps.title || ps.name}"!`);
        navigate(`/events/${eventId}/create-team?selectedPsId=${ps.id || ps.ps_id}`);
      }
    } catch (e: any) {
      console.error('Failed to select problem statement:', e);
      toast.error(e?.response?.data?.message || 'Failed to link problem statement');
    }
  };

  // Domains list
  const domains = Array.from(
    new Set(problemStatements.map((ps) => ps.domain || ps.category || 'General').filter(Boolean))
  );

  const filteredPS = problemStatements.filter((ps) => {
    const q = searchQuery.toLowerCase();
    const title = (ps.title || ps.name || '').toLowerCase();
    const desc = (ps.description || '').toLowerCase();
    const code = (ps.ps_id || ps.code || '').toLowerCase();
    const domain = (ps.domain || ps.category || '').toLowerCase();

    const matchesQuery = title.includes(q) || desc.includes(q) || code.includes(q) || domain.includes(q);
    if (!matchesQuery) return false;

    if (selectedDomain === 'all') return true;
    return (ps.domain || ps.category || 'General').toLowerCase() === selectedDomain.toLowerCase();
  });

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-screen bg-[#FBF9F5] text-stone-900 font-sans pb-24">

        {/* ══════════ MASTHEAD & SEARCH ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#D8CFBC] pb-6">
            <div className="space-y-1.5 max-w-3xl">
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                Select Your Problem Statement
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
                Browse verified problem statements published by event organizers. Click a card to view complete challenge rubrics or select directly.
              </p>
            </div>

            <span className="text-xs font-bold text-stone-500 shrink-0">
              Showing <span className="text-[#1B4332] font-bold">{filteredPS.length}</span> Challenges
            </span>
          </div>

          {/* Search & Domain Filter */}
          <div className="pt-6 space-y-3">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search problem statements by title, code, domain, or keywords..."
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-[#D8CFBC] bg-white font-medium text-xs sm:text-sm text-stone-800 focus:ring-2 focus:ring-[#1B4332] focus:outline-none shadow-xs"
              />
              <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            {domains.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setSelectedDomain('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedDomain === 'all'
                      ? 'bg-[#1B4332] text-white shadow-2xs'
                      : 'bg-white hover:bg-[#FAF6F0] text-stone-700 border border-[#D8CFBC]'
                  }`}
                >
                  All Tracks ({problemStatements.length})
                </button>
                {domains.map((domain, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDomain(domain)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedDomain === domain
                        ? 'bg-[#1B4332] text-white shadow-2xs'
                        : 'bg-white hover:bg-[#FAF6F0] text-stone-700 border border-[#D8CFBC]'
                    }`}
                  >
                    {domain}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ══════════ CARD STYLE GRID ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10">
          {loading ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#D8CFBC] space-y-3 shadow-xs">
              <div className="w-10 h-10 border-4 border-[#1B4332] border-t-transparent rounded-full animate-spin mx-auto" />
              <h4 className="text-xs font-black uppercase text-[#1B4332] tracking-wider">
                Loading Challenges
              </h4>
              <p className="text-xs text-stone-500 font-medium">
                Fetching uploaded problem statements from event organizers...
              </p>
            </div>
          ) : filteredPS.length === 0 ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#D8CFBC] space-y-4 shadow-xs">
              <Target className="w-12 h-12 text-[#8B5A2B] mx-auto opacity-70" />
              <div className="space-y-1">
                <h3 className="text-base font-black text-stone-900">
                  No Problem Statements Match Your Search
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto font-medium">
                  Try adjusting your search terms or selecting another track.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPS.map((ps) => {
                const isSelected = Boolean(
                  team && (
                    team.challenge_id === ps.id ||
                    team.project_title === ps.title ||
                    team.ps_id === ps.ps_id ||
                    team.ps_id === ps.code
                  )
                );

                return (
                  <motion.div
                    key={ps.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -4 }}
                    className={`bg-white rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group cursor-pointer ${
                      isSelected
                        ? 'border-2 border-[#1B4332] ring-2 ring-[#1B4332]/10'
                        : 'border border-[#E8DFD1] hover:border-[#1B4332]'
                    }`}
                    onClick={() => navigate(`/events/${eventId}/problem-statements/${ps.id}/select`)}
                  >
                    <div className="space-y-3">
                      {/* Code & Domain Badges */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-[#1B4332] bg-[#E8F5E9] px-2.5 py-0.5 rounded border border-[#C8E6C9]">
                          {ps.ps_id || ps.code || 'CHALLENGE'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isSelected && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-100 border border-emerald-300 text-[10px] font-bold text-emerald-800">
                              Active
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-md bg-[#FAF8F5] border border-[#E8DFD1] text-[10px] font-bold text-[#8B5A2B]">
                            {ps.domain || ps.category || 'General Track'}
                          </span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="text-base font-bold text-stone-900 leading-snug group-hover:text-[#1B4332] transition-colors break-words">
                        {ps.title || ps.name}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-stone-600 font-normal line-clamp-3 leading-relaxed break-words">
                        {ps.description || 'No extended challenge description provided.'}
                      </p>

                      {/* Quota / Allowed submissions */}
                      <div className="flex items-center gap-3 pt-1 text-[11px] font-medium text-stone-500">
                        <div className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#8B5A2B]" />
                          <span>Max Teams: {ps.max_teams || 'Open'}</span>
                        </div>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-[#1B4332]" />
                          <span>{ps.allowed_submissions_per_team || 1} Submission(s)</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Action Buttons */}
                    <div className="pt-4 border-t border-[#E8DFD1]/60 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-bold text-stone-500 group-hover:text-[#1B4332] inline-flex items-center gap-1">
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>

                      {isSelected ? (
                        <button
                          type="button"
                          disabled
                          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow-2xs transition-all bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-default flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Active</span>
                        </button>
                      ) : team && !isCurrentUserLeader ? (
                        <span className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-stone-100 text-stone-400 border border-stone-200">
                          Leader Only
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectPS(ps);
                          }}
                          className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#123124] text-white"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Select</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
};

export default ProblemStatementsSelectPage;
