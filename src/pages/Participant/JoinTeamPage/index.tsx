import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Search, UserPlus, KeyRound,
  ArrowRight, X, ExternalLink
} from 'lucide-react';

export const JoinTeamPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  // Running Feed State
  const [jobPosts, setJobPosts] = useState<any[]>([]);
  const [incompleteTeams, setIncompleteTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // "Have Invite Code?" Modal State
  const [isCodeModalOpen, setIsCodeModalOpen] = useState<boolean>(false);
  const [typedCode, setTypedCode] = useState<string>('');
  const [searchingCode, setSearchingCode] = useState<boolean>(false);
  const [foundTeam, setFoundTeam] = useState<any | null>(null);
  const [codeLookupError, setCodeLookupError] = useState<string | null>(null);
  const [isJoiningDirectly, setIsJoiningDirectly] = useState<boolean>(false);

  useEffect(() => {
    fetchRecruitmentFeed();
  }, [eventId]);

  const fetchRecruitmentFeed = async () => {
    setLoading(true);
    try {
      const [jobs, teams] = await Promise.all([
        EventService.getOpenVacancies(eventId).catch(() => []),
        eventId ? StudentProfileService.getIncompleteTeams(eventId).catch(() => []) : Promise.resolve([]),
      ]);
      setJobPosts(jobs || []);
      setIncompleteTeams(teams || []);
    } catch (err) {
      console.error('Failed to load recruitment feed:', err);
    } finally {
      setLoading(false);
    }
  };

  // Background freeze & Escape key listener for Modal
  useEffect(() => {
    if (isCodeModalOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsCodeModalOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = 'unset';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isCodeModalOpen]);

  // Live code search inside Modal
  useEffect(() => {
    const clean = typedCode.trim().toUpperCase();
    if (clean.length >= 4) {
      const timer = setTimeout(async () => {
        setSearchingCode(true);
        setCodeLookupError(null);
        try {
          const team = await EventService.lookupTeamByCode(clean, eventId);
          if (team) {
            setFoundTeam(team);
            setCodeLookupError(null);
          } else {
            setFoundTeam(null);
            setCodeLookupError('No active team matches this invite code.');
          }
        } catch {
          setFoundTeam(null);
          setCodeLookupError('Failed to lookup invite code.');
        } finally {
          setSearchingCode(false);
        }
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setFoundTeam(null);
      setCodeLookupError(null);
    }
  }, [typedCode, eventId]);

  const handleDirectJoin = async (codeToJoin: string) => {
    if (!codeToJoin.trim()) return;
    setIsJoiningDirectly(true);
    try {
      await EventService.joinTeam(codeToJoin.trim().toUpperCase());
      toast.success('Successfully enrolled into the team!');
      setIsCodeModalOpen(false);
      navigate(eventId ? `/events/${eventId}/team-settings` : '/participant-dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to join team via code');
    } finally {
      setIsJoiningDirectly(false);
    }
  };

  // Combine feed items
  const feedItems: any[] = [];

  // Add Job Posts
  jobPosts.forEach((post) => {
    feedItems.push({
      id: post.id,
      type: 'JOB_POST',
      role_title: post.role_title,
      team_id: post.team_id || post.Team?.id,
      team_name: post.Team?.name || 'Recruiting Team',
      invite_code: post.Team?.invite_code,
      poster_name: post.poster?.display_name || 'Team Leader',
      required_skills: post.required_skills || [],
      eligibility: post.eligibility,
      preference: post.preference,
      created_at: post.created_at,
    });
  });

  // Add Incomplete Teams as open spots if not already covered
  incompleteTeams.forEach((team) => {
    const existingForTeam = feedItems.find((item) => item.team_id === team.id);
    if (!existingForTeam) {
      feedItems.push({
        id: `TEAM-${team.id}`,
        type: 'TEAM_OPENING',
        role_title: 'Team Contributor / Open Spot',
        team_id: team.id,
        team_name: team.name,
        invite_code: team.invite_code,
        poster_name: team.TeamMembers?.[0]?.User?.display_name || 'Team Leader',
        required_skills: team.skills_required || [],
        eligibility: team.aim_scope || 'Actively seeking members to complete roster.',
        created_at: team.created_at,
      });
    }
  });

  // Filtering by search query only
  const filteredFeed = feedItems.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesQuery =
      item.role_title?.toLowerCase().includes(query) ||
      item.team_name?.toLowerCase().includes(query) ||
      (Array.isArray(item.required_skills) &&
        item.required_skills.some((s: string) => s.toLowerCase().includes(query)));

    return matchesQuery;
  });

  return (
    <Layout>
      <Toaster position="top-right" />

      {/* FULL VIEWPORT CONTAINER */}
      <div className="w-full min-h-screen bg-[#FBF9F5] text-stone-900 font-sans pb-24">
        
        {/* ══════════ TOP HERO STRIP & HAVE INVITE CODE BUTTON ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#D8CFBC] pb-6">
            
            {/* Masthead (Simplified without spotlight pill & opening count) */}
            <div className="space-y-1.5 max-w-3xl">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-stone-900 tracking-tight">
                Open Spot Recruitment Feed
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
                Discover teams building for this event, explore their technical requirements, and apply directly with your skill pitch.
              </p>
            </div>

            {/* "Have Invite Code?" Trigger Button */}
            <button
              type="button"
              onClick={() => {
                setIsCodeModalOpen(true);
                setTypedCode('');
                setFoundTeam(null);
                setCodeLookupError(null);
              }}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer shrink-0"
            >
              <KeyRound className="w-4 h-4 text-[#C4A882]" />
              <span>Have Invite Code?</span>
            </button>
          </div>

          {/* ══════════ SEARCH BAR (FILTER TAGS REMOVED) ══════════ */}
          <div className="pt-6">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by role title, team name, or specific skill (e.g. React, Python)..."
                className="w-full pl-11 pr-10 py-3.5 rounded-2xl border border-[#D8CFBC] bg-white font-medium text-xs sm:text-sm text-stone-800 focus:ring-2 focus:ring-[#1B4332] focus:outline-none shadow-xs"
              />
              <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ══════════ FULL-WIDTH RUNNING RECRUITMENT FEED GRID ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10">
          {loading ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#D8CFBC] space-y-3 shadow-xs">
              <div className="w-10 h-10 border-4 border-[#1B4332] border-t-transparent rounded-full animate-spin mx-auto" />
              <h4 className="text-xs font-black uppercase text-[#1B4332] tracking-wider">
                Loading Recruitment Feed
              </h4>
              <p className="text-xs text-stone-500 font-medium">
                Fetching active vacancy posts and open team spots...
              </p>
            </div>
          ) : filteredFeed.length === 0 ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#D8CFBC] space-y-4 shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] flex items-center justify-center mx-auto text-[#8B5A2B]">
                <Users className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-stone-900">
                  No Open Spots Match Your Search
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto font-medium">
                  Try adjusting your search keywords. You can also paste an invite code directly using the top right button.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredFeed.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  className="bg-white border border-[#D8CFBC] hover:border-[#1B4332] rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    {/* Top Monogram & Status Pill */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#1B4332] text-white text-xs font-black flex items-center justify-center shrink-0 uppercase tracking-wider shadow-2xs">
                          {post.team_name ? post.team_name.slice(0, 2) : 'TM'}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-black text-[#8B5A2B] truncate">
                            {post.team_name}
                          </h4>
                          <span className="text-[10px] text-stone-500 font-bold block truncate">
                            By {post.poster_name}
                          </span>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[9px] font-black uppercase tracking-wider shrink-0">
                        ● OPEN SPOT
                      </span>
                    </div>

                    {/* Role Title */}
                    <div>
                      <h3 className="text-base font-black text-stone-900 tracking-tight leading-snug">
                        {post.role_title}
                      </h3>
                    </div>

                    {/* Description / Eligibility */}
                    {(post.eligibility || post.preference) && (
                      <p className="text-xs text-stone-600 font-medium line-clamp-2 leading-relaxed">
                        {post.eligibility || post.preference}
                      </p>
                    )}

                    {/* Required Skills Badges */}
                    {Array.isArray(post.required_skills) && post.required_skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {post.required_skills.map((skill: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-[#FAF6F0] border border-[#D8CFBC] text-[10px] font-black text-[#1B4332]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer Action */}
                  <div className="pt-3 border-t border-[#D8CFBC]/60 flex items-center justify-between gap-2">
                    {post.invite_code ? (
                      <span className="text-[10px] font-mono font-bold text-stone-500">
                        CODE: {post.invite_code}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-stone-400">
                        Event Team
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (post.team_id) {
                          const roleQuery = post.role_title ? `?role=${encodeURIComponent(post.role_title)}` : '';
                          navigate(`/events/${eventId || 'global'}/teams/${post.team_id}${roleQuery}`);
                        } else {
                          toast.error('Team profile unavailable.');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-2xs transition-all cursor-pointer"
                    >
                      <span>View Team & Apply</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ══════════ PORTAL-RENDERED GLOBAL MODAL (BLURS ENTIRE SCREEN, HEADER & SIDEBAR) ══════════ */}
      {typeof document !== 'undefined' && ReactDOM.createPortal(
        <AnimatePresence>
          {isCodeModalOpen && (
            <div 
              className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-md transition-all"
              onClick={() => setIsCodeModalOpen(false)}
            >
              {/* Modal Card with e.stopPropagation() */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="relative bg-white border border-[#D8CFBC] rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-[#D8CFBC]/60 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs">
                      <KeyRound className="w-5 h-5 text-[#C4A882]" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-stone-900">
                        Search Team by Invite Code
                      </h3>
                      <p className="text-xs text-stone-500 font-medium">
                        Paste or type the 6-character team invite code
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsCodeModalOpen(false)}
                    className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-500 transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Code Input */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-stone-700 uppercase tracking-wider">
                    Enter Invite Code
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={typedCode}
                      onChange={(e) => setTypedCode(e.target.value.toUpperCase())}
                      placeholder="E.G. M1Z0U4"
                      className="w-full px-4 py-3.5 text-center text-lg font-mono font-black tracking-widest rounded-2xl border-2 border-[#1B4332] bg-[#FAF6F0] text-[#1B4332] focus:bg-white focus:outline-none uppercase shadow-2xs"
                      maxLength={10}
                      autoFocus
                    />
                  </div>
                  <span className="text-[11px] text-stone-500 font-medium block">
                    Codes are provided by Team Leaders upon creating their squad.
                  </span>
                </div>

                {/* Dynamic Search Results Box */}
                <div className="min-h-[120px]">
                  {searchingCode ? (
                    <div className="p-6 text-center bg-[#FAF6F0] rounded-2xl border border-[#D8CFBC] space-y-2">
                      <div className="w-6 h-6 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin mx-auto" />
                      <span className="text-xs font-bold text-stone-600 block">
                        Verifying invite code...
                      </span>
                    </div>
                  ) : codeLookupError ? (
                    <div className="p-4 text-center bg-amber-50 border border-amber-200 rounded-2xl text-xs font-bold text-amber-900">
                      {codeLookupError}
                    </div>
                  ) : foundTeam ? (
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF6F0] border-2 border-[#1B4332] space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <span className="px-2 py-0.5 rounded bg-[#E2ECE9] border border-[#1B4332]/20 font-mono font-black text-[10px] text-[#1B4332]">
                            CODE MATCHED
                          </span>
                          <h4 className="text-base font-black text-stone-900">
                            {foundTeam.name}
                          </h4>
                          <span className="text-xs font-bold text-stone-500 block">
                            Led by <span className="text-[#8B5A2B] font-black">{foundTeam.leader?.name}</span> • {foundTeam.member_count} Members
                          </span>
                        </div>

                        <div className="w-10 h-10 rounded-xl bg-[#1B4332] text-white font-black text-sm flex items-center justify-center shrink-0 uppercase">
                          {foundTeam.name ? foundTeam.name.slice(0, 2) : 'TM'}
                        </div>
                      </div>

                      {foundTeam.challenge && (
                        <div className="p-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs space-y-0.5">
                          <span className="text-[9px] font-black uppercase text-[#8B5A2B] block">
                            PROBLEM STATEMENT
                          </span>
                          <p className="font-bold text-stone-800 line-clamp-1">
                            {foundTeam.challenge.title || foundTeam.challenge.name}
                          </p>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsCodeModalOpen(false);
                            navigate(`/events/${eventId || 'global'}/teams/${foundTeam.id}`);
                          }}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-white hover:bg-stone-50 text-[#1B4332] border-2 border-[#1B4332] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <span>View Profile & Apply</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          disabled={isJoiningDirectly}
                          onClick={() => handleDirectJoin(foundTeam.invite_code)}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{isJoiningDirectly ? 'Joining...' : 'Join Immediately'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 text-center bg-[#FAF6F0] rounded-2xl border border-dashed border-[#D8CFBC] text-xs text-stone-500 font-medium">
                      Enter the full 6-character code above to reveal team identity.
                    </div>
                  )}
                </div>

              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

    </Layout>
  );
};

export default JoinTeamPage;
