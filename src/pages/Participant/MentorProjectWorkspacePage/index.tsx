import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout';
import { EventService } from '@/services/event.service';
import { CandidateProfileModal } from '@/components/CandidateProfileModal';
import { useAuth } from '@/hooks/useAuth';
import { toast, Toaster } from 'react-hot-toast';
import {
  ArrowLeft, Users, FileText, MessageSquare, SendHorizontal,
  ChevronRight, Loader2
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

  // Discussions State
  const [messages, setMessages] = useState<any[]>([]);
  const [newMsgText, setNewMsgText] = useState<string>('');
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

  // Load discussions
  useEffect(() => {
    if (!projectId) return;
    try {
      const stored = localStorage.getItem(`sthiti_discussions_${projectId}`);
      if (stored) {
        setMessages(JSON.parse(stored));
      } else {
        const initial = [
          {
            id: 'init_1',
            sender_id: 'system',
            sender_name: 'Team Hub',
            sender_role: 'system',
            text: 'Welcome to your dedicated Team Discussions channel. Coordinate architecture, sprint tasks, and mentor feedback here.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ];
        setMessages(initial);
        localStorage.setItem(`sthiti_discussions_${projectId}`, JSON.stringify(initial));
      }
    } catch {}
  }, [projectId]);

  // Real-time discussions listener
  useEffect(() => {
    if (!projectId) return;
    const unsub = subscribeRealtimeEvent((event) => {
      if (event.type === 'team:message' && event.payload?.teamId === projectId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === event.payload.message.id)) return prev;
          return [...prev, event.payload.message];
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

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = newMsgText.trim();
    if (!clean || !projectId) return;

    const newMsg = {
      id: 'msg_' + Date.now(),
      sender_id: user?.id || 'mentor',
      sender_name: user?.display_name || user?.name || 'Faculty Mentor',
      sender_role: 'mentor',
      text: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    setNewMsgText('');
    localStorage.setItem(`sthiti_discussions_${projectId}`, JSON.stringify(updated));

    emitRealtimeEvent({
      type: 'team:message',
      payload: { teamId: projectId, message: newMsg },
    });
  };

  const switchTab = (tab: 'profile' | 'discussions') => {
    setSearchParams({ tab });
  };

  // Resolved problem statement title
  const resolvedPsTitle =
    profileData?.challenge?.title ||
    projectData?.Challenge?.title ||
    projectData?.challenge?.title ||
    profileData?.project_title ||
    projectData?.project_title ||
    projectData?.ps_title ||
    'Selected Problem Statement';

  const track =
    profileData?.challenge?.track ||
    projectData?.Challenge?.track ||
    projectData?.challenge?.track ||
    'General Track';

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

  const formedDate = projectData?.created_at
    ? new Date(projectData.created_at).toLocaleDateString()
    : 'Active Sprint';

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

      <div className="w-full min-h-screen bg-[#FAF8F5] text-stone-900 font-sans pb-20">
        
        {/* ══════════ TOP WORKSPACE MASTHEAD ══════════ */}
        <div className="w-full bg-white border-b border-[#E8DFD1] sticky top-0 z-30 shadow-2xs px-4 sm:px-6 lg:px-8 py-4">
          <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* BACK BUTTON + PROJECT INFO */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(eventId ? `/events/${eventId}` : '/participant-dashboard')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-700 transition-all cursor-pointer shadow-2xs shrink-0"
                title="Back to All Projects"
              >
                <ArrowLeft className="w-4 h-4 text-[#1B4332]" />
                <span className="hidden sm:inline">Back to Projects</span>
              </button>

              <div className="border-l border-stone-200 pl-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
                    {projectData?.name || 'Project Workspace'}
                  </h1>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isCharterActive
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : isAssignedLeader
                        ? 'bg-blue-100 text-blue-900 border border-blue-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {isCharterActive
                      ? 'Active Charter'
                      : isAssignedLeader
                      ? 'Assigned to Lead'
                      : 'Draft Specification'}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-medium text-stone-500 mt-0.5 flex-wrap">
                  <span className="font-mono font-bold text-stone-700">
                    Invite Code: {projectData?.invite_code || 'N/A'}
                  </span>
                  <span>•</span>
                  <span>Formed: {formedDate}</span>
                  <span>•</span>
                  <span className="text-[#1B4332] font-bold truncate max-w-sm">
                    {resolvedPsTitle} ({track})
                  </span>
                </div>
              </div>
            </div>

            {/* TWO TABS: PROJECT PROFILE | TEAM DISCUSSIONS */}
            <div className="flex items-center gap-2 bg-[#FAF6F0] p-1.5 rounded-2xl border border-[#E8DFD1] shrink-0">
              <button
                type="button"
                onClick={() => switchTab('profile')}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                  currentTab === 'profile'
                    ? 'bg-white text-[#1B4332] shadow-xs border border-[#D8CFBC]'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Project Profile</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('discussions')}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                  currentTab === 'discussions'
                    ? 'bg-white text-[#1B4332] shadow-xs border border-[#D8CFBC]'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Team Discussions</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </button>
            </div>
          </div>
        </div>

        {/* ══════════ TAB CONTENT ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-6">
          {loading ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#1B4332] mx-auto" />
              <p className="text-xs font-bold text-stone-500">Loading project workspace...</p>
            </div>
          ) : currentTab === 'profile' ? (
            /* ══════════════ TAB 1: PROJECT PROFILE ══════════════ */
            <div className="max-w-6xl mx-auto space-y-6">

              {/* SECTION A: ACTIVITY CARD (CLICK TO OPEN SPECIFICATION FORM) */}
              <div
                onClick={() =>
                  navigate(`/events/${eventId}/projects/${projectId}/specification`)
                }
                className="p-6 sm:p-7 rounded-3xl bg-white border-2 border-[#1B4332]/20 hover:border-[#1B4332] hover:shadow-md transition-all cursor-pointer space-y-4 group relative overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <FileText className="w-6 h-6" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#FAF6F0] text-stone-700 border border-[#E8DFD1] text-[10px] font-black uppercase tracking-wider">
                          Primary Activity
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                            isCharterActive
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : isAssignedLeader
                              ? 'bg-blue-100 text-blue-900 border border-blue-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}
                        >
                          {isCharterActive
                            ? 'Active & Published'
                            : isAssignedLeader
                            ? 'Assigned to Team Leader'
                            : 'Draft in Progress'}
                        </span>
                      </div>

                      <h2 className="text-xl font-black text-stone-900 group-hover:text-[#1B4332] transition-colors">
                        Project Profile & Architecture Specification
                      </h2>
                      <p className="text-xs text-stone-600 font-medium max-w-2xl leading-relaxed">
                        Define the project working title, system architecture, required technology stack, and member roles. You can fill this form directly, auto-save drafts, or assign it to the team leader.
                      </p>
                    </div>
                  </div>

                  {/* ACTION BUTTON */}
                  <div className="shrink-0 pt-1">
                    <span className="px-4 py-2.5 rounded-xl bg-[#1B4332] group-hover:bg-[#123124] text-white text-xs font-black transition-all shadow-xs flex items-center gap-1.5">
                      <span>Open Specification Form</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>

                {/* ACTIVITY SUMMARY STATS */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-stone-100 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1]">
                    <span className="text-[10px] font-bold text-stone-400 uppercase block">
                      Target Problem Statement
                    </span>
                    <p className="font-black text-stone-900 truncate mt-0.5">
                      {resolvedPsTitle}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1]">
                    <span className="text-[10px] font-bold text-stone-400 uppercase block">
                      Technologies Defined
                    </span>
                    <p className="font-black text-stone-900 mt-0.5">
                      {Array.isArray(profileData?.technical_stack) ? profileData.technical_stack.length : 0} Tech Tags
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1]">
                    <span className="text-[10px] font-bold text-stone-400 uppercase block">
                      Required Roles
                    </span>
                    <p className="font-black text-stone-900 mt-0.5">
                      {Array.isArray(profileData?.required_roles) ? profileData.required_roles.length : 0} Roles Specified
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION B: TEAM MEMBERS LIST */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div>
                    <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#1B4332]" />
                      <span>Team Members</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF6F0] border border-[#E8DFD1] text-[10px] font-bold text-stone-600">
                        {studentMembers.length} {studentMembers.length === 1 ? 'Student' : 'Students'}
                      </span>
                    </h3>
                    <p className="text-xs text-stone-500 font-medium mt-0.5">
                      Verified team members currently working in this engineering workspace.
                    </p>
                  </div>
                </div>

                {studentMembers.length === 0 ? (
                  <div className="p-8 text-center bg-[#FAF8F5] rounded-2xl border border-[#E8DFD1]">
                    <Users className="w-6 h-6 text-stone-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-stone-700">No student members listed yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {studentMembers.map((tm: any, idx: number) => {
                      const u = tm.User || tm.user || {};
                      const isLeader = tm.is_leader || tm.role === 'leader';
                      const name = u.display_name || u.name || u.username || 'Student Member';
                      const email = u.email || 'Email not available';
                      const skills = Array.isArray(u.skills) ? u.skills : [];

                      return (
                        <div
                          key={tm.id || idx}
                          className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] hover:border-[#1B4332]/40 transition-all flex flex-col justify-between space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-full bg-[#1B4332] text-white text-xs font-black flex items-center justify-center shrink-0">
                                {name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="text-xs font-black text-stone-900 truncate">
                                    {name}
                                  </h4>
                                  {isLeader && (
                                    <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-200 text-[9px] font-black uppercase">
                                      Team Leader
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-stone-500 truncate mt-0.5">
                                  {email}
                                </p>
                              </div>
                            </div>

                            {/* VIEW PROFILE BUTTON */}
                            <button
                              type="button"
                              onClick={() => setSelectedMember(u)}
                              className="px-2.5 py-1 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#D8CFBC] text-[11px] font-bold text-stone-700 transition-all cursor-pointer shadow-2xs shrink-0"
                            >
                              View Profile
                            </button>
                          </div>

                          {skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1 border-t border-stone-200/50">
                              {skills.slice(0, 4).map((s: string) => (
                                <span
                                  key={s}
                                  className="px-2 py-0.5 rounded-md bg-white border border-[#E8DFD1] text-[10px] font-semibold text-stone-600"
                                >
                                  {s}
                                </span>
                              ))}
                              {skills.length > 4 && (
                                <span className="text-[10px] text-stone-400 font-bold self-center">
                                  +{skills.length - 4}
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

            </div>
          ) : (
            /* ══════════════ TAB 2: TEAM DISCUSSIONS ══════════════ */
            <div className="max-w-4xl mx-auto">
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs flex flex-col h-[70vh]">
                
                {/* CHAT HEADER */}
                <div className="flex items-center justify-between border-b border-stone-100 pb-3 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-stone-900">
                        {projectData?.name} — Team Discussions
                      </h3>
                      <span className="text-[10px] font-medium text-stone-500">
                        Private text-only discussion channel for this project.
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Real-time</span>
                  </span>
                </div>

                {/* MESSAGES FEED */}
                <div className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-1">
                  {messages.map((msg) => {
                    const isMe = msg.sender_id === user?.id || msg.sender_role === 'mentor';
                    const isSystem = msg.sender_role === 'system';

                    if (isSystem) {
                      return (
                        <div key={msg.id} className="text-center my-2">
                          <span className="px-3 py-1 rounded-full bg-[#FAF8F5] text-stone-500 text-[10px] font-semibold border border-[#E8DFD1] inline-block">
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
                          <span className="text-[10px] font-bold text-stone-700">
                            {msg.sender_name}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[8px] font-black uppercase ${
                              msg.sender_role === 'mentor'
                                ? 'bg-emerald-100 text-[#1B4332]'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {msg.sender_role === 'mentor' ? 'Faculty Mentor' : 'Team Member'}
                          </span>
                          <span className="text-[9px] text-stone-400 font-mono">
                            {msg.timestamp}
                          </span>
                        </div>

                        <div
                          className={`max-w-md px-4 py-2.5 rounded-2xl text-xs font-medium leading-relaxed ${
                            isMe
                              ? 'bg-[#1B4332] text-white rounded-tr-none'
                              : 'bg-[#FAF8F5] text-stone-900 border border-[#E8DFD1] rounded-tl-none'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={chatBottomRef} />
                </div>

                {/* CHAT INPUT FORM */}
                <form
                  onSubmit={handleSendMessage}
                  className="pt-3 border-t border-stone-100 shrink-0 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newMsgText}
                      onChange={(e) => setNewMsgText(e.target.value)}
                      placeholder="Type a message to the team..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#D8CFBC] text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332] focus:bg-white"
                    />
                    <button
                      type="submit"
                      disabled={!newMsgText.trim()}
                      className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] disabled:opacity-40 text-white text-xs font-black cursor-pointer shadow-xs flex items-center gap-1.5 transition-all"
                    >
                      <SendHorizontal className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-stone-400 font-medium pl-1">
                    ℹ️ Text-only communication channel for this project.
                  </p>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MentorProjectWorkspacePage;
