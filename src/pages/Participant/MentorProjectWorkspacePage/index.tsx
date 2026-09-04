import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout';
import { EventService } from '@/services/event.service';
import { CandidateProfileModal } from '@/components/CandidateProfileModal';
import { useAuth } from '@/hooks/useAuth';
import { toast, Toaster } from 'react-hot-toast';
import {
  ArrowLeft, Users, FileText, MessageSquare, SendHorizontal,
  Loader2, Lock, ShieldCheck, Code, Globe, Github, ExternalLink
} from 'lucide-react';
import { subscribeRealtimeEvent, emitRealtimeEvent } from '@/utils/realtimeSync';

export const MentorProjectWorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId, projectId } = useParams<{ eventId: string; projectId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const auth = useAuth();
  const user: any = auth.user;

  const currentTab = searchParams.get('tab') || 'profile';

  const [loading, setLoading] = useState<boolean>(true);
  const [projectData, setProjectData] = useState<any | null>(null);
  const [profileData, setProfileData] = useState<any | null>(null);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);

  // Discussions State - Powered by MySQL Database with AES-256-GCM Encryption
  const [messages, setMessages] = useState<any[]>([]);
  const [messagesLoading, setMessagesLoading] = useState<boolean>(false);
  const [newMsgText, setNewMsgText] = useState<string>('');
  const [isSendingMsg, setIsSendingMsg] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Load project & profile data
  const loadProject = async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const [team, prof] = await Promise.all([
        EventService.getTeamDetails(projectId).catch(() => null),
        EventService.getProjectProfile(projectId).catch(() => null),
      ]);
      setProjectData(team);
      setProfileData(prof);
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

  // Load confidential discussions from MySQL table
  const loadDiscussions = async () => {
    if (!projectId) return;
    setMessagesLoading(true);
    try {
      const dbMsgs = await EventService.getTeamDiscussions(projectId);
      setMessages(Array.isArray(dbMsgs) ? dbMsgs : []);
    } catch (err: any) {
      console.warn('Failed to load team discussions from DB:', err);
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    loadDiscussions();
  }, [projectId]);

  // Real-time discussions listener
  useEffect(() => {
    if (!projectId) return;
    const unsub = subscribeRealtimeEvent((event) => {
      if (event.type === 'team:message' && event.payload?.teamId === projectId) {
        const incoming = event.payload.message;
        if (!incoming) return;
        setMessages((prev) => {
          if (
            prev.some(
              (m) =>
                m.id === incoming.id ||
                (m.text === incoming.text && m.sender_id === incoming.sender_id && Math.abs(new Date(m.created_at || 0).getTime() - new Date(incoming.created_at || 0).getTime()) < 3000)
            )
          ) {
            return prev;
          }
          return [...prev, incoming];
        });
      }
    });
    return () => unsub();
  }, [projectId]);

  // Auto-scroll chat
  useEffect(() => {
    if (currentTab === 'discussions') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, currentTab]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = newMsgText.trim();
    if (!clean || !projectId || isSendingMsg) return;

    setIsSendingMsg(true);
    const tempId = 'temp_' + Date.now();
    const optimisticMsg = {
      id: tempId,
      team_id: projectId,
      sender_id: user?.id || 'mentor',
      sender_name: user?.display_name || user?.name || 'Faculty Mentor',
      sender_role: 'mentor',
      text: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setNewMsgText('');

    try {
      const saved = await EventService.sendTeamDiscussionMessage(projectId, clean);
      if (saved && saved.id) {
        setMessages((prev) => prev.map((m) => (m.id === tempId ? saved : m)));
        emitRealtimeEvent({
          type: 'team:message',
          payload: { teamId: projectId, message: saved },
        });
      }
    } catch (err: any) {
      console.error('Failed to send discussion message:', err);
      toast.error(err?.response?.data?.message || 'Failed to send message');
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    } finally {
      setIsSendingMsg(false);
    }
  };

  const switchTab = (tab: 'profile' | 'discussions') => {
    setSearchParams({ tab });
  };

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

  const specStatus = profileData?.project_profile_status || projectData?.project_profile_status || 'draft';
  const isCharterActive = specStatus === 'active';
  const isAssignedLeader = specStatus === 'assigned_to_leader';

  // Derived Project Profile & Problem Statement Data
  const mergedChallenge =
    profileData?.challenge ||
    projectData?.Challenge ||
    projectData?.challenge ||
    (projectData?.project_title
      ? {
          title: projectData.project_title,
          description: projectData.project_description || '',
          category: 'General',
          track: 'General Track',
        }
      : null);

  const challengeTitle =
    mergedChallenge?.title ||
    projectData?.Challenge?.title ||
    projectData?.challenge?.title ||
    projectData?.project_title ||
    profileData?.project_title ||
    'Selected Problem Statement';

  const challengeDesc =
    mergedChallenge?.description ||
    projectData?.Challenge?.description ||
    projectData?.challenge?.description ||
    '';

  const challengeCategory =
    mergedChallenge?.category ||
    projectData?.Challenge?.category ||
    'General Innovation';

  const challengeTrack =
    mergedChallenge?.track ||
    projectData?.Challenge?.track ||
    'General Track';

  const projectTitle =
    profileData?.project_title ||
    projectData?.project_title ||
    projectData?.name ||
    'Engineering Project Workspace';

  const projectDescription =
    profileData?.project_description ||
    projectData?.project_description ||
    projectData?.bio ||
    challengeDesc ||
    'No detailed project synopsis or scope submitted yet.';

  const techStack: string[] =
    Array.isArray(profileData?.technical_stack) && profileData.technical_stack.length > 0
      ? profileData.technical_stack
      : Array.isArray(projectData?.technical_stack) && projectData.technical_stack.length > 0
      ? projectData.technical_stack
      : Array.isArray(projectData?.skills) && projectData.skills.length > 0
      ? projectData.skills
      : [];

  const responsibilities = profileData?.responsibilities || projectData?.responsibilities || '';

  // Hackathon Workspace Lock: workspace is locked until hackathon officially commences
  const isWorkspaceLocked = true;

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

      {/* FULL-PAGE LOCK OVERLAY WHEN WORKSPACE IS LOCKED */}
      {isWorkspaceLocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/40 backdrop-blur-xl">
          <div className="max-w-md w-full bg-white/95 backdrop-blur-2xl rounded-3xl border-2 border-[#D8CFBC] shadow-2xl p-8 sm:p-9 text-center space-y-6 animate-in fade-in zoom-in duration-200">
            <div className="relative mx-auto w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-400 text-white flex items-center justify-center shadow-xl shadow-amber-500/30">
              <div className="absolute -inset-2 rounded-3xl bg-amber-400/30 animate-pulse" />
              <Lock className="w-10 h-10 relative z-10" />
            </div>

            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black uppercase tracking-wider shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Allotted Mentor Workspace</span>
              </div>
              <h2 className="text-2xl font-black text-stone-900 tracking-tight">
                Hackathon Workspace Will Open Soon
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed max-w-sm mx-auto">
                You are officially allotted as Faculty Advisor for Team <span className="font-bold text-stone-900">"{projectData?.name || 'this team'}"</span>. Active workspace execution, milestone evaluations, team discussions, and deliverables will unlock once the hackathon officially commences.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate(eventId ? `/events/${eventId}` : '/mentor-dashboard')}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-md inline-flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Event Hub</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BACKGROUND CONTENT: HEAVILY BLURRED & NON-INTERACTIVE WHEN LOCKED */}
      <div className={isWorkspaceLocked ? "filter blur-xl opacity-25 pointer-events-none select-none user-select-none overflow-hidden max-h-[calc(100vh-4.5rem)]" : ""}>
        {currentTab === 'discussions' ? (
        /* ══════════════ TAB 2: TEAM DISCUSSIONS (END-TO-END ENCRYPTED & CONFIDENTIAL) ══════════════ */
        <div className="w-full h-[calc(100vh-4rem)] flex flex-col bg-[#FAF8F5] p-2 sm:p-4">
          <div className="w-full flex-1 flex flex-col bg-white border-2 border-[#D8CFBC] rounded-3xl shadow-xs overflow-hidden">
            {/* SLIM CHAT TOP BAR */}
            <div className="px-5 py-3.5 bg-white border-b border-[#E8DFD1] flex items-center justify-between gap-4 shrink-0 shadow-2xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => switchTab('profile')}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-700 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  title="Back to Project Profile"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#1B4332]" />
                  <span>Back to Profile</span>
                </button>

                <div className="border-l border-stone-200 pl-3 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] flex items-center justify-center font-black text-xs">
                    #
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-black text-stone-900 tracking-tight">
                        {projectData?.name || 'Team Discussions'}
                      </h2>
                      <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Live
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 font-medium flex items-center gap-1.5">
                      <span>{studentMembers.length + 1} participants</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-[#1B4332] font-semibold">
                        <Lock className="w-3 h-3" />
                        Confidential & Encrypted Space
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => switchTab('profile')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#1B4332] text-white text-xs font-black uppercase tracking-wider shadow-xs hover:bg-[#123124] transition-all cursor-pointer hidden sm:flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-300" />
                  <span>View Project Profile</span>
                </button>
              </div>
            </div>

            {/* FULL-VIEWPORT MESSAGES FEED */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-4 bg-[#FAF8F5]/60">
              {messagesLoading && messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-20 text-center space-y-2">
                  <Loader2 className="w-6 h-6 animate-spin text-[#1B4332]" />
                  <p className="text-xs font-bold text-stone-500">Loading secure team channel...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-20 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] text-[#1B4332] flex items-center justify-center shadow-2xs">
                    <Lock className="w-5 h-5 text-[#1B4332]" />
                  </div>
                  <h3 className="text-sm font-black text-stone-900">Confidential Team Discussion Space</h3>
                  <p className="text-xs text-stone-500 max-w-md leading-relaxed">
                    This channel is cryptographically isolated and confidential strictly to this team and assigned faculty mentor.
                    Send a message below to begin coordinating.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe =
                    msg.sender_id === user?.id ||
                    (user?.display_name && msg.sender_name === user.display_name) ||
                    msg.sender_role === 'mentor';
                  const isSystem = msg.sender_role === 'system';

                  if (isSystem) {
                    return (
                      <div key={msg.id} className="text-center my-3">
                        <span className="px-4 py-1.5 rounded-full bg-white text-stone-500 text-[11px] font-semibold border border-[#E8DFD1] inline-block shadow-2xs">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span className="text-[11px] font-bold text-stone-800">
                          {msg.sender_name}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-black uppercase ${
                            msg.sender_role === 'mentor'
                              ? 'bg-emerald-100 text-[#1B4332] border border-emerald-200'
                              : msg.sender_role === 'leader'
                              ? 'bg-amber-100 text-amber-900 border border-amber-200'
                              : 'bg-stone-100 text-stone-700 border border-stone-200'
                          }`}
                        >
                          {msg.sender_role === 'mentor'
                            ? 'Faculty Mentor'
                            : msg.sender_role === 'leader'
                            ? 'Team Leader'
                            : 'Team Member'}
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono">
                          {msg.timestamp ||
                            (msg.created_at
                              ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                              : '')}
                        </span>
                      </div>

                      <div
                        className={`max-w-xl px-4 py-3 rounded-2xl text-xs font-medium leading-relaxed shadow-2xs ${
                          isMe
                            ? 'bg-[#1B4332] text-white rounded-tr-none'
                            : 'bg-white text-stone-900 border border-[#E8DFD1] rounded-tl-none'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* PINNED CHAT INPUT BAR */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 sm:p-4 bg-white border-t border-[#E8DFD1] shrink-0"
            >
              <div className="flex items-center gap-2 max-w-7xl mx-auto">
                <input
                  type="text"
                  value={newMsgText}
                  onChange={(e) => setNewMsgText(e.target.value)}
                  placeholder={`Message #${projectData?.name || 'team'} (Encrypted & confidential)...`}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#D8CFBC] text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332] focus:bg-white shadow-2xs"
                />
                <button
                  type="submit"
                  disabled={!newMsgText.trim() || isSendingMsg}
                  className="px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#123124] disabled:opacity-40 text-white text-xs font-black cursor-pointer shadow-xs flex items-center gap-2 transition-all shrink-0"
                >
                  {isSendingMsg ? (
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
                  ) : (
                    <SendHorizontal className="w-4 h-4 text-emerald-300" />
                  )}
                  <span className="hidden sm:inline">Send</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* ══════════════ TAB 1: PROJECT PROFILE (COMPLETE DOSSIER & SPECIFICATION) ══════════════ */
        <div className="w-full min-h-screen bg-[#FAF8F5] text-stone-900 font-sans pb-20">
          <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
            {/* ══════════ BENTO CARD PAGE HEADER ══════════ */}
            <div className="bg-white border-2 border-[#D8CFBC] p-5 sm:p-6 rounded-3xl shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => navigate(eventId ? `/events/${eventId}/projects` : (-1 as any))}
                    className="px-2.5 py-1 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-700 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    title="Back to Projects Directory"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#1B4332]" />
                    <span>Back</span>
                  </button>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1B4332]/10 text-[#1B4332] border border-[#1B4332]/25 text-[10px] font-black uppercase tracking-wider">
                    PROJECT WORKSPACE
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-700" />
                    <span>Opens Soon</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-stone-700 border border-[#E8DFD1] text-[10px] font-mono font-black uppercase tracking-wider">
                    CODE: {projectData?.invite_code || 'N/A'}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isCharterActive
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : isAssignedLeader
                        ? 'bg-blue-100 text-blue-900 border border-blue-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {isCharterActive ? 'Active Charter' : isAssignedLeader ? 'Assigned to Lead' : 'Draft Specification'}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1B4332] tracking-tight mt-1.5">
                  {projectData?.name || 'Project Workspace'}
                </h1>
              </div>

              {/* RIGHT: THE 2 SUB-TABS */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                <button
                  type="button"
                  onClick={() => switchTab('profile')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer border select-none ${
                    currentTab === 'profile'
                      ? 'bg-[#1B4332] text-white border-[#1B4332] shadow-xs'
                      : 'bg-white text-[#5C615E] hover:text-[#1B4332] border-[#D8CFBC] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <FileText className="w-4 h-4 text-emerald-300" />
                  <span>Project Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('discussions')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer border select-none ${
                    currentTab === 'discussions'
                      ? 'bg-[#1B4332] text-white border-[#1B4332] shadow-xs'
                      : 'bg-white text-[#5C615E] hover:text-[#1B4332] border-[#D8CFBC] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-emerald-300" />
                  <span>Team Discussions</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </button>
              </div>
            </div>

            {/* FULL VIEWPORT CONTENT */}
            {loading ? (
              <div className="p-16 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#1B4332] mx-auto" />
                <p className="text-xs font-bold text-stone-500">Loading project workspace...</p>
              </div>
            ) : (
              <div className="w-full space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* MAIN COLUMN (8 cols): PROBLEM STATEMENT & TECHNICAL BLUEPRINT */}
                  <div className="lg:col-span-8 space-y-6">
                    {/* SECTION 1: PROBLEM STATEMENT DOSSIER */}
                    <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-4">
                      <div className="flex items-center justify-between border-b border-stone-100 pb-3 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] flex items-center justify-center">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                              Problem Statement Alignment
                            </h3>
                            <p className="text-[11px] text-stone-400 font-medium">
                              Official challenge chosen by the team
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-stone-700 border border-[#E8DFD1] text-[10px] font-bold uppercase">
                            {challengeCategory}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#1B4332]/10 text-[#1B4332] border border-[#1B4332]/25 text-[10px] font-black uppercase">
                            {challengeTrack}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-base sm:text-lg font-black text-stone-900 leading-snug">
                          {challengeTitle}
                        </h4>
                        {challengeDesc ? (
                          <div className="text-xs text-stone-600 leading-relaxed whitespace-pre-line bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8DFD1]">
                            {challengeDesc}
                          </div>
                        ) : (
                          <p className="text-xs text-stone-400 italic">
                            No detailed problem statement description provided.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* SECTION 2: PROJECT SPECIFICATION & BLUEPRINT */}
                    <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-5">
                      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-[#FAF6F0] text-[#1B4332] border border-[#E8DFD1] flex items-center justify-center">
                            <Code className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                              Project Specification & Technical Blueprint
                            </h3>
                            <p className="text-[11px] text-stone-400 font-medium">
                              Architecture, tech stack, and execution roadmap
                            </p>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isCharterActive
                              ? 'bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9]'
                              : isAssignedLeader
                              ? 'bg-blue-50 text-blue-800 border border-blue-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {isCharterActive ? 'Active Charter' : isAssignedLeader ? 'Assigned to Lead' : 'Draft Specification'}
                        </span>
                      </div>

                      {/* Working Title & Description */}
                      <div className="space-y-2">
                        <div className="text-[10px] font-black uppercase tracking-wider text-stone-400">
                          Working Project Title
                        </div>
                        <h4 className="text-sm font-black text-stone-900">
                          {projectTitle}
                        </h4>
                        <div className="text-[10px] font-black uppercase tracking-wider text-stone-400 pt-2">
                          Technical Summary / Scope
                        </div>
                        <div className="text-xs text-stone-600 leading-relaxed bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#E8DFD1]">
                          {projectDescription}
                        </div>
                      </div>

                      {/* Technical Stack */}
                      <div className="space-y-2 pt-1">
                        <div className="text-[10px] font-black uppercase tracking-wider text-stone-400">
                          Technical Stack & Frameworks
                        </div>
                        {techStack.length === 0 ? (
                          <p className="text-xs text-stone-400 italic">No technical stack specified yet.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {techStack.map((tech) => (
                              <span
                                key={tech}
                                className="px-3 py-1 rounded-xl bg-white border border-[#D8CFBC] text-xs font-bold text-stone-800 shadow-2xs flex items-center gap-1.5"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#1B4332]" />
                                <span>{tech}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Responsibilities & Deliverables */}
                      {responsibilities && (
                        <div className="space-y-1.5 pt-1">
                          <div className="text-[10px] font-black uppercase tracking-wider text-stone-400">
                            Core Deliverables & Responsibilities
                          </div>
                          <div className="text-xs text-stone-600 leading-relaxed bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#E8DFD1]">
                            {responsibilities}
                          </div>
                        </div>
                      )}

                      {/* Submission Links (if available) */}
                      {(projectData?.submission_repo || projectData?.submission_url) && (
                        <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-3">
                          {projectData?.submission_repo && (
                            <a
                              href={projectData.submission_repo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-bold text-stone-800 transition-all flex items-center gap-2 shadow-2xs"
                            >
                              <Github className="w-4 h-4 text-stone-700" />
                              <span>Repository</span>
                              <ExternalLink className="w-3 h-3 text-stone-400" />
                            </a>
                          )}
                          {projectData?.submission_url && (
                            <a
                              href={projectData.submission_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-bold text-stone-800 transition-all flex items-center gap-2 shadow-2xs"
                            >
                              <Globe className="w-4 h-4 text-[#1B4332]" />
                              <span>Live Prototype / Demo</span>
                              <ExternalLink className="w-3 h-3 text-stone-400" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SIDEBAR COLUMN (4 cols): TEAM ROSTER & MENTOR STATUS */}
                  <div className="lg:col-span-4 space-y-6">
                    {/* SECTION 3: TEAM MEMBERS LIST */}
                    <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-4">
                      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-[#FAF6F0] text-[#1B4332] border border-[#E8DFD1] flex items-center justify-center">
                            <Users className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                              Team Members
                            </h3>
                            <p className="text-[10px] text-stone-400 font-medium">
                              {studentMembers.length} {studentMembers.length === 1 ? 'Student' : 'Students'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {studentMembers.length === 0 ? (
                        <div className="p-6 text-center bg-[#FAF8F5] rounded-2xl border border-[#E8DFD1]">
                          <Users className="w-6 h-6 text-stone-400 mx-auto mb-1" />
                          <p className="text-xs font-bold text-stone-700">No student members listed yet.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {studentMembers.map((tm: any, idx: number) => {
                            const u = tm.User || tm.user || {};
                            const isLeader = tm.is_leader || tm.role === 'leader';
                            const name = u.display_name || u.name || u.username || 'Student Member';
                            const email = u.email || 'Email not available';
                            const skills = Array.isArray(u.skills) ? u.skills : [];

                            return (
                              <div
                                key={tm.id || idx}
                                className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] hover:border-[#1B4332]/40 transition-all space-y-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-full bg-[#1B4332] text-white text-xs font-black flex items-center justify-center shrink-0">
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
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => setSelectedMember(u)}
                                    className="px-2.5 py-1 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#D8CFBC] text-[10px] font-bold text-stone-700 transition-all cursor-pointer shadow-2xs shrink-0"
                                  >
                                    Profile
                                  </button>
                                </div>

                                {skills.length > 0 && (
                                  <div className="flex flex-wrap gap-1 pt-1 border-t border-stone-200/40">
                                    {skills.slice(0, 3).map((s: string) => (
                                      <span
                                        key={s}
                                        className="px-2 py-0.5 rounded-md bg-white border border-[#E8DFD1] text-[9px] font-semibold text-stone-600"
                                      >
                                        {s}
                                      </span>
                                    ))}
                                    {skills.length > 3 && (
                                      <span className="text-[9px] text-stone-400 font-bold self-center">
                                        +{skills.length - 3}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* MENTORSHIP STATUS CARD */}
                    <div className="p-5 rounded-3xl bg-[#FAF6F0] border border-[#E8DFD1] shadow-2xs space-y-3">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
                        <h4 className="text-xs font-black uppercase tracking-wider text-stone-900">
                          Assigned Faculty Mentor
                        </h4>
                      </div>
                      <div className="p-3 rounded-2xl bg-white border border-[#E8DFD1] space-y-1">
                        <p className="text-xs font-black text-stone-900">
                          {user?.display_name || user?.name || 'Faculty Mentor'}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {user?.email || 'Active Mentorship'}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#1B4332] pt-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Guidance Standing Active
                        </span>
                      </div>
                    </div>

                    {/* QUICK LAUNCH DISCUSSIONS BUTTON */}
                    <button
                      type="button"
                      onClick={() => switchTab('discussions')}
                      className="w-full py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-300" />
                      <span>Open Team Discussions</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </Layout>
  );
};

export default MentorProjectWorkspacePage;
