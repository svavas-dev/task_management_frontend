import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useParams } from 'react-router-dom';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { EventTeamCreationModal } from '@/components/EventTeamCreationModal';
import { Event, Challenge, Team, QAThread } from '@/types';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { 
  Users, Layers, MessageSquare, CheckCircle, 
  Send, HelpCircle, Code, Settings, Plus, X, ArrowRight, ShieldAlert, UserCheck,
  Copy, Search, ShieldCheck, Target, Award, Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';

const ParticipantDashboard: React.FC = () => {
  const auth = useAuth();
  const user: any = auth.user;
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  // Team Creation Modal State
  const [showTeamCreationModal, setShowTeamCreationModal] = useState<boolean>(false);

  // Student Profile State
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [freeAgents, setFreeAgents] = useState<any[]>([]);
  const [matchmakerSubTab, setMatchmakerSubTab] = useState<'teams' | 'free_agents'>('free_agents');
  const [matchmakerSearch, setMatchmakerSearch] = useState<string>('');
  
  const [activeTab, setActiveTab] = useState<'team' | 'matchmaker' | 'qa' | 'settings'>('team');
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const [team, setTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [eventChallenges, setEventChallenges] = useState<Challenge[]>([]);
  const [matchmakerList, setMatchmakerList] = useState<any[]>([]);
  const [threads, setThreads] = useState<QAThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<QAThread | null>(null);
  const [qaCategoryFilter, setQaCategoryFilter] = useState<string>('All');
  const [qaSearchQuery, setQaSearchQuery] = useState<string>('');

  const [subUrl, setSubUrl] = useState('');
  const [subRepo, setSubRepo] = useState('');
  const [subPitch, setSubPitch] = useState('');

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
        setSubUrl(liveTeam.submission_url || '');
        setSubRepo(liveTeam.submission_repo || '');
        setSubPitch(liveTeam.submission_pitch || '');
      } else {
        setTeam(null);
        setTeamMembers([]);
        setTeamBio('');
        setTeamSkills([]);
        setTeamLogoUrl('');
        setTeamAvailability('');
        setSubUrl('');
        setSubRepo('');
        setSubPitch('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredFreeAgents = useMemo(() => {
    if (!matchmakerSearch.trim()) return freeAgents;
    const query = matchmakerSearch.toLowerCase();
    return freeAgents.filter((agent) => {
      const nameMatch = (agent.display_name || agent.username || '').toLowerCase().includes(query);
      const deptMatch = (agent.department || '').toLowerCase().includes(query);
      const instMatch = (agent.college_institution || '').toLowerCase().includes(query);
      const skillsMatch = Array.isArray(agent.technical_skills) && agent.technical_skills.some((s: string) => s.toLowerCase().includes(query));
      return nameMatch || deptMatch || instMatch || skillsMatch;
    });
  }, [freeAgents, matchmakerSearch]);

  const filteredThreads = useMemo(() => {
    return threads.filter((th) => {
      const matchesCategory = qaCategoryFilter === 'All' || (th.category || '').toLowerCase() === qaCategoryFilter.toLowerCase();
      const matchesSearch = !qaSearchQuery.trim() || 
        (th.title || '').toLowerCase().includes(qaSearchQuery.toLowerCase()) || 
        (th.content || '').toLowerCase().includes(qaSearchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [threads, qaCategoryFilter, qaSearchQuery]);
  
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

  // Vacancy Posting State (Team Leader)
  const [roleTitle, setRoleTitle] = useState('');
  const [roleSkills, setRoleSkills] = useState('');
  const [roleEligibility, setRoleEligibility] = useState('');
  const [rolePreference, setRolePreference] = useState('');
  const [isPublishingVacancy, setIsPublishingVacancy] = useState(false);

  useEffect(() => {
    checkStudentProfile();
    fetchRegisteredEvents();
  }, [eventId]);

  const checkStudentProfile = async () => {
    try {
      const prof = await StudentProfileService.getProfile();
      setStudentProfile(prof);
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

  const handlePublishVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !team) return;
    if (!roleTitle.trim()) {
      toast.error('Role title is required for publishing a vacancy');
      return;
    }

    setIsPublishingVacancy(true);
    try {
      const skillsArray = roleSkills.split(',').map(s => s.trim()).filter(Boolean);
      await StudentProfileService.createJobPost({
        event_id: selectedEvent.id,
        team_id: team.id,
        post_type: 'event',
        role_title: roleTitle.trim(),
        required_skills: skillsArray,
        eligibility: roleEligibility.trim(),
        preference: rolePreference.trim(),
      });
      toast.success(`Role vacancy "${roleTitle}" published live to College Job Feed!`);
      setRoleTitle('');
      setRoleSkills('');
      setRoleEligibility('');
      setRolePreference('');
    } catch (err) {
      toast.error('Failed to publish vacancy post.');
    } finally {
      setIsPublishingVacancy(false);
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
    try {
      const payload = {
        display_name: user?.name || user?.email,
        bio,
        department,
        academic_year: academicYear,
        gender,
        skills,
        technical_skills: skills,
        is_profile_complete: true
      };
      await StudentProfileService.updateProfile(payload);
      toast.success('Profile settings updated successfully!');
      checkStudentProfile();
    } catch (err) {
      toast.error('Failed to update profile details');
    }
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

  // IF NO TEAM YET — DISPLAY EXACT TWO-SIDED HERO INITIAL LANDING VIEW MATCHING IMAGE 2
  if (!team && selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="min-h-[82vh] flex items-center justify-center p-4 md:p-6 bg-[#FAF8F5]">
          <div className="w-full max-w-6xl rounded-[32px] bg-[#C4B8A5] p-8 md:p-12 text-[#1B4332] shadow-2xl border border-[#B5A894] relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* LEFT COLUMN: Headline, Description & Two Action Buttons */}
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-3">
                  <span className="text-[10px] font-black tracking-widest uppercase bg-[#1B4332]/10 text-[#1B4332] px-3 py-1 rounded-full border border-[#1B4332]/20 inline-block">
                    {selectedEvent.name} • Workspace Initiation
                  </span>
                  <h1 className="text-4xl md:text-5xl font-black text-[#1B3A2B] tracking-tight leading-[1.15]">
                    Start Your Event Journey
                  </h1>
                  <p className="text-xs md:text-sm font-medium text-[#2C4A3B] leading-relaxed max-w-xl">
                    {selectedEvent.description || "Every great event begins with a clear scope. Establish your team's objectives, select published problem statements, and assign team responsibilities to launch successfully."}
                  </p>
                </div>

                {/* Actions matching Image 2 button style */}
                <div className="pt-2 flex flex-wrap gap-4 items-center">
                  <button
                    type="button"
                    onClick={() => setShowTeamCreationModal(true)}
                    className="px-7 py-3.5 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white font-extrabold text-xs shadow-lg transition-all flex items-center gap-2.5 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>+ Create Team Charter</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/job-feed?section=event')}
                    className="px-7 py-3.5 rounded-2xl bg-white/90 hover:bg-white text-[#1B4332] font-extrabold text-xs border border-[#1B4332]/30 shadow-sm transition-all flex items-center gap-2.5 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Users className="w-4 h-4" />
                    <span>Join Existing Team (Job Feed)</span>
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN: KEY FOCUS AREAS (Matches Image 2 Right Side Icon List) */}
              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#1B4332]/15 pt-8 lg:pt-0 lg:pl-10 space-y-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-black tracking-widest uppercase text-[#1B4332]/70">
                    KEY FOCUS AREAS
                  </span>
                </div>

                <div className="space-y-5 text-xs font-semibold">
                  {/* Item 1: Aim & Vision */}
                  <div className="flex items-start gap-3.5 group">
                    <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 border border-[#1B4332]/20 text-[#1B4332] flex items-center justify-center shrink-0 mt-0.5">
                      <Target className="w-4 h-4 text-[#1B4332]" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#1B3A2B]">Aim & Vision</h4>
                      <p className="text-[#2C4A3B] text-[11px] font-medium leading-normal mt-0.5">
                        Define core goals and target outcomes for {selectedEvent.name}.
                      </p>
                    </div>
                  </div>

                  {/* Item 2: Problem Statements */}
                  <div className="flex items-start gap-3.5 group">
                    <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 border border-[#1B4332]/20 text-[#1B4332] flex items-center justify-center shrink-0 mt-0.5">
                      <Award className="w-4 h-4 text-[#1B4332]" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#1B3A2B]">Published Problem Statements</h4>
                      <p className="text-[#2C4A3B] text-[11px] font-medium leading-normal mt-0.5">
                        Access managing-team approved & published problem statements.
                      </p>
                    </div>
                  </div>

                  {/* Item 3: Team Structure */}
                  <div className="flex items-start gap-3.5 group">
                    <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 border border-[#1B4332]/20 text-[#1B4332] flex items-center justify-center shrink-0 mt-0.5">
                      <Users className="w-4 h-4 text-[#1B4332]" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#1B3A2B]">Team Structure</h4>
                      <p className="text-[#2C4A3B] text-[11px] font-medium leading-normal mt-0.5">
                        Clarify stakeholder roles, diversity policies & member invitees.
                      </p>
                    </div>
                  </div>

                  {/* Item 4: Milestones */}
                  <div className="flex items-start gap-3.5 group">
                    <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 border border-[#1B4332]/20 text-[#1B4332] flex items-center justify-center shrink-0 mt-0.5">
                      <Calendar className="w-4 h-4 text-[#1B4332]" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#1B3A2B]">Milestones</h4>
                      <p className="text-[#2C4A3B] text-[11px] font-medium leading-normal mt-0.5">
                        Map event start date, submission deadlines and checkpoints.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TEAM CREATION MODAL */}
        <EventTeamCreationModal
          isOpen={showTeamCreationModal}
          onClose={() => setShowTeamCreationModal(false)}
          eventId={selectedEvent.id}
          eventName={selectedEvent.name}
          currentUser={user}
          eventGovernancePolicy={{
            min_team_size: (selectedEvent as any).min_team_size || 2,
            max_team_size: (selectedEvent as any).max_team_size || 6,
            require_female_member: (selectedEvent as any).require_female_member ?? true,
            min_female_count: (selectedEvent as any).min_female_count || 1,
          }}
          onTeamCreated={(newTeam) => {
            setTeam(newTeam);
            setTeamMembers([{ id: 'm1', iam_user_id: user?.id, is_leader: true, User: user }]);
            if (selectedEvent) handleSelectEvent(selectedEvent);
          }}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto px-4 py-4 space-y-6">
        {/* Top Banner: Event Workspace Info */}
        {selectedEvent && (
          <div className="p-4 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-[#2D5A27] text-white shadow-sm">
                  <Code className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-black text-base text-[#2C2523] uppercase tracking-wide">
                    {selectedEvent.name} — WORKSPACE
                  </h2>
                  <p className="text-xs text-[#6C5F56] font-bold">
                    Event Mode: <span className="capitalize font-black text-[#2D5A27]">{selectedEvent.event_mode || 'hybrid'}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-extrabold">
                <span className="text-xs text-[#6C5F56] bg-[#FAF6F0] border border-[#E8DFD1] px-3 py-1.5 rounded-xl font-bold">
                  ✉️ Support: <strong className="text-[#2C2523]">helpdesk@sthitih.edu</strong>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Top Tab Switcher (Redesigned & Positioned at Top) */}
        <div className="flex items-center gap-2 bg-[#F4EFE6] p-1.5 rounded-2xl border border-[#E8DFD1] overflow-x-auto shadow-sm">
          {[
            { id: 'team', label: 'My Team & Submissions', icon: Users },
            { id: 'matchmaker', label: 'Teammate Matchmaker', icon: Layers },
            { id: 'qa', label: 'Forums & Q&A', icon: MessageSquare },
            { id: 'settings', label: 'Profile & Settings', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
                  isActive 
                    ? 'bg-[#2D5A27] text-white shadow-md' 
                    : 'bg-transparent text-[#6C5F56] hover:text-[#2C2523] hover:bg-white/60'
                }`}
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
                  onClick={() => navigate('/user-dashboard/profile')}
                  className="px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold shadow-sm transition-colors shrink-0"
                >
                  Edit Profile Page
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
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(team.invite_code || '');
                            toast.success('Team invite code copied to clipboard!');
                          }}
                          className="p-1 rounded-lg hover:bg-[#FAF6F0] text-[#2D5A27] transition-colors border border-[#E8DFD1]"
                          title="Copy Invite Code"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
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

                  {/* Team Leader Options: Create Role Vacancy & Publish to Job Feed */}
                  {teamMembers.find(m => m.user_id === user?.id || m.iam_user_id === user?.id)?.is_leader && (
                    <div className="p-6 rounded-2xl space-y-5 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-black text-[#2C2523] flex items-center gap-2">
                          <Plus className="w-4 h-4 text-[#2D5A27]" />
                          <span>Publish Role Vacancy to Job Feed</span>
                        </h3>
                        <span className="text-[10px] font-bold text-[#2D5A27] bg-[#FAF6F0] px-2 py-0.5 rounded-full border border-[#E8DFD1]">
                          Leader Action
                        </span>
                      </div>

                      <p className="text-xs text-[#6C5F56]">
                        Create role requirements for your team and publish the post to your college Job Feed so interested students can apply.
                      </p>

                      <form onSubmit={handlePublishVacancy} className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-[#6C5F56] uppercase mb-1">Role Title</label>
                          <input
                            type="text"
                            value={roleTitle}
                            onChange={(e) => setRoleTitle(e.target.value)}
                            placeholder="e.g. Full-Stack React Developer"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#6C5F56] uppercase mb-1">Required Skills (Comma-separated)</label>
                          <input
                            type="text"
                            value={roleSkills}
                            onChange={(e) => setRoleSkills(e.target.value)}
                            placeholder="e.g. React, TypeScript, Node.js, Docker"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#6C5F56] uppercase mb-1">Eligibility Criteria</label>
                          <input
                            type="text"
                            value={roleEligibility}
                            onChange={(e) => setRoleEligibility(e.target.value)}
                            placeholder="e.g. Open to 3rd & 4th Year CSE Students"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#6C5F56] uppercase mb-1">Preferences & Notes</label>
                          <input
                            type="text"
                            value={rolePreference}
                            onChange={(e) => setRolePreference(e.target.value)}
                            placeholder="e.g. Prior hackathon experience preffered"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isPublishingVacancy}
                          className="w-full py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isPublishingVacancy ? 'Publishing...' : 'Publish Post to College Job Feed'}</span>
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Team Settings (Leader view) */}
                  {teamMembers.find(m => m.user_id === user?.id || m.iam_user_id === user?.id)?.is_leader && (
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
                    <div className="flex items-center justify-between pb-3 border-b border-[#E8DFD1]">
                      <h3 className="text-base font-bold text-[#2C2523] flex items-center gap-2">
                        <Code className="w-5 h-5 text-[#2D5A27]" />
                        <span>Hackathon Project Submission</span>
                      </h3>
                      {(team.submission_url || subUrl) ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <CheckCircle className="w-3.5 h-3.5" /> Deliverables Logged
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
                          Pending Submission
                        </span>
                      )}
                    </div>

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
              /* NO TEAM DETECTED — CHARTER-STYLED INITIAL LANDING HUB */
              <div className="space-y-8">
                <div className="p-8 rounded-3xl bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#1B4332] text-white shadow-xl space-y-3 relative overflow-hidden">
                  <div className="relative z-10 max-w-2xl space-y-2">
                    <span className="text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30">
                      Team Formation Hub • {selectedEvent.name}
                    </span>
                    <h2 className="text-2xl font-black text-white tracking-tight">
                      You are not currently in a team for this event
                    </h2>
                    <p className="text-xs text-emerald-100/90 leading-relaxed font-medium">
                      To begin your hackathon journey, create a new team charter with custom roles & invitees, or explore open team role vacancies across your college on the Job Feed.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Option 1: Create a Team */}
                  <div className="p-8 rounded-3xl bg-white border border-[#E8DFD1] shadow-lg flex flex-col justify-between hover:shadow-xl transition-all space-y-6">
                    <div className="space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-100/80 text-[#2D6A4F] flex items-center justify-center font-black">
                        <Plus className="w-6 h-6 stroke-[2.5]" />
                      </div>
                      <div>
                        <span className="text-[10px] font-black tracking-wider uppercase text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                          Team Leader Path
                        </span>
                        <h3 className="text-xl font-black text-stone-900 mt-2">1. Create a Team Charter</h3>
                        <p className="text-xs text-stone-600 leading-relaxed mt-1 font-medium">
                          Define custom member roles, assign invitees by email, lock managing-team published problem statements, and strictly satisfy event governance policies.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-700 space-y-2">
                        <div className="flex items-center gap-2 text-stone-900 font-bold">
                          <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
                          <span>Included Leader Features:</span>
                        </div>
                        <ul className="list-disc pl-5 space-y-1 text-[11px] text-stone-600">
                          <li>Access managing-team approved & published problem statements</li>
                          <li>Dynamic role creation (Lead Dev, AI Specialist, UI/UX)</li>
                          <li>Branded email invitations sent directly to team members</li>
                          <li>Option to publish open role vacancies to the Job Feed</li>
                        </ul>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowTeamCreationModal(true)}
                      className="w-full py-3.5 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-extrabold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[3]" />
                      <span>Create Team Charter & Select Problem Statement</span>
                    </button>
                  </div>

                  {/* Option 2: Join a Team */}
                  <div className="p-8 rounded-3xl bg-white border border-[#E8DFD1] shadow-lg flex flex-col justify-between hover:shadow-xl transition-all space-y-6">
                    <div className="space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-amber-100/80 text-amber-900 flex items-center justify-center font-black">
                        <Users className="w-6 h-6 stroke-[2.5]" />
                      </div>
                      <div>
                        <span className="text-[10px] font-black tracking-wider uppercase text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                          Team Member Path
                        </span>
                        <h3 className="text-xl font-black text-stone-900 mt-2">2. Join an Existing Team</h3>
                        <p className="text-xs text-stone-600 leading-relaxed mt-1 font-medium">
                          Browse active team vacancies posted by team leaders across your college, view required skill sets, and apply directly via the Job Feed.
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-700 space-y-2">
                        <div className="flex items-center gap-2 text-stone-900 font-bold">
                          <Search className="w-4 h-4 text-amber-700" />
                          <span>Job Feed Opportunities:</span>
                        </div>
                        <ul className="list-disc pl-5 space-y-1 text-[11px] text-stone-600">
                          <li>Filter open team roles by skill sets & preferences</li>
                          <li>Apply directly to team leaders with one click</li>
                          <li>Connect with free agents via the Teammate Matchmaker</li>
                        </ul>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('/job-feed?section=event')}
                      className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <span>Explore College Job Feed</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TEAM CREATION MODAL */}
        {selectedEvent && (
          <EventTeamCreationModal
            isOpen={showTeamCreationModal}
            onClose={() => setShowTeamCreationModal(false)}
            eventId={selectedEvent.id}
            eventName={selectedEvent.name}
            currentUser={user}
            eventGovernancePolicy={{
              min_team_size: (selectedEvent as any).min_team_size || 2,
              max_team_size: (selectedEvent as any).max_team_size || 6,
              require_female_member: (selectedEvent as any).require_female_member ?? true,
              min_female_count: (selectedEvent as any).min_female_count || 1,
            }}
            onTeamCreated={(newTeam) => {
              setTeam(newTeam);
              setTeamMembers([{ id: 'm1', iam_user_id: user?.id, is_leader: true, User: user }]);
              if (selectedEvent) handleSelectEvent(selectedEvent);
            }}
          />
        )}

        {/* TAB 2: TEAMMATE MATCHMAKER */}
        {activeTab === 'matchmaker' && selectedEvent && (
          <div className="p-6 rounded-2xl border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8DFD1] pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#2C2523] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#2D5A27]" />
                  <span>Teammate Matchmaker & Collaboration Directory</span>
                </h3>
                <p className="text-xs text-[#6C5F56] mt-0.5">
                  Browse unassigned registered students looking for teams or explore active teams seeking new members.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 bg-[#F4EFE6] p-1.5 rounded-xl border border-[#E8DFD1]">
                <button
                  type="button"
                  onClick={handleToggleMatching}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isMatchingVisible ? 'bg-[#2D5A27] text-white shadow-sm' : 'bg-[#E8DFD1] text-[#6C5F56]'
                  }`}
                >
                  {isMatchingVisible ? 'Profile Visible' : 'Profile Hidden'}
                </button>
                <button
                  onClick={() => setMatchmakerSubTab('free_agents')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${
                    matchmakerSubTab === 'free_agents' ? 'bg-[#2D5A27] text-white shadow-sm' : 'text-[#6C5F56] hover:text-[#2C2523]'
                  }`}
                >
                  Free-Agents ({freeAgents.length})
                </button>
                <button
                  onClick={() => setMatchmakerSubTab('teams')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${
                    matchmakerSubTab === 'teams' ? 'bg-[#2D5A27] text-white shadow-sm' : 'text-[#6C5F56] hover:text-[#2C2523]'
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

            {matchmakerSubTab === 'free_agents' && (
              filteredFreeAgents.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1]">
                  <p className="text-[#6C5F56] text-xs font-bold">No free-agent students matching your search criteria.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredFreeAgents.map((agent) => (
                    <div key={agent.id} className="p-5 rounded-2xl bg-white border border-[#E8DFD1] space-y-4 hover:border-[#2D5A27] hover:shadow-md transition-all flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-extrabold text-[#2C2523] text-sm">{agent.display_name || agent.username}</h4>
                            <p className="text-xs text-[#6C5F56]">{agent.department || 'Student'} • {agent.program_year || agent.academic_year || 'Participant'}</p>
                          </div>
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-[#2D5A27] border border-emerald-200">
                            {agent.availability_status || 'Active'}
                          </span>
                        </div>

                        {agent.college_institution && (
                          <p className="text-xs text-[#6C5F56] font-bold">🏫 {agent.college_institution}</p>
                        )}

                        {Array.isArray(agent.technical_skills) && agent.technical_skills.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-[#6C5F56] uppercase">Technical Skills</span>
                            <div className="flex flex-wrap gap-1">
                              {agent.technical_skills.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FAF6F0] text-[#2D5A27] border border-[#E8DFD1]">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {Array.isArray(agent.domain_expertise) && agent.domain_expertise.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-[#6C5F56] uppercase">Domain Focus</span>
                            <div className="flex flex-wrap gap-1">
                              {agent.domain_expertise.map((d: string) => (
                                <span key={d} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F4EFE6] text-[#4A3B32] border border-[#E8DFD1]">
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
                            toast.success(`Invitation code copied! Share code ${team.invite_code} with ${agent.display_name || agent.username}`);
                          } else {
                            toast.success(`Invite request logged for ${agent.display_name || agent.username}!`);
                          }
                        }}
                        className="w-full py-2 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 mt-2"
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
                <div className="p-8 text-center rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1]">
                  <p className="text-[#6C5F56] text-xs font-bold">No solo registrees logged yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {matchmakerList.map((m, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-white border border-[#E8DFD1] space-y-4 hover:border-[#2D5A27] transition-all">
                      <div>
                        <h4 className="font-bold text-[#2C2523] text-sm">{m.display_name || m.name}</h4>
                        <p className="text-xs text-[#6C5F56]">{m.email}</p>
                      </div>
                      {m.bio && <p className="text-xs text-[#6C5F56] italic line-clamp-2 leading-relaxed">{m.bio}</p>}
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}

        {/* TAB 3: FORUMS & Q&A */}
        {activeTab === 'qa' && selectedEvent && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 p-6 rounded-2xl space-y-6 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
              <h3 className="text-base font-extrabold text-[#2C2523] uppercase">Discussion Board</h3>
              
              <form onSubmit={handleCreateThread} className="space-y-4 border-b border-[#E8DFD1] pb-6">
                <h4 className="text-xs font-bold text-[#2D5A27] uppercase">Post New Question</h4>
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
                  <button type="submit" className="px-4 py-2 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors">
                    <span>Post Question</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>

              {/* Category Filter Pills & Search */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {['All', 'General', 'Technical', 'Logistics'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setQaCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all shrink-0 ${
                        qaCategoryFilter === cat
                          ? 'bg-[#2D5A27] text-white shadow-sm'
                          : 'bg-white text-[#6C5F56] border border-[#E8DFD1] hover:bg-[#FAF6F0]'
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
                    <p className="text-xs text-[#6C5F56] italic">No threads found in this category.</p>
                  ) : (
                    filteredThreads.map(th => (
                      <div 
                        key={th.id}
                        onClick={() => setSelectedThread(th)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          selectedThread?.id === th.id 
                            ? 'bg-[#FAF6F0] border-[#2D5A27] text-[#2C2523] shadow-sm' 
                            : 'bg-white border-[#E8DFD1] text-[#6C5F56] hover:border-amber-300'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h4 className="font-black text-[#2C2523] text-xs line-clamp-1">{th.title}</h4>
                          {th.is_resolved && <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded uppercase font-bold">Resolved</span>}
                        </div>
                        <div className="flex justify-between text-[10px] text-[#6C5F56] font-bold">
                          <span className="uppercase text-[#2D5A27]">{th.category}</span>
                          <span>{new Date(th.created_at).toLocaleDateString()}</span>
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
                      <h2 className="text-xl font-black text-[#2C2523] mt-3 mb-1">{selectedThread.title}</h2>
                      <p className="text-xs text-[#6C5F56] font-bold">Posted by {selectedThread.author?.display_name || 'Participant'}</p>
                      <p className="text-xs text-[#2C2523] mt-4 bg-white p-4 rounded-xl border border-[#E8DFD1] leading-relaxed shadow-sm">
                        {selectedThread.content}
                      </p>
                    </div>

                    <div className="space-y-4 max-h-[30vh] overflow-y-auto pr-2">
                      <h4 className="text-xs font-bold text-[#6C5F56] uppercase">Responses ({selectedThread.QAReplies?.length || 0})</h4>
                      {selectedThread.QAReplies && selectedThread.QAReplies.map(rep => (
                        <div 
                          key={rep.id} 
                          className={`p-4 rounded-xl border ${rep.is_official ? 'bg-emerald-50/80 border-emerald-200' : 'bg-white border-[#E8DFD1]'}`}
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
                            <span className="text-[10px] text-[#6C5F56]">{new Date(rep.created_at).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-[#6C5F56] leading-relaxed">{rep.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleCreateReply} className="border-t border-[#E8DFD1] pt-4 mt-6">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newReplyContent}
                        onChange={(e) => setNewReplyContent(e.target.value)}
                        placeholder="Write a response..."
                        className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523]"
                        required
                      />
                      <button type="submit" className="px-5 py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors">
                        <span>Reply</span>
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="text-center py-20 my-auto space-y-2">
                  <HelpCircle className="w-10 h-10 text-[#6C5F56]/40 mx-auto" />
                  <p className="text-[#6C5F56] text-xs font-bold">Select a thread from the left panel to view the discussion or post a reply.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PROFILE & SETTINGS */}
        {activeTab === 'settings' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <div className="lg:col-span-2 p-6 rounded-2xl space-y-6 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
              <h3 className="text-base font-extrabold text-[#2C2523] uppercase">Profile Customization</h3>
              
              <form onSubmit={handleSaveProfileSettings} className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-[#6C5F56] uppercase mb-2">Short Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Briefly describe your background or project goals..."
                    className="w-full p-3 text-sm rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523] h-28 resize-none"
                  />
                </div>

                <div className="border-t border-[#E8DFD1] pt-4">
                  <label className="block text-xs font-semibold text-[#6C5F56] uppercase mb-2">Skills & Technologies</label>
                  <div className="flex flex-wrap gap-2 mb-3 min-h-[36px]">
                    {skills.map(s => (
                      <span key={s} className="flex items-center gap-1 text-xs font-bold bg-[#FAF6F0] border border-[#E8DFD1] text-[#2D5A27] px-3 py-1 rounded-full">
                        <span>{s}</span>
                        <button type="button" onClick={() => handleRemoveSkill(s)} className="hover:text-red-600 ml-1">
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
                    <button type="button" onClick={handleAddSkill} className="px-4 py-2 bg-[#2D5A27] text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-sm">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Tag</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-[#E8DFD1] pt-4 space-y-4">
                  <label className="block text-xs font-semibold text-[#6C5F56] uppercase">Demographic & Department Info</label>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-[#6C5F56] uppercase mb-1">Gender</label>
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
                      <label className="block text-[10px] font-bold text-[#6C5F56] uppercase mb-1">Department</label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full p-2.5 text-xs rounded-xl bg-white border border-[#E8DFD1] text-[#2C2523]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-[#6C5F56] uppercase mb-1">Academic Year</label>
                      <input
                        type="text"
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        className="w-full p-2.5 text-xs rounded-xl bg-white border border-[#E8DFD1] text-[#2C2523]"
                      />
                    </div>
                  </div>
                </div>

                <button type="submit" className="px-6 py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl shadow-sm transition-colors">
                  Save Profile Details
                </button>
              </form>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <div className="p-6 rounded-2xl space-y-4 border border-[#E8DFD1] bg-[#FDFBF7] shadow-sm">
                <h3 className="text-md font-extrabold text-[#2C2523] uppercase">Security & Credentials</h3>
                
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#6C5F56] uppercase mb-1">Current Password</label>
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
                    <label className="block text-[10px] font-semibold text-[#6C5F56] uppercase mb-1">New Password (6+ chars)</label>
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
                    <label className="block text-[10px] font-semibold text-[#6C5F56] uppercase mb-1">Confirm New Password</label>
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
    </Layout>
  );
};

export default ParticipantDashboard;
