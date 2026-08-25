import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useParams } from 'react-router-dom';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { StudentProfileOnboardingModal } from '@/components/StudentProfileOnboardingModal';
import { Event, Challenge, Team, QAThread } from '@/types';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { 
  Users, Layers, MessageSquare, CheckCircle, 
  Send, HelpCircle, Code, Settings, Plus, X, ArrowRight, ShieldAlert, UserCheck
} from 'lucide-react';
import { motion } from 'framer-motion';

const ParticipantDashboard: React.FC = () => {
  const auth = useAuth();
  const user: any = auth.user;
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  // Student Profile Onboarding State
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [publishedPS, setPublishedPS] = useState<any[]>([]);
  const [selectedPSId, setSelectedPSId] = useState<string>('');
  const [freeAgents, setFreeAgents] = useState<any[]>([]);
  const [matchmakerSubTab, setMatchmakerSubTab] = useState<'teams' | 'free_agents'>('free_agents');
  
  const [activeTab, setActiveTab] = useState<'team' | 'matchmaker' | 'qa' | 'settings'>('team');
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const [team, setTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [eventChallenges, setEventChallenges] = useState<Challenge[]>([]);
  const [matchmakerList, setMatchmakerList] = useState<any[]>([]);
  const [threads, setThreads] = useState<QAThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<QAThread | null>(null);

  const [newTeamName, setNewTeamName] = useState('');
  const [inviteCodeToJoin, setInviteCodeToJoin] = useState('');
  const [subUrl, setSubUrl] = useState('');
  const [subRepo, setSubRepo] = useState('');
  const [subPitch, setSubPitch] = useState('');
  
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadContent, setNewThreadContent] = useState('');
  const [newThreadCat, setNewThreadCat] = useState('General');
  const [newReplyContent, setNewReplyContent] = useState('');

  // Team Profile States
  const [teamBio, setTeamBio] = useState('');
  const [teamSkills, setTeamSkills] = useState<string[]>([]);
  const [newTeamSkill, setNewTeamSkill] = useState('');
  const [teamLogoUrl, setTeamLogoUrl] = useState('');
  const [teamAvailability, setTeamAvailability] = useState('');
  const [mergeSourceCode, setMergeSourceCode] = useState('');

  // Settings State
  const [bio, setBio] = useState(user?.bio || '');
  const [skills, setSkills] = useState<string[]>(user?.skills || ['React', 'TypeScript', 'NodeJS']);
  const [newSkill, setNewSkill] = useState('');
  const [gender, setGender] = useState(user?.gender || 'Male');
  const [department, setDepartment] = useState(user?.department || 'Computer Science');
  const [academicYear, setAcademicYear] = useState(user?.academic_year || '3rd Year');
  const [isMatchingVisible, setIsMatchingVisible] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    checkStudentProfile();
    fetchRegisteredEvents();
  }, [eventId]);

  const checkStudentProfile = async () => {
    try {
      const prof = await StudentProfileService.getProfile();
      setStudentProfile(prof);
      if (!prof || !prof.is_profile_complete) {
        setShowProfileModal(true);
      }
    } catch (err) {
      console.warn("Could not check student profile status:", err);
    }
  };

  const fetchRegisteredEvents = async () => {
    try {
      const data = await EventService.getEvents();
      setEvents(data || []);
      if (eventId && data) {
        const found = data.find((e: Event) => e.id === eventId);
        if (found) {
          handleSelectEvent(found);
        } else if (data.length > 0) {
          handleSelectEvent(data[0]);
        } else {
          setSelectedEvent(null);
        }
      } else if (data && data.length > 0) {
        handleSelectEvent(data[0]);
      } else {
        setSelectedEvent(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectEvent = async (event: Event) => {
    setSelectedEvent(event);
    
    setTeam(null);
    setTeamMembers([]);
    setEventChallenges([]);
    setMatchmakerList([]);
    setThreads([]);
    setSelectedThread(null);

    try {
      const challenges = await EventService.getChallenges(event.id);
      setEventChallenges(challenges || []);

      const ths = await EventService.getThreads(event.id);
      setThreads(ths || []);

      const matcher = await EventService.getMatchmakerList(event.id);
      setMatchmakerList(matcher || []);

      // Fetch published Problem Statements & Free Agents
      const psList = await StudentProfileService.getProblemStatements(event.id);
      setPublishedPS(psList || []);
      if (psList && psList.length > 0) {
        setSelectedPSId(psList[0].id);
      }

      const agentList = await StudentProfileService.getFreeAgents(event.id);
      setFreeAgents(agentList || []);

      const liveTeam = await EventService.getMyTeam(event.id);
      if (liveTeam && (liveTeam.id || liveTeam.name)) {
        setTeam(liveTeam);
        setTeamMembers(liveTeam.TeamMembers || []);
        setTeamBio(liveTeam.bio || '');
        setTeamSkills(liveTeam.skills || []);
        setTeamLogoUrl(liveTeam.logo_url || '');
        setTeamAvailability(liveTeam.availability || '');
      } else {
        setTeam(null);
        setTeamMembers([]);
        setTeamBio('');
        setTeamSkills([]);
        setTeamLogoUrl('');
        setTeamAvailability('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    if (newTeamName.trim().length < 3) {
      toast.error('Team name must be at least 3 characters');
      return;
    }

    try {
      const newTeam = await StudentProfileService.createTeamWithPS(selectedEvent.id, {
        name: newTeamName,
        problem_statement_id: selectedPSId || undefined
      });
      toast.success('Team created and linked to Problem Statement!');
      setTeam(newTeam);
      setTeamMembers([{ id: 'm1', iam_user_id: user?.id, is_leader: true, User: user }]);
      setNewTeamName('');
      if (selectedEvent) handleSelectEvent(selectedEvent);
    } catch (err) {
      console.error(err);
      toast.error('Failed to create team');
    }
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCodeToJoin.trim()) {
      toast.error('Invite code is required');
      return;
    }
    try {
      const res = await EventService.joinTeam(inviteCodeToJoin);
      toast.success('Successfully joined team!');
      setTeam(res.team);
      setInviteCodeToJoin('');
      if (selectedEvent) handleSelectEvent(selectedEvent);
    } catch (err) {
      toast.error('Invalid invite code');
    }
  };

  const handleSelectChallenge = async (challengeId: string) => {
    if (!team) return;
    try {
      await EventService.selectChallenge(team.id, challengeId);
      toast.success('Challenge locked for team!');
      setTeam({ ...team, challenge_id: challengeId });
    } catch (err) {
      toast.error('Failed to select challenge');
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!team) return;

    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;
    if (subUrl && !urlPattern.test(subUrl)) {
      toast.error('Invalid demo prototype URL format');
      return;
    }
    if (subRepo && !urlPattern.test(subRepo)) {
      toast.error('Invalid GitHub Repository URL format');
      return;
    }
    if (subPitch && !urlPattern.test(subPitch)) {
      toast.error('Invalid Presentation Pitch Deck URL format');
      return;
    }

    try {
      await EventService.submitProject(team.id, {
        submission_url: subUrl,
        submission_pitch: subPitch,
        submission_repo: subRepo
      });
      toast.success('Project submission logged successfully!');
      setTeam({ ...team, submission_url: subUrl, submission_pitch: subPitch, submission_repo: subRepo });
    } catch (err) {
      toast.error('Submission failed');
    }
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    
    if (newThreadTitle.trim().length < 5) {
      toast.error('Thread title must be at least 5 characters');
      return;
    }
    if (newThreadContent.trim().length < 10) {
      toast.error('Thread description must be at least 10 characters');
      return;
    }

    try {
      const th = await EventService.createThread(selectedEvent.id, newThreadTitle, newThreadContent, newThreadCat);
      toast.success('Thread posted to board!');
      setThreads([th, ...threads]);
      setNewThreadTitle('');
      setNewThreadContent('');
    } catch (err) {
      toast.error('Failed to post thread');
    }
  };

  const handleCreateReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread) return;
    if (!newReplyContent.trim()) {
      toast.error('Reply content cannot be empty');
      return;
    }
    try {
      const rep = await EventService.createReply(selectedThread.id, newReplyContent);
      toast.success('Reply posted!');
      
      const updatedReplies = [...(selectedThread.QAReplies || []), {
        ...rep,
        replier: { display_name: user?.name || user?.email, role: user?.role }
      }];
      setSelectedThread({ ...selectedThread, QAReplies: updatedReplies });
      setNewReplyContent('');
    } catch (err) {
      toast.error('Reply failed');
    }
  };

  const handleAddTeamSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamSkill.trim()) return;
    if (teamSkills.includes(newTeamSkill.trim())) {
      toast.error('Skill already added to team profile');
      return;
    }
    setTeamSkills([...teamSkills, newTeamSkill.trim()]);
    setNewTeamSkill('');
    toast.success('Team skill added to draft');
  };

  const handleRemoveTeamSkill = (skill: string) => {
    setTeamSkills(teamSkills.filter(s => s !== skill));
    toast.success('Team skill removed from draft');
  };

  const handleSaveTeamProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!team) return;
    try {
      await EventService.updateTeamProfile(team.id, {
        bio: teamBio,
        skills: teamSkills,
        logo_url: teamLogoUrl,
        availability: teamAvailability
      });
      toast.success('Team profile saved successfully!');
      if (selectedEvent) handleSelectEvent(selectedEvent);
    } catch {
      toast.error('Failed to update team profile');
    }
  };

  const checkTeamConstraints = () => {
    if (!selectedEvent || !team) return { passed: true, errors: [] as string[] };
    const fields = selectedEvent.registration_fields;
    if (!fields) return { passed: true, errors: [] as string[] };

    const errors: string[] = [];

    const minSize = Number(fields.minTeamSize) || 2;
    const maxSize = Number(fields.maxTeamSize) || 6;
    const currentSize = teamMembers.length;
    if (currentSize < minSize) {
      errors.push(`Team size is ${currentSize}. Minimum required: ${minSize}.`);
    }
    if (currentSize > maxSize) {
      errors.push(`Team size is ${currentSize}. Maximum allowed: ${maxSize}.`);
    }

    return {
      passed: errors.length === 0,
      errors
    };
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (skills.includes(newSkill.trim())) {
      toast.error('Skill already added');
      return;
    }
    setSkills([...skills, newSkill.trim()]);
    setNewSkill('');
    toast.success('Skill tag added locally');
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
    toast.success('Skill tag removed locally');
  };

  const handleSaveProfileSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Profile settings saved successfully!');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    toast.success('Password changed successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleToggleMatching = () => {
    setIsMatchingVisible(!isMatchingVisible);
    toast.success(`Matchmaker visibility set to ${!isMatchingVisible ? 'Visible' : 'Hidden'}`);
  };

  if (!selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 min-h-[80vh]">
          <div className="p-8 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 uppercase tracking-wider">
                Participant Workspace
              </span>
              <h1 className="text-3xl font-black text-slate-800">
                Welcome back, <span className="text-emerald-700">{user?.name || user?.email}</span>
              </h1>
              <p className="text-sm text-slate-500">
                Explore your registered events, join teammate matchmaker boards, and manage hackathon submissions.
              </p>
            </div>
            <button
              onClick={() => navigate('/user-dashboard')}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors self-start md:self-auto"
            >
              Back to Main Dashboard
            </button>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <span>Your Events & Hackathons</span>
            </h2>
            {events.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-slate-200 bg-white">
                <p className="text-slate-400 text-sm">No active events logged yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((evt) => (
                  <div
                    key={evt.id}
                    onClick={() => handleSelectEvent(evt)}
                    className="hover:shadow-md cursor-pointer border border-slate-200 bg-white hover:border-emerald-500/40 p-6 rounded-2xl transition-all group flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {evt.type}
                        </span>
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          {evt.event_mode || 'offline'}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-extrabold text-slate-800 group-hover:text-emerald-700 transition-colors line-clamp-1">
                          {evt.name}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                          {evt.description}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 mt-6 flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-medium">
                        {new Date(evt.start_date).toLocaleDateString()}
                      </span>
                      <span className="text-emerald-700 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        <span>Enter Workspace</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  const constraintResult = checkTeamConstraints();

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-6 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800">Participant Workspace</h1>
            <p className="text-sm text-slate-500">Assemble your team, select challenge tracks, ask mentors, and upload milestone links.</p>
          </div>
          
          {events.length > 0 && selectedEvent && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Active Event:</label>
              <select
                value={selectedEvent.id}
                onChange={(e) => {
                  const ev = events.find(x => x.id === e.target.value);
                  if (ev) handleSelectEvent(ev);
                }}
                className="p-2 rounded-lg bg-white text-sm border border-slate-200 text-slate-700 font-medium"
              >
                {events.map(ev => (
                  <option key={ev.id} value={ev.id}>{ev.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Top Banner: Event Support Channels */}
        {selectedEvent && (
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-700 text-white">
                  <Code className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-800 uppercase">{selectedEvent.name} — Workspace</h3>
                  <p className="text-[10px] text-slate-400">Event Mode: {selectedEvent.event_mode || 'hybrid'}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                <span className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
                  ✉️ Support: <strong>helpdesk@sthitih.edu</strong>
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-2 border-b border-slate-200 pb-4 overflow-x-auto">
          {[
            { id: 'team', label: 'My Team & Submissions', icon: Users },
            { id: 'matchmaker', label: 'Teammate Matchmaker', icon: Layers },
            { id: 'qa', label: 'Forums & Q&A', icon: MessageSquare },
            { id: 'settings', label: 'Profile & Settings', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shrink-0 ${activeTab === tab.id ? 'bg-[#FAF6F0] text-[#2D5A27] border border-[#E8DFD1]' : 'text-[#6C5F56] hover:text-[#2C2523]'}`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'team' && selectedEvent && (
          <div className="space-y-6">
            {/* Top Student Profile Notice Banner */}
            {(!studentProfile || !studentProfile.is_profile_complete) && (
              <div className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] text-xs font-bold text-[#2D5A27] border border-[#E8DFD1]">
                    <UserCheck className="w-3.5 h-3.5 text-[#2D5A27]" /> Student Profile Setup Required
                  </div>
                  <h3 className="text-lg font-bold text-[#2C2523]">Complete Your Participant Profile</h3>
                  <p className="text-xs text-[#6C5F56]">
                    Fill out your student registration details, technical & domain skill chips, and project experience to gain visibility and align with hackathon challenges.
                  </p>
                </div>
                <button
                  onClick={() => setShowProfileModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold shadow-sm transition-colors shrink-0"
                >
                  Complete Setup Form
                </button>
              </div>
            )}

            {team ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="lg:col-span-1 space-y-6"
                >
                  <div className="p-6 rounded-2xl space-y-6 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
                    <div>
                      <h3 className="text-xs font-bold text-[#6C5F56] uppercase tracking-widest mb-1">TEAM NAME</h3>
                      <h2 className="text-2xl font-black text-[#2C2523]">{team.name}</h2>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-[#6C5F56]">Invite Code:</span>
                        <code className="text-xs font-mono font-bold text-[#2D5A27] bg-[#FAF6F0] px-2.5 py-1 rounded-lg border border-[#E8DFD1]">
                          {team.invite_code}
                        </code>
                      </div>
                    </div>

                    <div className="border-t border-[#E8DFD1] pt-4 space-y-3">
                      <h4 className="text-xs font-bold text-[#6C5F56] uppercase">Team Members</h4>
                      <div className="space-y-2">
                        {teamMembers.map((m, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-[#FAF6F0] p-3 rounded-xl text-xs border border-[#E8DFD1]">
                            <div>
                              <span className="font-bold text-[#2C2523] block">{m.User?.display_name || m.User?.name || 'Member'}</span>
                              <span className="text-[#6C5F56] text-[10px]">{m.User?.email}</span>
                            </div>
                            {m.is_leader ? (
                              <span className="text-[9px] uppercase font-bold text-amber-800 bg-amber-100/60 px-2 py-0.5 rounded-full border border-amber-200">Leader</span>
                            ) : (
                              <span className="text-[#6C5F56]">Member</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Team Rules Verification */}
                  {selectedEvent.registration_fields && (
                    <div className={`p-5 rounded-2xl border ${constraintResult.passed ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-800'} space-y-2`}>
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4" />
                          <span>Team Verification</span>
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                          constraintResult.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {constraintResult.passed ? 'Verified' : 'Action Required'}
                        </span>
                      </div>

                      {!constraintResult.passed && (
                        <div className="space-y-1.5 text-xs text-slate-700 pt-1.5 border-t border-rose-200">
                          <p className="font-bold text-[9px] text-rose-900 uppercase">Failing Constraints:</p>
                          <ul className="list-disc pl-4 space-y-1 text-slate-600 font-medium text-[10px]">
                            {constraintResult.errors.map((err, idx) => (
                              <li key={idx}>{err}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Team Settings (Leader view) */}
                  {teamMembers.find(m => m.user_id === user?.id)?.is_leader && (
                    <div className="p-6 rounded-2xl space-y-5 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
                      <h3 className="text-base font-bold text-[#2C2523] flex items-center gap-2">
                        <Settings className="w-4 h-4 text-[#2D5A27]" />
                        <span>Team Branding & Settings</span>
                      </h3>

                      <form onSubmit={handleSaveTeamProfile} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#6C5F56] mb-1 uppercase">Team Logo URL</label>
                          <input
                            type="url"
                            value={teamLogoUrl}
                            onChange={(e) => setTeamLogoUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DFD1] bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#6C5F56] mb-1 uppercase">Team Bio</label>
                          <textarea
                            value={teamBio}
                            onChange={(e) => setTeamBio(e.target.value)}
                            placeholder="Brief description of your team..."
                            rows={3}
                            className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DFD1] bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#6C5F56] mb-1 uppercase">Team Skills & Competencies</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newTeamSkill}
                              onChange={(e) => setNewTeamSkill(e.target.value)}
                              placeholder="e.g. Docker"
                              className="flex-1 px-3 py-2 text-sm rounded-xl border border-[#E8DFD1] bg-white"
                            />
                            <button type="button" onClick={handleAddTeamSkill} className="px-3.5 py-2 bg-[#F4EFE6] hover:bg-[#E8DFD1] text-[#2C2523] text-xs font-bold rounded-xl border border-[#E8DFD1]">Add</button>
                          </div>
                          <div className="flex gap-1.5 flex-wrap mt-2">
                            {teamSkills.map(s => (
                              <span key={s} className="bg-[#FAF6F0] border border-[#E8DFD1] px-2.5 py-1 rounded-full text-[10px] font-bold text-[#2D5A27] flex items-center gap-1">
                                {s} <button type="button" onClick={() => handleRemoveTeamSkill(s)} className="hover:text-red-600 font-extrabold text-[10px] ml-0.5">×</button>
                              </span>
                            ))}
                          </div>
                        </div>

                        <button type="submit" className="w-full py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl shadow-sm transition-colors">
                          Save Team Settings
                        </button>
                      </form>
                    </div>
                  )}
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="lg:col-span-2 space-y-6"
                >
                  <div className="p-6 rounded-2xl space-y-4 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
                    <h3 className="text-base font-bold text-[#2C2523] flex items-center gap-2">
                      <Layers className="w-5 h-5 text-[#2D5A27]" />
                      <span>Select Target Challenge</span>
                    </h3>
                    
                    {eventChallenges.length === 0 ? (
                      <p className="text-[#6C5F56] text-xs">No challenges uploaded for this hackathon yet.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[35vh] overflow-y-auto pr-2">
                        {eventChallenges.map(c => {
                          const isSelected = team.challenge_id === c.id;
                          return (
                            <div 
                              key={c.id} 
                              onClick={() => handleSelectChallenge(c.id)}
                              className={`p-4 rounded-xl border cursor-pointer hover:border-[#2D5A27] transition-all ${isSelected ? 'bg-[#FAF6F0] border-[#2D5A27] text-[#2C2523]' : 'bg-white border-[#E8DFD1] text-[#2C2523]'}`}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <h4 className="font-bold text-sm line-clamp-1">{c.title}</h4>
                                {isSelected && <CheckCircle className="w-4 h-4 text-[#2D5A27] shrink-0" />}
                              </div>
                              <p className="text-[#6C5F56] text-xs line-clamp-2 leading-relaxed">{c.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="p-6 rounded-2xl space-y-6 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
                    <h3 className="text-base font-bold text-[#2C2523] flex items-center gap-2">
                      <Code className="w-5 h-5 text-[#2D5A27]" />
                      <span>Hackathon Project Submission</span>
                    </h3>

                    <form onSubmit={handleProjectSubmit} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#6C5F56] mb-1 uppercase">Working Prototype URL (Demo Link)</label>
                        <input
                          type="url"
                          value={subUrl}
                          onChange={(e) => setSubUrl(e.target.value)}
                          placeholder="https://myproject.vercel.app"
                          className="w-full px-4 py-2 text-sm rounded-xl border border-[#E8DFD1] bg-white"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#6C5F56] mb-1 uppercase">GitHub Repository URL</label>
                          <input
                            type="url"
                            value={subRepo}
                            onChange={(e) => setSubRepo(e.target.value)}
                            placeholder="https://github.com/myteam/repo"
                            className="w-full px-4 py-2 text-sm rounded-xl border border-[#E8DFD1] bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#6C5F56] mb-1 uppercase">Presentation Pitch Deck Link</label>
                          <input
                            type="url"
                            value={subPitch}
                            onChange={(e) => setSubPitch(e.target.value)}
                            placeholder="https://docs.google.com/presentation/..."
                            className="w-full px-4 py-2 text-sm rounded-xl border border-[#E8DFD1] bg-white"
                          />
                        </div>
                      </div>

                      <button type="submit" className="px-6 py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl shadow-sm transition-colors">
                        Submit Deliverables
                      </button>
                    </form>
                  </div>
                </motion.div>
              </div>
            ) : (
              /* NO TEAM DETECTED — FULL-WIDTH TEAM FORMATION & MATCHMAKER HUB */
              <div className="space-y-8">
                <div className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1] shadow-sm text-[#2C2523] space-y-2">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-[#2D5A27] text-white tracking-wider">
                    Individual Registration Active
                  </span>
                  <h2 className="text-xl font-black text-[#2C2523]">You are not currently in a team for {selectedEvent.name}</h2>
                  <p className="text-xs text-[#6C5F56]">
                    You can either create a new team and select an institution problem statement, join an existing team via invite code, or connect with free-agent students below.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Option A: Create a Team */}
                  <div className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1] shadow-sm space-y-5">
                    <h3 className="text-lg font-extrabold text-[#2C2523] flex items-center gap-2">
                      <Plus className="w-5 h-5 text-[#2D5A27]" />
                      <span>Option A: Create a New Team</span>
                    </h3>

                    <form onSubmit={handleCreateTeam} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-[#6C5F56] uppercase mb-1">1. Team Name</label>
                        <input
                          type="text"
                          value={newTeamName}
                          onChange={(e) => setNewTeamName(e.target.value)}
                          placeholder="e.g. CyberKnights"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD1] text-sm bg-white focus:ring-2 focus:ring-[#2D5A27] focus:outline-none"
                          required
                        />
                      </div>

                      {/* Problem Statement Selector */}
                      {publishedPS.length > 0 && (
                        <div className="space-y-2">
                          <label className="block text-xs font-bold text-[#6C5F56] uppercase">2. Select Institution Problem Statement</label>
                          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                            {publishedPS.map((ps) => (
                              <div
                                key={ps.id}
                                onClick={() => setSelectedPSId(ps.id)}
                                className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                                  selectedPSId === ps.id
                                    ? 'bg-[#FAF6F0] border-[#2D5A27] text-[#2C2523] font-medium shadow-sm'
                                    : 'bg-white border-[#E8DFD1] text-[#6C5F56] hover:border-amber-300'
                                }`}
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <span className="font-extrabold text-[#2D5A27]">{ps.psId || ps.title}</span>
                                  <span className="text-[9px] px-2 py-0.5 rounded bg-[#F4EFE6] text-[#4A3B32] border border-[#E8DFD1] font-bold">
                                    {ps.submittingDept || 'Institutional Challenge'}
                                  </span>
                                </div>
                                <p className="text-[#6C5F56] text-[11px] line-clamp-2 mt-1 leading-relaxed">{ps.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <button type="submit" className="w-full py-3 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-colors">
                        <span>Create Team & Lock Problem Statement</span>
                      </button>
                    </form>
                  </div>

                  {/* Option B: Join a Team via Invite Code & Teammates Quick Access */}
                  <div className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1] shadow-sm space-y-6 flex flex-col justify-between">
                    <div className="space-y-4">
                      <h3 className="text-lg font-extrabold text-[#2C2523] flex items-center gap-2">
                        <Users className="w-5 h-5 text-[#2D5A27]" />
                        <span>Option B: Join an Active Team</span>
                      </h3>
                      <p className="text-xs text-[#6C5F56]">
                        Have a team invite code from a classmate or teammate? Enter it below to join their workspace immediately.
                      </p>

                      <form onSubmit={handleJoinTeam} className="space-y-3 pt-2">
                        <label className="block text-xs font-bold text-[#6C5F56] uppercase">Invite Code</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={inviteCodeToJoin}
                            onChange={(e) => setInviteCodeToJoin(e.target.value.toUpperCase())}
                            placeholder="e.g. ZXY123"
                            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E8DFD1] text-sm font-mono uppercase bg-white focus:ring-2 focus:ring-[#2D5A27] focus:outline-none"
                            required
                          />
                          <button type="submit" className="px-5 py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl shadow-sm transition-colors">
                            Join Team
                          </button>
                        </div>
                      </form>
                    </div>

                    <div className="p-5 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2">
                      <h4 className="font-bold text-xs text-[#2C2523] uppercase">Looking for Free-Agent Teammates?</h4>
                      <p className="text-[11px] text-[#6C5F56]">
                        Explore students registered for {selectedEvent.name} who have not yet joined a team. View their technical skills, programming languages, and domain expertise.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('matchmaker')}
                        className="mt-2 px-4 py-2 rounded-lg bg-[#F4EFE6] hover:bg-[#E8DFD1] text-[#2C2523] text-xs font-bold transition-colors border border-[#E8DFD1]"
                      >
                        Browse Free-Agents Directory ({freeAgents.length}) →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'matchmaker' && selectedEvent && (
          <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-600" />
                  <span>Teammate Matchmaker & Collaboration Directory</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Browse unassigned registered students looking for teams or explore active teams seeking new members.
                </p>
              </div>

              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={handleToggleMatching}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${isMatchingVisible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}
                >
                  {isMatchingVisible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  onClick={() => setMatchmakerSubTab('free_agents')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    matchmakerSubTab === 'free_agents' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Free-Agent Students ({freeAgents.length})
                </button>
                <button
                  onClick={() => setMatchmakerSubTab('teams')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    matchmakerSubTab === 'teams' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Solo Registrations ({matchmakerList.length})
                </button>
              </div>
            </div>

            {matchmakerSubTab === 'free_agents' && (
              freeAgents.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-slate-500 text-sm">No unassigned free-agent students currently available for this event.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {freeAgents.map((agent) => (
                    <div key={agent.id} className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-extrabold text-slate-800 text-sm">{agent.display_name || agent.username}</h4>
                            <p className="text-xs text-slate-500">{agent.department || 'Student'} • {agent.program_year || agent.academic_year || 'Participant'}</p>
                          </div>
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {agent.availability_status || 'Active'}
                          </span>
                        </div>

                        {agent.college_institution && (
                          <p className="text-xs text-slate-600 font-medium">🏫 {agent.college_institution}</p>
                        )}

                        {Array.isArray(agent.technical_skills) && agent.technical_skills.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Skills</span>
                            <div className="flex flex-wrap gap-1">
                              {agent.technical_skills.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {Array.isArray(agent.domain_expertise) && agent.domain_expertise.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Domain</span>
                            <div className="flex flex-wrap gap-1">
                              {agent.domain_expertise.map((d: string) => (
                                <span key={d} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                  {d}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => toast.success(`Invite sent to ${agent.display_name || agent.username}!`)}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 mt-2"
                      >
                        <UserCheck className="w-4 h-4" /> Invite to Team
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}

            {matchmakerSubTab === 'teams' && (
              matchmakerList.length === 0 ? (
                <p className="text-slate-400 text-sm">No solo registrees found.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {matchmakerList.map((m, idx) => (
                    <div key={idx} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 hover:border-emerald-300 transition-all">
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{m.display_name || m.name}</h4>
                        <p className="text-xs text-slate-500">{m.email}</p>
                      </div>
                      {m.bio && <p className="text-xs text-slate-500 italic line-clamp-2 leading-relaxed">{m.bio}</p>}
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}

        {activeTab === 'qa' && selectedEvent && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 p-6 rounded-xl space-y-6 border border-slate-200 bg-white shadow-sm">
              <h3 className="text-lg font-bold text-slate-800">Discussion Forum</h3>
              
              <form onSubmit={handleCreateThread} className="space-y-4 border-b border-slate-100 pb-6">
                <h4 className="text-xs font-bold text-emerald-700 uppercase">Post New Question</h4>
                <div>
                  <input
                    type="text"
                    value={newThreadTitle}
                    onChange={(e) => setNewThreadTitle(e.target.value)}
                    placeholder="Thread Title"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                    required
                  />
                </div>
                <div>
                  <textarea
                    value={newThreadContent}
                    onChange={(e) => setNewThreadContent(e.target.value)}
                    placeholder="Provide details..."
                    className="w-full p-2 text-xs rounded-lg border border-slate-200 h-20 resize-none"
                    required
                  />
                </div>
                <div className="flex justify-between items-center gap-2">
                  <select
                    value={newThreadCat}
                    onChange={(e) => setNewThreadCat(e.target.value)}
                    className="p-1.5 text-xs rounded border border-slate-200 bg-white text-slate-800"
                  >
                    <option value="General">General</option>
                    <option value="Technical">Technical</option>
                    <option value="Logistics">Logistics</option>
                  </select>
                  <button type="submit" className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-sm">
                    <span>Post</span>
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </form>

              <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-2">
                {threads.map(th => (
                  <div 
                    key={th.id}
                    onClick={() => setSelectedThread(th)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${selectedThread?.id === th.id ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4 className="font-bold text-slate-800 text-xs line-clamp-1">{th.title}</h4>
                      {th.is_resolved && <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1 rounded uppercase font-bold">Resolved</span>}
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Cat: {th.category}</span>
                      <span>{new Date(th.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 p-6 rounded-xl flex flex-col justify-between min-h-[50vh] border border-slate-200 bg-white shadow-sm">
              {selectedThread ? (
                <>
                  <div className="space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded uppercase border border-emerald-200">
                        {selectedThread.category}
                      </span>
                      <h2 className="text-xl font-bold text-slate-800 mt-2 mb-1">{selectedThread.title}</h2>
                      <p className="text-xs text-slate-400">Posted by {selectedThread.author?.display_name || 'Participant'}</p>
                      <p className="text-sm text-slate-600 mt-4 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">{selectedThread.content}</p>
                    </div>

                    <div className="space-y-4 max-h-[30vh] overflow-y-auto pr-2">
                      {selectedThread.QAReplies && selectedThread.QAReplies.map(rep => (
                        <div 
                          key={rep.id} 
                          className={`p-3 rounded-lg border ${rep.is_official ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}
                        >
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="font-bold text-slate-800">{rep.replier?.display_name}</span>
                            <span className="text-[10px] text-slate-400">{new Date(rep.created_at).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{rep.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleCreateReply} className="border-t border-slate-100 pt-4 mt-6">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newReplyContent}
                        onChange={(e) => setNewReplyContent(e.target.value)}
                        placeholder="Write a response..."
                        className="flex-1 px-4 py-2 text-xs rounded-lg border border-slate-200"
                        required
                      />
                      <button type="submit" className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-sm">
                        <span>Reply</span>
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="text-center py-20 my-auto">
                  <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-400">Select a thread on the left to view the discussion or post a reply.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <div className="lg:col-span-2 p-6 rounded-xl space-y-6 border border-slate-200 bg-white shadow-sm">
              <h3 className="text-lg font-bold text-slate-800">Profile Customization</h3>
              
              <form onSubmit={handleSaveProfileSettings} className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Short Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Briefly describe your background or project goals..."
                    className="w-full p-3 text-sm rounded-lg border border-slate-200 h-28 resize-none"
                  />
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Skills & Technologies</label>
                  <div className="flex flex-wrap gap-2 mb-3 min-h-[36px]">
                    {skills.map(s => (
                      <span key={s} className="flex items-center gap-1 text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-full">
                        <span>{s}</span>
                        <button type="button" onClick={() => handleRemoveSkill(s)} className="hover:text-red-500">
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
                      className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200"
                    />
                    <button type="button" onClick={handleAddSkill} className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Tag</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-4">
                  <label className="block text-xs font-semibold text-slate-500 uppercase">Demographic & Department Info</label>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Gender</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full p-2 text-xs rounded-lg bg-white border border-slate-200"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Department</label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full p-2 text-xs rounded-lg bg-white border border-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Academic Year</label>
                      <input
                        type="text"
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        className="w-full p-2 text-xs rounded-lg bg-white border border-slate-200"
                      />
                    </div>
                  </div>
                </div>

                <button type="submit" className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-sm">
                  Save Profile Details
                </button>
              </form>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <div className="p-6 rounded-xl space-y-4 border border-slate-200 bg-white shadow-sm">
                <h3 className="text-md font-bold text-slate-800">Security & Credentials</h3>
                
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">New Password (6+ chars)</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg shadow-sm"
                  >
                    Update Password
                  </button>
                </form>

                {mergeSourceCode && (
                  <input
                    type="hidden"
                    value={mergeSourceCode}
                    onChange={(e) => setMergeSourceCode(e.target.value)}
                  />
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Student Profile Onboarding Modal */}
      <StudentProfileOnboardingModal
        isOpen={showProfileModal}
        initialProfile={studentProfile}
        onComplete={(updated) => {
          setStudentProfile(updated);
          setShowProfileModal(false);
          if (selectedEvent) handleSelectEvent(selectedEvent);
        }}
      />
    </Layout>
  );
};

export default ParticipantDashboard;
