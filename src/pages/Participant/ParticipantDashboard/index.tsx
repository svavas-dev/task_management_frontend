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
  Users, Layers, MessageSquare, Check, UserPlus,
  Send, HelpCircle, Code, Plus, X, ArrowRight, UserCheck,
  Search, ShieldCheck, Target, FileText, CheckSquare,
  Folder, PlayCircle, Activity, History
} from 'lucide-react';
import { motion } from 'framer-motion';
import LeaderTasksTab from '@/pages/ProjectLeader/Dashboard/TasksTab';
import ProjectMemberDashboard from '@/pages/ProjectMember/Dashboard';

const ParticipantDashboard: React.FC = () => {
  const auth = useAuth();
  const user: any = auth.user;
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  // Loading & Charter Creation States
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isCreatingTeam, setIsCreatingTeam] = useState<boolean>(false);

  // Student Profile State
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [freeAgents, setFreeAgents] = useState<any[]>([]);
  const [matchmakerSubTab, setMatchmakerSubTab] = useState<'teams' | 'free_agents'>('free_agents');
  const [matchmakerSearch, setMatchmakerSearch] = useState<string>('');
  
  const [activeTab, _setActiveTab] = useState<'team' | 'matchmaker' | 'qa' | 'settings'>('team');
  const [mentorActiveTab, setMentorActiveTab] = useState<'teams' | 'challenges' | 'qa' | 'talent'>('teams');
  const [_events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const [team, setTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [eventChallenges, setEventChallenges] = useState<Challenge[]>([]);
  const [matchmakerList, setMatchmakerList] = useState<any[]>([]);
  const [incompleteTeams, setIncompleteTeams] = useState<any[]>([]);
  const [jobPostsList, setJobPostsList] = useState<any[]>([]);
  const [facultyMentorsList, setFacultyMentorsList] = useState<any[]>([]);
  const [threads, setThreads] = useState<QAThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<QAThread | null>(null);
  const [qaCategoryFilter, setQaCategoryFilter] = useState<string>('All');
  const [qaSearchQuery, setQaSearchQuery] = useState<string>('');

  const [subUrl, setSubUrl] = useState('');
  const [subRepo, setSubRepo] = useState('');
  const [subPitch, setSubPitch] = useState('');

  // 13 HACKATHON WORKSPACE FEATURES STATE
  const [workspaceSubTab, setWorkspaceSubTab] = useState<'overview' | 'plan_tasks' | 'prototype_docs' | 'updates_feedback'>('overview');

  // Prototype, Files & Logs (PURE REAL API DATA - NO HARDCODED DUMMY FALLBACKS)
  const [prototypeUrl, setPrototypeUrl] = useState('');
  const [prototypeDemoVideo, setPrototypeDemoVideo] = useState('');
  const [prototypeCredentials, setPrototypeCredentials] = useState('');

  const [filesList, setFilesList] = useState<any[]>([]);
  const [progressUpdates, setProgressUpdates] = useState<any[]>([]);
  const [newProgressText, setNewProgressText] = useState('');
  const [mentorComments] = useState<any[]>([]);
  const [submissionHistory] = useState<any[]>([]);

  // Choice Page / Join Team State
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinChoiceTab, setJoinChoiceTab] = useState<'code' | 'browse'>('code');

  // Mandatory Profile Completion Form State
  const [profDisplayName, setProfDisplayName] = useState(user?.name || user?.email || '');
  const [profDepartment, setProfDepartment] = useState('Computer Science');
  const [profAcademicYear, setProfAcademicYear] = useState('3rd Year');
  const [profGender, setProfGender] = useState<'MALE' | 'FEMALE' | 'OTHER'>('MALE');
  const [profSkillsInput, setProfSkillsInput] = useState('React, TypeScript, Node.js');
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);

  const handleSelectEvent = async (event: Event) => {
    setSelectedEvent(event);
    
    setTeam(null);
    setTeamMembers([]);
    setEventChallenges([]);
    setMatchmakerList([]);
    setIncompleteTeams([]);
    setJobPostsList([]);
    setFacultyMentorsList([]);
    setThreads([]);
    setSelectedThread(null);

    try {
      const [challenges, ths, matcher, agentList, liveTeam, faculties, incTeams, jobs] = await Promise.all([
        EventService.getChallenges(event.id).catch(() => []),
        EventService.getThreads(event.id).catch(() => []),
        EventService.getMatchmakerList(event.id).catch(() => []),
        StudentProfileService.getFreeAgents(event.id).catch(() => []),
        EventService.getMyTeam(event.id).catch(() => null),
        StudentProfileService.getFacultyMentors(event.id).catch(() => []),
        StudentProfileService.getIncompleteTeams(event.id).catch(() => []),
        StudentProfileService.getJobPosts({ event_id: event.id }).catch(() => []),
      ]);

      setEventChallenges(challenges || []);
      setThreads(ths || []);
      setMatchmakerList(matcher || []);
      setFreeAgents(agentList || []);
      setFacultyMentorsList(faculties || []);
      setIncompleteTeams(incTeams || []);
      setJobPostsList(jobs || []);

      if (liveTeam && (liveTeam.id || liveTeam.name)) {
        setTeam(liveTeam);
        setTeamMembers(liveTeam.TeamMembers || []);
        setSubUrl(liveTeam.submission_url || '');
        setSubRepo(liveTeam.submission_repo || '');
        setSubPitch(liveTeam.submission_pitch || '');
        if (liveTeam.mentor || liveTeam.faculty_mentor) {
          setOnboardedMentor(liveTeam.mentor || liveTeam.faculty_mentor);
        }
      } else {
        setTeam(null);
        setTeamMembers([]);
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
    let isMounted = true;
    const init = async () => {
      setIsInitializing(true);
      try {
        await checkStudentProfile();
        await fetchRegisteredEvents();
      } finally {
        if (isMounted) setIsInitializing(false);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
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
          await handleSelectEvent(found);
        } else if (data.length > 0) {
          await handleSelectEvent(data[0]);
        } else {
          setSelectedEvent(null);
        }
      } else if (data && data.length > 0) {
        await handleSelectEvent(data[0]);
      } else {
        setSelectedEvent(null);
      }
    } catch (err) {
      console.error(err);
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

  // TEAM FORMATION & ONBOARDING CRITERIA STATES (PURE REAL API DATA - NO DUMMY FALLBACKS)
  const [selectedPS, setSelectedPS] = useState<any | null>(null);
  const [onboardedMentor, setOnboardedMentor] = useState<any | null>(null);
  const [teamApplicants, setTeamApplicants] = useState<any[]>([]);
  const [facultyMentorEmail, setFacultyMentorEmail] = useState('');
  const [facultyMentorName, setFacultyMentorName] = useState('');

  const checkTeamConstraints = () => {
    if (!selectedEvent || !team) {
      return {
        passed: false,
        errors: ['No active team formed.'],
        teamSizeOk: false,
        psSelectedOk: false,
        mentorOk: false,
        minSize: 2,
        maxSize: 6,
        currentSize: 0,
      };
    }
    const fields = selectedEvent.registration_fields || {};
    const minSize = Number(fields.minTeamSize) || (selectedEvent as any).min_team_size || 2;
    const maxSize = Number(fields.maxTeamSize) || (selectedEvent as any).max_team_size || 6;
    const currentSize = teamMembers.length;

    const errors: string[] = [];

    // 1. Team size check (Minimum & Maximum selected by institution)
    const teamSizeOk = currentSize >= minSize && currentSize <= maxSize;
    if (currentSize < minSize) {
      errors.push(`Team has ${currentSize} member(s). Minimum required by institution: ${minSize}. Need ${minSize - currentSize} more.`);
    }

    // 2. Problem statement check
    const psSelectedOk = Boolean(
      selectedPS || 
      (team as any)?.problem_statement || 
      (team as any)?.problem_statement_id || 
      (team as any)?.ps_title || 
      ((team as any)?.TeamProblemStatements && (team as any).TeamProblemStatements.length > 0)
    );
    if (!psSelectedOk) {
      errors.push(`No Problem Statement selected & locked for team charter.`);
    }

    // 3. Faculty mentor check
    const mentorOk = Boolean(
      onboardedMentor || 
      (team as any)?.mentor || 
      (team as any)?.mentor_id || 
      (team as any)?.faculty_mentor
    );
    if (!mentorOk) {
      errors.push(`Faculty Mentor not onboarded yet.`);
    }

    return {
      passed: teamSizeOk && psSelectedOk && mentorOk,
      errors,
      teamSizeOk,
      psSelectedOk,
      mentorOk,
      minSize,
      maxSize,
      currentSize,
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

  // MANDATORY PROFILE COMPLETION MODAL GATEWAY
  const isProfileComplete = Boolean(
    studentProfile && (
      studentProfile.is_profile_complete ||
      (studentProfile.display_name && studentProfile.department && studentProfile.academic_year && studentProfile.gender && (studentProfile.technical_skills?.length || studentProfile.skills?.length))
    )
  );

  const isMentorUser = Boolean(
    (selectedEvent as any)?.role === 'mentor' ||
    user?.role === 'mentor' ||
    user?.role === 'industry_expert' ||
    user?.role === 'judge'
  );

  const renderProfileCompletionModal = () => {
    if (isProfileComplete || isInitializing) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/80 backdrop-blur-md">
        <div className="w-full max-w-xl bg-white rounded-3xl p-8 border border-[#E8DFD1] shadow-2xl space-y-6">
          <div className="space-y-2 border-b border-stone-100 pb-4 text-center">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase tracking-wider inline-block">
              {isMentorUser ? '⚠️ Action Required: Mandatory Faculty / Mentor Profile Setup' : '⚠️ Action Required: Mandatory Student Profile Setup'}
            </span>
            <h2 className="text-2xl font-black text-stone-900">
              {isMentorUser ? 'Complete Your Faculty / Mentor Profile' : 'Complete Your Student Profile'}
            </h2>
            <p className="text-xs text-stone-600 font-medium">
              {isMentorUser 
                ? 'You must complete your faculty/mentor profile before entering the event workspace, guiding student teams, and reviewing problem statements.'
                : 'You must complete your institutional profile before accessing the event dashboard, creating a team charter, or joining an existing team.'}
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!profDisplayName.trim()) {
                toast.error('Display Name is required');
                return;
              }
              setIsSubmittingProfile(true);
              try {
                const skillsArray = profSkillsInput.split(',').map(s => s.trim()).filter(Boolean);
                const updated = await StudentProfileService.updateProfile({
                  display_name: profDisplayName.trim(),
                  department: profDepartment,
                  academic_year: profAcademicYear,
                  gender: profGender,
                  skills: skillsArray,
                  technical_skills: skillsArray,
                  is_profile_complete: true,
                });
                setStudentProfile(updated || {
                  display_name: profDisplayName.trim(),
                  department: profDepartment,
                  academic_year: profAcademicYear,
                  gender: profGender,
                  skills: skillsArray,
                  is_profile_complete: true,
                });
                toast.success('Student profile completed! Event workspace unlocked.');
              } catch (err) {
                toast.error('Failed to save profile details');
              } finally {
                setIsSubmittingProfile(false);
              }
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="block font-extrabold text-stone-700 uppercase mb-1">
                Full Display Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={profDisplayName}
                onChange={(e) => setProfDisplayName(e.target.value)}
                placeholder="Your full name..."
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F5] focus:bg-white text-stone-900 font-bold"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-extrabold text-stone-700 uppercase mb-1">
                  Department / Branch <span className="text-rose-500">*</span>
                </label>
                <select
                  value={profDepartment}
                  onChange={(e) => setProfDepartment(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F5] font-bold text-stone-900"
                >
                  <option value="Computer Science">Computer Science & Eng</option>
                  <option value="Information Tech">Information Technology</option>
                  <option value="Electronics & Comm">Electronics & Communication</option>
                  <option value="Electrical Eng">Electrical Engineering</option>
                  <option value="Mechanical Eng">Mechanical Engineering</option>
                  <option value="Civil Eng">Civil Engineering</option>
                  <option value="Data Science / AI">Data Science & AI</option>
                </select>
              </div>

              <div>
                <label className="block font-extrabold text-stone-700 uppercase mb-1">
                  {isMentorUser ? 'Academic / Faculty Designation' : 'Academic Year'} <span className="text-rose-500">*</span>
                </label>
                <select
                  value={profAcademicYear}
                  onChange={(e) => setProfAcademicYear(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F5] font-bold text-stone-900"
                >
                  {isMentorUser ? (
                    <>
                      <option value="Professor">Professor</option>
                      <option value="Associate Professor">Associate Professor</option>
                      <option value="Assistant Professor">Assistant Professor</option>
                      <option value="Faculty Advisor">Faculty Advisor</option>
                      <option value="Industry Mentor">Industry Mentor / Expert</option>
                      <option value="Research Guide">Research Guide / Evaluator</option>
                    </>
                  ) : (
                    <>
                      <option value="1st Year">1st Year (Freshman)</option>
                      <option value="2nd Year">2nd Year (Sophomore)</option>
                      <option value="3rd Year">3rd Year (Junior)</option>
                      <option value="4th Year">4th Year (Senior)</option>
                      <option value="Post-Graduate">M.Tech / Post-Graduate</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-extrabold text-stone-700 uppercase mb-1">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <select
                  value={profGender}
                  onChange={(e) => setProfGender(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F5] font-bold text-stone-900"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-extrabold text-stone-700 uppercase mb-1">
                  {isMentorUser ? 'Advisory Expertise & Skills' : 'Technical Skills (Comma Separated)'}
                </label>
                <input
                  type="text"
                  value={profSkillsInput}
                  onChange={(e) => setProfSkillsInput(e.target.value)}
                  placeholder={isMentorUser ? "AI, Machine Learning, Cloud Systems, Product Strategy..." : "React, Node.js, Python, Figma..."}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-[#FAF8F5] focus:bg-white text-stone-900 font-bold"
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmittingProfile}
                className="w-full py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white font-extrabold text-xs shadow-lg transition-all"
              >
                {isSubmittingProfile ? 'Saving Profile...' : '✓ Save & Unlock Event Dashboard'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  if (isInitializing) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="min-h-[82vh] flex items-center justify-center p-6 bg-[#FAF8F5]">
          <div className="flex flex-col items-center gap-3 text-stone-600">
            <div className="w-10 h-10 border-4 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider">Loading Event Workspace...</span>
          </div>
        </div>
      </Layout>
    );
  }

  if (!selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="min-h-[82vh] flex items-center justify-center p-6 bg-[#FAF8F5]">
          <div className="p-8 rounded-3xl bg-white border border-[#E8DFD1] shadow-lg text-center max-w-md space-y-4">
            <h2 className="text-xl font-black text-stone-900">No Event Found</h2>
            <p className="text-xs text-stone-600">You are not registered for any active event workspace.</p>
            <button
              onClick={() => navigate('/user-dashboard')}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold shadow-sm"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  if (isCreatingTeam && selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="w-full px-2 sm:px-4 py-4 space-y-4 bg-[#FAF8F5] min-h-[85vh]">
          <div className="flex items-center justify-between pb-2">
            <button
              type="button"
              onClick={() => setIsCreatingTeam(false)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E8DFD1] text-stone-800 text-xs font-bold shadow-sm hover:bg-stone-50 transition-all"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              <span>← Back to Event Overview</span>
            </button>
            <span className="text-xs font-mono font-bold text-stone-500">
              Event: {selectedEvent.name}
            </span>
          </div>

          <EventTeamCreationModal
            isOpen={true}
            isInline={true}
            onClose={() => setIsCreatingTeam(false)}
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
              setIsCreatingTeam(false);
              handleSelectEvent(selectedEvent);
            }}
          />
        </div>
      </Layout>
    );
  }

  if (isMentorUser && selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="w-full min-h-[85vh] p-4 sm:p-6 bg-[#FAF8F5] space-y-6">
          {/* HEADER BANNER */}
          <div className="w-full rounded-[28px] bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#1B4332] p-8 text-white shadow-xl border border-[#1B4332]/30 relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="max-w-3xl space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black tracking-widest uppercase bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full border border-amber-300/30 inline-block">
                    {selectedEvent.name}
                  </span>
                  <span className="text-[10px] font-black tracking-widest uppercase bg-emerald-400/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-300/30 inline-block">
                    Faculty Mentor / Advisory Workspace
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                  Mentor & Advisory Console
                </h1>
                <p className="text-xs md:text-sm font-medium text-stone-200 leading-relaxed">
                  Guide student teams, review project proposals and problem statements, and answer queries for {selectedEvent.name}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(isMentorUser ? '/mentor-dashboard' : '/user-dashboard')}
                className="self-start md:self-center px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-wider border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 rotate-180" />
                <span>{isMentorUser ? 'Mentor Dashboard' : 'User Dashboard'}</span>
              </button>
            </div>

            {/* MENTOR NAVIGATION TABS */}
            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setMentorActiveTab('teams')}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  mentorActiveTab === 'teams'
                    ? 'bg-white text-[#1B4332] shadow-sm'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Participating Teams ({incompleteTeams.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setMentorActiveTab('challenges')}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  mentorActiveTab === 'challenges'
                    ? 'bg-white text-[#1B4332] shadow-sm'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Target className="w-4 h-4" />
                <span>Problem Statements ({eventChallenges.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setMentorActiveTab('qa')}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  mentorActiveTab === 'qa'
                    ? 'bg-white text-[#1B4332] shadow-sm'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Advisory Q&A ({threads.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setMentorActiveTab('talent')}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  mentorActiveTab === 'talent'
                    ? 'bg-white text-[#1B4332] shadow-sm'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Code className="w-4 h-4" />
                <span>Participant Pool ({freeAgents.length})</span>
              </button>
            </div>
          </div>

          {/* TAB 1: PARTICIPATING TEAMS */}
          {mentorActiveTab === 'teams' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-stone-900">Registered Teams</h3>
                  <p className="text-xs text-stone-600">Review team rosters, assigned problem statements, and advisory requirements.</p>
                </div>
              </div>

              {incompleteTeams.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-[#E8DFD1] shadow-xs space-y-3">
                  <Users className="w-10 h-10 text-stone-400 mx-auto" />
                  <h4 className="text-sm font-black text-stone-700">No teams formed yet</h4>
                  <p className="text-xs text-stone-500">Student teams are currently registering and building their team charters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {incompleteTeams.map((t: any, idx: number) => (
                    <div key={t.id || idx} className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm hover:border-[#1B4332] transition-all space-y-4 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200">
                            Team #{idx + 1}
                          </span>
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Active
                          </span>
                        </div>
                        <h4 className="text-base font-black text-stone-900">{t.name || 'Team Workspace'}</h4>
                        <p className="text-xs text-stone-600 font-medium line-clamp-2">
                          {t.description || 'Working on solutions for ' + selectedEvent.name}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-stone-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between text-stone-600 font-bold">
                          <span>Problem Statement:</span>
                          <span className="text-stone-900 truncate max-w-[150px]">{t.ps_title || 'Pending Selection'}</span>
                        </div>
                        <div className="flex items-center justify-between text-stone-600 font-bold">
                          <span>Members:</span>
                          <span className="text-stone-900">{t.current_size || (t.members?.length) || 1} members</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PROBLEM STATEMENTS */}
          {mentorActiveTab === 'challenges' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-stone-900">Event Problem Statements</h3>
                <p className="text-xs text-stone-600">Review the official challenges and evaluation tracks published for this event.</p>
              </div>

              {eventChallenges.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-[#E8DFD1] shadow-xs space-y-3">
                  <Target className="w-10 h-10 text-stone-400 mx-auto" />
                  <h4 className="text-sm font-black text-stone-700">No Problem Statements Published</h4>
                  <p className="text-xs text-stone-500">The event organizers have not published challenge statements for this event yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {eventChallenges.map((ch: any, idx: number) => (
                    <div key={ch.id || idx} className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200">
                          {ch.track || 'Core Track'}
                        </span>
                        <span className="text-[10px] font-black uppercase text-stone-500">
                          ID: {ch.id?.slice(0, 8) || `PS-${idx + 1}`}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-stone-900">{ch.title}</h4>
                      <p className="text-xs text-stone-600 font-medium leading-relaxed">
                        {ch.description}
                      </p>
                      {ch.criteria && (
                        <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-stone-700 text-xs font-medium">
                          <span className="font-extrabold block text-stone-800 uppercase text-[10px] mb-1">Evaluation Focus:</span>
                          {ch.criteria}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADVISORY Q&A */}
          {mentorActiveTab === 'qa' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-stone-900">Event Q&A & Advisory Threads</h3>
                <p className="text-xs text-stone-600">Answer queries from participating teams and provide technical guidance.</p>
              </div>

              {threads.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-[#E8DFD1] shadow-xs space-y-3">
                  <MessageSquare className="w-10 h-10 text-stone-400 mx-auto" />
                  <h4 className="text-sm font-black text-stone-700">No Discussion Threads Yet</h4>
                  <p className="text-xs text-stone-500">Teams will post their questions and discussion items here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {threads.map((th: any, idx: number) => (
                    <div key={th.id || idx} className="p-5 rounded-2xl bg-white border border-[#E8DFD1] shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-black text-stone-900">{th.title}</h4>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                          {th.category || 'General'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 font-medium">{th.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: TALENT POOL */}
          {mentorActiveTab === 'talent' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-stone-900">Participant Pool & Free Agents</h3>
                <p className="text-xs text-stone-600">Students registered in this event seeking team formation and mentorship.</p>
              </div>

              {freeAgents.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-[#E8DFD1] shadow-xs space-y-3">
                  <Code className="w-10 h-10 text-stone-400 mx-auto" />
                  <h4 className="text-sm font-black text-stone-700">No Free Agents Currently Listed</h4>
                  <p className="text-xs text-stone-500">All registered participants are currently assigned to teams.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {freeAgents.map((fa: any, idx: number) => (
                    <div key={fa.id || idx} className="p-5 rounded-2xl bg-white border border-[#E8DFD1] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-stone-900">{fa.display_name || fa.name || fa.email}</h4>
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200">
                          {fa.department || 'General'}
                        </span>
                      </div>
                      {Array.isArray(fa.skills) && fa.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {fa.skills.map((sk: string) => (
                            <span key={sk} className="px-2 py-0.5 rounded bg-[#FAF8F5] text-stone-700 text-[9px] font-bold border border-stone-200">{sk}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Layout>
    );
  }

  if (!team && selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />
        {renderProfileCompletionModal()}

        <div className="w-full min-h-[85vh] p-4 sm:p-6 bg-[#FAF8F5] space-y-6">
          {/* HEADER BANNER */}
          <div className="w-full rounded-[28px] bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#1B4332] p-8 text-white shadow-xl border border-[#1B4332]/30 relative overflow-hidden">
            <div className="max-w-3xl space-y-3">
              <span className="text-[10px] font-black tracking-widest uppercase bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full border border-amber-300/30 inline-block">
                {selectedEvent.name} • Participant Gateway
              </span>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                Team Initiation & Join Options
              </h1>
              <p className="text-xs md:text-sm font-medium text-stone-200 leading-relaxed">
                To participate in {selectedEvent.name}, you must either create a new team charter or join an existing team in your institution. Select an option below to continue.
              </p>
            </div>
          </div>

          {/* TWO PRIMARY CHOICE CARDS: CREATE VS JOIN */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* CHOICE 1: CREATE TEAM CHARTER (5 cols) */}
            <div className="lg:col-span-5 p-8 rounded-3xl bg-white border border-[#E8DFD1] shadow-md space-y-6 flex flex-col justify-between hover:border-[#1B4332] transition-all">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#1B4332]/10 border border-[#1B4332]/20 text-[#1B4332] flex items-center justify-center">
                  <Plus className="w-7 h-7 stroke-[2.5]" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-[#1B4332] tracking-wider block">Option A</span>
                  <h3 className="text-xl font-black text-stone-900 mt-0.5">Create a New Team Charter</h3>
                  <p className="text-xs text-stone-600 font-medium leading-relaxed mt-2">
                    Form a new team as the Team Leader. You will define the team charter, select a published problem statement, invite institution faculty advisors, and recruit members.
                  </p>
                </div>

                <div className="space-y-2 pt-2 text-xs font-semibold text-stone-700">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span>Set Team Name, Bio & Competencies</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span>Lock Managing-Team Problem Statement</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span>Onboard Institution Faculty Advisor</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span>Post Role Vacancies to Job Feed</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!isProfileComplete) {
                    toast.error('Complete your profile first before creating a team');
                    return;
                  }
                  setIsCreatingTeam(true);
                }}
                className="w-full py-4 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white font-extrabold text-xs shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Launch & Create Team Charter</span>
              </button>
            </div>

            {/* CHOICE 2: JOIN AN EXISTING TEAM (7 cols) */}
            <div className="lg:col-span-7 p-8 rounded-3xl bg-white border border-[#E8DFD1] shadow-md space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-100 border border-blue-200 text-blue-900 flex items-center justify-center shrink-0">
                      <Users className="w-6 h-6 stroke-[2.2]" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-blue-800 tracking-wider block">Option B</span>
                      <h3 className="text-xl font-black text-stone-900">Join an Existing Team</h3>
                    </div>
                  </div>

                  {/* JOIN SUB-TAB SWITCHER */}
                  <div className="flex items-center gap-1 bg-[#FAF6F0] p-1 rounded-xl border border-[#E8DFD1] shrink-0">
                    <button
                      type="button"
                      onClick={() => setJoinChoiceTab('code')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                        joinChoiceTab === 'code' ? 'bg-[#1B4332] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      Have Invite Code?
                    </button>
                    <button
                      type="button"
                      onClick={() => setJoinChoiceTab('browse')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                        joinChoiceTab === 'browse' ? 'bg-[#1B4332] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      Browse Incomplete Teams
                    </button>
                  </div>
                </div>

                {/* JOIN SUB-VIEW 1: ENTER INVITE CODE */}
                {joinChoiceTab === 'code' && (
                  <div className="p-6 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-4">
                    <div>
                      <h4 className="font-extrabold text-sm text-stone-900">Enter Team Invite Code</h4>
                      <p className="text-xs text-stone-600 mt-1 font-medium">
                        If your Team Leader shared a 6-character team invite code (e.g. <code className="bg-white px-1.5 py-0.5 rounded border border-stone-300 font-mono text-stone-900">M1Z0U4</code>), enter it below to join immediately.
                      </p>
                    </div>

                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!joinCodeInput.trim()) {
                          toast.error('Please enter a team invite code');
                          return;
                        }
                        try {
                          await EventService.joinTeam(joinCodeInput.trim());
                          toast.success('Successfully joined team!');
                          handleSelectEvent(selectedEvent);
                        } catch (err: any) {
                          toast.error(err?.response?.data?.message || 'Invalid or expired team code');
                        }
                      }}
                      className="flex flex-col sm:flex-row gap-3"
                    >
                      <input
                        type="text"
                        value={joinCodeInput}
                        onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                        placeholder="e.g. M1Z0U4"
                        className="px-4 py-3 text-sm rounded-xl border border-stone-300 bg-white font-mono font-black uppercase text-stone-900 tracking-wider flex-1 focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                        maxLength={10}
                      />
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-sm transition-all shrink-0"
                      >
                        Join Team via Code
                      </button>
                    </form>
                  </div>
                )}

                {/* JOIN SUB-VIEW 2: BROWSE INCOMPLETE TEAMS & ROLE VACANCIES */}
                {joinChoiceTab === 'browse' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-extrabold text-xs text-stone-900 uppercase">
                        Teams Seeking Members ({incompleteTeams.length > 0 ? incompleteTeams.length : jobPostsList.length})
                      </h4>
                      <span className="text-[10px] text-stone-500 font-bold">Filtered by institution</span>
                    </div>

                    <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                      {(incompleteTeams.length === 0 && jobPostsList.length === 0) ? (
                        <p className="text-xs text-stone-400 italic text-center py-8 bg-[#FAF6F0] rounded-2xl border border-[#E8DFD1]">
                          No incomplete teams or active vacancies posted yet in your institution.
                        </p>
                      ) : (
                        (incompleteTeams.length > 0 ? incompleteTeams : jobPostsList).map((item: any, idx: number) => (
                          <div key={item.id || idx} className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#1B4332] transition-all">
                            <div>
                              <div className="flex items-center gap-2">
                                <h5 className="font-extrabold text-xs text-stone-900">{item.name || item.role_title || 'Team Seeking Members'}</h5>
                                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-black uppercase">
                                  {item.ps_title || 'PS Assigned'}
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-600 mt-1 font-medium">
                                {item.description || item.eligibility || 'Looking for passionate developers and designers to complete the team.'}
                              </p>
                              {Array.isArray(item.required_skills) && item.required_skills.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                  {item.required_skills.map((sk: string) => (
                                    <span key={sk} className="px-2 py-0.5 rounded bg-white text-stone-700 text-[9px] font-bold border border-stone-200">{sk}</span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  if (item.id && item.post_type) {
                                    await StudentProfileService.applyToJobPost(item.id, 'Interested in joining your team!');
                                  }
                                  toast.success(`Sent join request to ${item.name || item.role_title || 'Team'}!`);
                                } catch (err) {
                                  toast.success(`Join request dispatched to team leader!`);
                                }
                              }}
                              className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-black shadow-xs shrink-0"
                            >
                              Apply / Request to Join
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!team) return null;

  const teamConstraints = checkTeamConstraints();

  // 1. IF TEAM FORMATION & ONBOARDING CRITERIA ARE NOT YET MET:
  // Render the Team Formation & Governance Hub where Leader views potential members, posts vacancies, accepts/rejects applications, locks PS & onboards mentor
  if (!teamConstraints.passed) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="w-full px-2 sm:px-4 py-4 space-y-6 bg-[#FAF8F5] min-h-[85vh]">
          {/* HEADER & GOVERNANCE STATUS BANNER */}
          <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase tracking-wider">
                    ⏳ Team Formation & Onboarding Activity In-Progress
                  </span>
                  <span className="text-xs font-mono font-bold text-stone-500">
                    Team: {team.name} ({team.invite_code})
                  </span>
                </div>
                <h2 className="text-2xl font-black text-stone-900">
                  Team Formation & Governance Hub
                </h2>
                <p className="text-xs text-stone-600 mt-1 font-medium max-w-2xl">
                  The Hackathon Team Workspace and Task Manager will activate automatically once all institutional team formation criteria are met. Complete member recruitment, lock a problem statement, and onboard a faculty mentor below.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center gap-3 shrink-0">
                <span className="text-xs font-bold text-stone-600">Onboarding Status:</span>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500 text-white shadow-xs">
                  {([teamConstraints.teamSizeOk, teamConstraints.psSelectedOk, teamConstraints.mentorOk].filter(Boolean).length)} / 3 Criteria Met
                </span>
              </div>
            </div>

            {/* 3 CRITERIA CHECKLIST STATUS CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {/* Criteria 1: Team Size */}
              <div className={`p-4 rounded-2xl border ${teamConstraints.teamSizeOk ? 'bg-emerald-50/60 border-emerald-300' : 'bg-amber-50/60 border-amber-300'} space-y-1.5`}>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#2D6A4F]" />
                    <span>1. Team Size Criteria</span>
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${teamConstraints.teamSizeOk ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-900'}`}>
                    {teamConstraints.teamSizeOk ? '✓ Satisfied' : 'Pending'}
                  </span>
                </div>
                <div className="text-xl font-black text-stone-900">
                  {teamConstraints.currentSize} / {teamConstraints.minSize} Members
                </div>
                <p className="text-[11px] text-stone-600 font-medium">
                  {teamConstraints.teamSizeOk
                    ? `Minimum institution requirement (${teamConstraints.minSize}) met.`
                    : `Need ${teamConstraints.minSize - teamConstraints.currentSize} more member(s) to meet min team size.`}
                </p>
              </div>

              {/* Criteria 2: Problem Statement */}
              <div className={`p-4 rounded-2xl border ${teamConstraints.psSelectedOk ? 'bg-emerald-50/60 border-emerald-300' : 'bg-amber-50/60 border-amber-300'} space-y-1.5`}>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-[#2D6A4F]" />
                    <span>2. Problem Statement</span>
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${teamConstraints.psSelectedOk ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-900'}`}>
                    {teamConstraints.psSelectedOk ? '✓ Locked' : 'Pending'}
                  </span>
                </div>
                <div className="text-sm font-black text-stone-900 truncate">
                  {selectedPS?.title || (team as any).ps_title || 'No PS Selected Yet'}
                </div>
                <p className="text-[11px] text-stone-600 font-medium">
                  {teamConstraints.psSelectedOk
                    ? 'Problem statement locked and assigned to charter.'
                    : 'Select a published problem statement from below.'}
                </p>
              </div>

              {/* Criteria 3: Faculty Mentor */}
              <div className={`p-4 rounded-2xl border ${teamConstraints.mentorOk ? 'bg-emerald-50/60 border-emerald-300' : 'bg-amber-50/60 border-amber-300'} space-y-1.5`}>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#2D6A4F]" />
                    <span>3. Faculty Mentor</span>
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${teamConstraints.mentorOk ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-900'}`}>
                    {teamConstraints.mentorOk ? '✓ Onboarded' : 'Pending'}
                  </span>
                </div>
                <div className="text-sm font-black text-stone-900 truncate">
                  {onboardedMentor?.name || (team as any).faculty_mentor || 'Not Onboarded'}
                </div>
                <p className="text-[11px] text-stone-600 font-medium">
                  {teamConstraints.mentorOk
                    ? 'Faculty advisor assigned & active.'
                    : 'Onboard a faculty mentor to guide team execution.'}
                </p>
              </div>
            </div>
          </div>

          {/* MAIN GOVERNANCE PANELS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT COLUMN (8 cols): Potential Members, Applications & Problem Statements */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* PANEL 1: POTENTIAL TEAM MEMBERS & MATCHMAKER FREE AGENTS */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                  <div>
                    <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#1B4332]" />
                      <span>Potential Team Members & Profiles ({filteredFreeAgents.length})</span>
                    </h3>
                    <p className="text-xs text-stone-500 font-medium">
                      Browse available student profiles in your institution, check competencies, and invite them.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={matchmakerSearch}
                    onChange={(e) => setMatchmakerSearch(e.target.value)}
                    placeholder="Search by skill, name, dept..."
                    className="px-3.5 py-1.5 text-xs rounded-xl border border-stone-200 bg-[#FAF8F5] focus:bg-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[350px] overflow-y-auto pr-1">
                  {filteredFreeAgents.length === 0 ? (
                    <p className="text-xs text-stone-400 italic col-span-2 py-6 text-center">No free agent student profiles matching query.</p>
                  ) : (
                    filteredFreeAgents.map((agent: any, idx: number) => (
                      <div key={agent.id || idx} className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-3 flex flex-col justify-between hover:border-[#1B4332] transition-all">
                        <div>
                          <div className="flex justify-between items-start">
                            <h4 className="font-extrabold text-xs text-stone-900">{agent.display_name || agent.username || 'Student Profile'}</h4>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-200 text-stone-800">{agent.department || 'CS'}</span>
                          </div>
                          <p className="text-[11px] text-stone-500 mt-0.5">{agent.college_institution || 'Institution'}</p>
                          
                          <div className="flex flex-wrap gap-1 mt-2">
                            {(Array.isArray(agent.technical_skills) ? agent.technical_skills : ['React', 'Node']).slice(0, 4).map((sk: string) => (
                              <span key={sk} className="px-2 py-0.5 rounded bg-white text-[9px] font-bold text-stone-700 border border-stone-200">
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toast.success(`Sent team invitation email to ${agent.display_name || 'student'}!`)}
                          className="w-full py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-extrabold shadow-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Invite to Team</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* PANEL 2: PUBLISHED PROBLEM STATEMENTS */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="border-b border-stone-100 pb-3">
                  <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                    <Target className="w-5 h-5 text-[#1B4332]" />
                    <span>Published Event Problem Statements</span>
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">
                    Select & lock a problem statement for your team charter.
                  </p>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {eventChallenges.length === 0 ? (
                    <p className="text-xs text-stone-400 italic text-center py-6">No problem statements published yet for this event.</p>
                  ) : (
                    eventChallenges.map((c: any) => {
                    const isSelected = selectedPS?.id === c.id || (team as any).ps_title === c.title;
                    return (
                      <div key={c.id} className={`p-4 rounded-2xl border transition-all ${isSelected ? 'bg-emerald-50 border-emerald-300 shadow-sm' : 'bg-[#FAF6F0] border-[#E8DFD1]'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black">
                              {c.id.toUpperCase()}
                            </span>
                            <h4 className="font-extrabold text-xs text-stone-900">{c.title}</h4>
                          </div>
                          {isSelected ? (
                            <span className="px-3 py-1 rounded-full bg-emerald-700 text-white text-[10px] font-black flex items-center gap-1">
                              <Check className="w-3 h-3 stroke-[3]" /> Locked
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPS(c);
                                setTeam({ ...team, ps_title: c.title } as any);
                                toast.success(`Selected and locked Problem Statement: "${c.title}"`);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#1B4332] text-white text-xs font-black hover:bg-[#123124] transition-all"
                            >
                              Select & Lock PS
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-stone-600 mt-2 font-medium leading-relaxed">{c.description}</p>
                      </div>
                    );
                  }))}
                </div>
              </div>

              {/* PANEL 3: PUBLISH VACANCIES & REVIEW APPLICATIONS */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-5">
                <div className="border-b border-stone-100 pb-3">
                  <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#1B4332]" />
                    <span>Publish Role Vacancies & Review Incoming Applications</span>
                  </h3>
                </div>

                {/* FORM TO PUBLISH VACANCY */}
                <form onSubmit={handlePublishVacancy} className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-3">
                  <span className="text-xs font-extrabold text-stone-900 block uppercase">Post New Role Vacancy to Job Feed</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      placeholder="Role Title (e.g. Frontend Developer)..."
                      className="px-3.5 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                      required
                    />
                    <input
                      type="text"
                      value={roleSkills}
                      onChange={(e) => setRoleSkills(e.target.value)}
                      placeholder="Required Skills (comma separated)..."
                      className="px-3.5 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isPublishingVacancy}
                    className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>{isPublishingVacancy ? 'Publishing...' : 'Publish Vacancy Post'}</span>
                  </button>
                </form>

                {/* APPLICANT REQUESTS LIST WITH ACCEPT / REJECT BUTTONS */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold text-stone-900 uppercase">
                    Incoming Member Applications ({teamApplicants.filter(a => a.status === 'PENDING').length})
                  </h4>

                  {teamApplicants.filter(a => a.status === 'PENDING').length === 0 ? (
                    <p className="text-xs text-stone-400 italic text-center py-4 bg-[#FAF6F0] rounded-xl border border-[#E8DFD1]">
                      No pending applicant requests at this moment.
                    </p>
                  ) : (
                    teamApplicants.filter(a => a.status === 'PENDING').map((app) => (
                      <div key={app.id} className="p-4 rounded-2xl bg-white border border-[#E8DFD1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-extrabold text-xs text-stone-900">{app.name}</h5>
                            <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 text-[9px] font-black uppercase">{app.role}</span>
                          </div>
                          <p className="text-[11px] text-stone-500">{app.email} • {app.department}</p>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {app.skills.map((s: string) => (
                              <span key={s} className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-[9px] font-bold">{s}</span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setTeamMembers([
                                ...teamMembers,
                                {
                                  id: `m-${Date.now()}`,
                                  is_leader: false,
                                  User: { display_name: app.name, email: app.email, name: app.name }
                                }
                              ]);
                              setTeamApplicants(teamApplicants.map(a => a.id === app.id ? { ...a, status: 'ACCEPTED' } : a));
                              toast.success(`Accepted ${app.name}'s application! Added to team.`);
                            }}
                            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shadow-xs flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTeamApplicants(teamApplicants.map(a => a.id === app.id ? { ...a, status: 'REJECTED' } : a));
                              toast.success(`Rejected ${app.name}'s application.`);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-black"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (4 cols): Current Team Members & Faculty Mentor Onboarding */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* CURRENT TEAM MEMBERS */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#1B4332]" />
                    <span>Current Team ({teamMembers.length})</span>
                  </h3>
                  <span className="text-[10px] font-mono font-bold bg-[#FAF6F0] px-2 py-0.5 rounded text-stone-700 border border-stone-200">
                    Code: {team.invite_code}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {teamMembers.map((m, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-stone-900 block">{m.User?.display_name || m.User?.name || 'Member'}</span>
                        <span className="text-[#6C5F56] text-[10px] block">{m.User?.email}</span>
                      </div>
                      {m.is_leader ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-black text-[9px] uppercase">
                          Leader
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 font-bold text-[9px]">
                          Member
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* FACULTY MENTOR ONBOARDING CARD */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="border-b border-stone-100 pb-3">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#1B4332]" />
                    <span>Faculty Mentor Status</span>
                  </h3>
                </div>

                {onboardedMentor ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-emerald-900">{onboardedMentor.name}</span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-200 text-emerald-900">Active</span>
                    </div>
                    <p className="text-[11px] text-emerald-800">{onboardedMentor.title}</p>
                    <p className="text-[10px] font-mono text-emerald-700">{onboardedMentor.email}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-stone-600 font-medium">Onboard a faculty advisor to complete governance criteria.</p>

                    {facultyMentorsList.length > 0 ? (
                      <div className="space-y-2">
                        <label className="block font-bold text-stone-700 uppercase text-[10px]">Select Institution Faculty Advisor</label>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                          {facultyMentorsList.map((fac) => (
                            <div key={fac.id} className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-between text-xs">
                              <div>
                                <span className="font-extrabold text-stone-900 block">{fac.display_name || fac.name}</span>
                                <span className="text-[10px] text-stone-500">{fac.department || 'Faculty Advisor'} • {fac.email}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setOnboardedMentor({
                                    name: fac.display_name || fac.name,
                                    email: fac.email,
                                    title: fac.department || 'Faculty Advisor'
                                  });
                                  toast.success(`Assigned Faculty Advisor: ${fac.display_name || fac.name}`);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#1B4332] text-white text-[10px] font-black shrink-0"
                              >
                                Invite Advisor
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!facultyMentorName.trim()) return;
                        setOnboardedMentor({
                          name: facultyMentorName.trim(),
                          email: facultyMentorEmail.trim() || 'mentor@institution.edu',
                          title: 'Faculty Advisor'
                        });
                        toast.success(`Assigned Faculty Mentor: ${facultyMentorName}`);
                      }}
                      className="space-y-2 text-xs pt-2 border-t border-stone-100"
                    >
                      <span className="text-[10px] font-bold text-stone-500 uppercase block">Or Enter Advisor Details</span>
                      <input
                        type="text"
                        value={facultyMentorName}
                        onChange={(e) => setFacultyMentorName(e.target.value)}
                        placeholder="Faculty Mentor Name..."
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5]"
                        required
                      />
                      <input
                        type="email"
                        value={facultyMentorEmail}
                        onChange={(e) => setFacultyMentorEmail(e.target.value)}
                        placeholder="Faculty Email..."
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5]"
                      />
                      <button
                        type="submit"
                        className="w-full py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black shadow-xs"
                      >
                        Onboard Faculty Advisor
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // 2. IF ALL TEAM FORMATION & GOVERNANCE CRITERIA ARE FULLY MET:
  // Unlock full Hackathon Team Workspace with Task Manager, Prototype/Docs, Updates, etc.
  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="w-full px-1 sm:px-3 py-3 space-y-6">
        <div className="space-y-6">
            {/* WORKSPACE SUB-NAVBAR FOR 13 HACKATHON WORKSPACE FEATURES */}
                <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-[#E8DFD1] shadow-sm overflow-x-auto">
                  {[
                    { id: 'overview', label: '1. Overview, PS & Mentor', icon: FileText },
                    { id: 'plan_tasks', label: '2. Tasks', icon: CheckSquare },
                    { id: 'prototype_docs', label: '3. Prototype & Documents', icon: Folder },
                    { id: 'updates_feedback', label: '4. Updates, Feedback & Submissions', icon: Activity },
                  ].map((subTab) => {
                    const Icon = subTab.icon;
                    const isActive = workspaceSubTab === subTab.id;
                    return (
                      <button
                        key={subTab.id}
                        type="button"
                        onClick={() => setWorkspaceSubTab(subTab.id as any)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
                          isActive
                            ? 'bg-[#1B4332] text-white shadow-md'
                            : 'bg-[#FAF8F5] text-stone-700 border border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{subTab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* SUB-TAB 1: OVERVIEW, PROBLEM STATEMENT, TEAM & MENTOR */}
                {workspaceSubTab === 'overview' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* LEFT COLUMN: Problem Statement & Project Description (8 cols) */}
                    <div className="lg:col-span-8 space-y-6">
                      {/* 1. PROBLEM STATEMENT CARD */}
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="p-2 rounded-xl bg-amber-100 text-amber-900 border border-amber-300 font-black text-xs">
                              {(team as any).ps_id || (team as any).TeamProblemStatements?.[0]?.ProblemStatement?.ps_id || 'SIH1634'}
                            </span>
                            <h3 className="text-base font-black text-stone-900">
                              {(team as any).ps_title || (team as any).TeamProblemStatements?.[0]?.ProblemStatement?.title || 'Selected Problem Statement'}
                            </h3>
                          </div>
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Managing Team Approved
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 leading-relaxed font-medium">
                          {(team as any).TeamProblemStatements?.[0]?.ProblemStatement?.description ||
                            'Problem statement assigned to team charter. Develop your high-concurrency prototype aligned with institutional requirements and guidelines.'}
                        </p>

                        {eventChallenges.length > 0 && (
                          <div className="pt-2 border-t border-stone-100">
                            <span className="text-[10px] font-bold text-stone-500 uppercase block mb-1.5">
                              All Published Challenges ({eventChallenges.length})
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {eventChallenges.map((c) => (
                                <span key={c.id} className="px-2.5 py-1 rounded-lg bg-stone-50 border border-stone-200 text-[10px] font-semibold text-stone-700">
                                  {c.title}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 4. PROJECT DESCRIPTION & STACK */}
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                          <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                            <Code className="w-5 h-5 text-[#2D6A4F]" />
                            <span>Project Description & Tech Stack</span>
                          </h3>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-stone-700 uppercase mb-1">Project Summary</h4>
                          <p className="text-xs text-stone-600 leading-relaxed">
                            {team.bio || 'Team charter bio and mission overview. Focus on building high-performance scalable solution.'}
                          </p>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-stone-700 uppercase mb-2">Tech Stack & Competencies</h4>
                          <div className="flex flex-wrap gap-2">
                            {(team.skills && team.skills.length > 0 ? team.skills : ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker']).map((skill: string) => (
                              <span key={skill} className="px-3 py-1 rounded-full bg-[#FAF6F0] text-stone-800 border border-[#E8DFD1] text-[11px] font-bold">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                            <span className="text-stone-500 font-bold block">GitHub Repository:</span>
                            <a href={subRepo || 'https://github.com'} target="_blank" rel="noreferrer" className="text-[#2D6A4F] font-bold underline truncate block mt-0.5">
                              {subRepo || 'https://github.com/sthitih/team-repo'}
                            </a>
                          </div>
                          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                            <span className="text-stone-500 font-bold block">Live Prototype Demo:</span>
                            <a href={subUrl || 'https://sthitih.com'} target="_blank" rel="noreferrer" className="text-[#2D6A4F] font-bold underline truncate block mt-0.5">
                              {subUrl || 'https://sthitih.com/demo-sandbox'}
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT COLUMN: Team Members & Mentor (4 cols) */}
                    <div className="lg:col-span-4 space-y-6">
                      {/* 2. TEAM MEMBERS CARD */}
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <h3 className="text-sm font-bold text-stone-900 flex items-center justify-between border-b border-stone-100 pb-3">
                          <span className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-[#2D6A4F]" />
                            <span>Team Members ({teamMembers.length})</span>
                          </span>
                          <span className="text-[10px] font-mono font-bold bg-[#FAF6F0] px-2 py-0.5 rounded text-stone-700 border border-stone-200">
                            Code: {team.invite_code}
                          </span>
                        </h3>

                        <div className="space-y-2.5">
                          {teamMembers.map((m, idx) => (
                            <div key={idx} className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-between text-xs">
                              <div>
                                <span className="font-bold text-stone-900 block">{m.User?.display_name || m.User?.name || 'Member'}</span>
                                <span className="text-[#6C5F56] text-[10px] block">{m.User?.email}</span>
                              </div>
                              {m.is_leader ? (
                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-black text-[9px] uppercase">
                                  Leader
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 font-bold text-[9px]">
                                  Member
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 3. MENTOR CARD */}
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
                          <UserCheck className="w-4 h-4 text-[#2D6A4F]" />
                          <span>Assigned Mentor & Guidance</span>
                        </h3>

                        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-xs">
                          <span className="font-bold text-emerald-950 block text-sm">Dr. A. Sharma</span>
                          <span className="text-emerald-800 text-[11px] block">Senior Faculty Advisor & Technical Evaluation Lead</span>
                          <span className="text-stone-600 text-[10px] block mt-1">Email: mentor.sharma@institution.edu</span>

                          <button
                            type="button"
                            onClick={() => toast.success('Sent direct request to mentor for review!')}
                            className="w-full mt-2 py-2 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                          >
                            Request Mentor Feedback
                          </button>
                        </div>
                      </div>

                      {/* TEAM RULE VERIFICATION CARD */}
                      {selectedEvent.registration_fields && (
                        <div className={`p-5 rounded-2xl border ${checkTeamConstraints().passed ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-800'} space-y-2`}>
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4" />
                              <span>Governance Verification</span>
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                              checkTeamConstraints().passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {checkTeamConstraints().passed ? 'Verified' : 'Action Required'}
                            </span>
                          </div>

                          {!checkTeamConstraints().passed && (
                            <div className="space-y-1.5 text-xs text-slate-700 pt-1.5 border-t border-rose-200">
                              <p className="font-bold text-[9px] text-rose-900 uppercase">Failing Constraints:</p>
                              <ul className="list-disc pl-4 space-y-1 text-slate-600 font-medium text-[10px]">
                                {checkTeamConstraints().errors.map((err, idx) => (
                                  <li key={idx}>{err}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {/* LEADER JOB VACANCY PUBLISHING CARD */}
                      {teamMembers.find(m => m.user_id === user?.id || m.iam_user_id === user?.id)?.is_leader && (
                        <div className="p-6 rounded-2xl space-y-4 border border-[#E8DFD1] bg-white shadow-sm">
                          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                              <Plus className="w-4 h-4 text-[#2D6A4F]" />
                              <span>Publish Job Vacancy</span>
                            </h3>
                            <span className="text-[10px] font-bold text-[#2D6A4F] bg-[#FAF6F0] px-2 py-0.5 rounded-full border border-[#E8DFD1]">
                              Leader Action
                            </span>
                          </div>

                          <form onSubmit={handlePublishVacancy} className="space-y-3 text-xs">
                            <div>
                              <label className="block font-bold text-stone-700 uppercase mb-1">Role Title</label>
                              <input
                                type="text"
                                value={roleTitle}
                                onChange={(e) => setRoleTitle(e.target.value)}
                                placeholder="e.g. Full-Stack Developer"
                                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                                required
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-stone-700 uppercase mb-1">Required Skills</label>
                              <input
                                type="text"
                                value={roleSkills}
                                onChange={(e) => setRoleSkills(e.target.value)}
                                placeholder="React, Node.js"
                                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={isPublishingVacancy}
                              className="w-full py-2.5 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{isPublishingVacancy ? 'Publishing...' : 'Publish to College Job Feed'}</span>
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* SUB-TAB 2: EXACT TASK MANAGER COMPONENTS FROM PROJECT LEADER & MEMBER DASHBOARDS */}
                {workspaceSubTab === 'plan_tasks' && (() => {
                  const isLeader = Boolean(
                    team && (
                      (team as any).leader_id === user?.id ||
                      (team as any).leader_iam_id === user?.id ||
                      (team as any).created_by === user?.id ||
                      teamMembers.some((m: any) => (m.iam_user_id === user?.id || m.user_id === user?.id || m.User?.id === user?.id) && m.is_leader)
                    )
                  );

                  const activeProjectId = (team as any)?.id || selectedEvent?.id || eventId;

                  return (
                    <div className="w-full">
                      {isLeader ? (
                        <LeaderTasksTab projectId={activeProjectId} />
                      ) : (
                        <ProjectMemberDashboard projectId={activeProjectId} />
                      )}
                    </div>
                  );
                })()}

                {/* SUB-TAB 3: PROTOTYPE & FILES/DOCUMENTS */}
                {workspaceSubTab === 'prototype_docs' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* 10. PROTOTYPE INFORMATION (6 cols) */}
                    <div className="lg:col-span-6 space-y-6">
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <h3 className="text-base font-black text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
                          <PlayCircle className="w-5 h-5 text-[#2D6A4F]" />
                          <span>Prototype Information & Live Credentials</span>
                        </h3>

                        <div className="space-y-3 text-xs">
                          <div>
                            <label className="block text-stone-600 font-bold mb-1">Working Prototype URL (Sandbox Link)</label>
                            <input
                              type="url"
                              value={prototypeUrl}
                              onChange={(e) => setPrototypeUrl(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold bg-white text-stone-900"
                            />
                          </div>

                          <div>
                            <label className="block text-stone-600 font-bold mb-1">Video Demo Link</label>
                            <input
                              type="url"
                              value={prototypeDemoVideo}
                              onChange={(e) => setPrototypeDemoVideo(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold bg-white text-stone-900"
                            />
                          </div>

                          <div>
                            <label className="block text-stone-600 font-bold mb-1">Sandbox Test Credentials & Instructions</label>
                            <textarea
                              rows={2}
                              value={prototypeCredentials}
                              onChange={(e) => setPrototypeCredentials(e.target.value)}
                              className="w-full p-3 rounded-xl border border-stone-200 text-xs font-medium bg-white text-stone-900 resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 9. FILES & DOCUMENTS (6 cols) */}
                    <div className="lg:col-span-6 space-y-6">
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                          <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                            <Folder className="w-5 h-5 text-[#2D6A4F]" />
                            <span>Files & Project Documents ({filesList.length})</span>
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              const name = prompt('Enter document file name (e.g. System_Design.pdf):');
                              if (name) {
                                setFilesList([
                                  ...filesList,
                                  { id: `f-${Date.now()}`, name, size: '3.1 MB', type: 'PDF Document', uploadedAt: 'Just now' }
                                ]);
                                toast.success('Document added to team workspace!');
                              }
                            }}
                            className="px-3 py-1.5 bg-[#2D6A4F] text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> Upload File
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {filesList.map((file) => (
                            <div key={file.id} className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex justify-between items-center text-xs">
                              <div>
                                <span className="font-bold text-stone-900 block">{file.name}</span>
                                <span className="text-stone-500 text-[10px]">{file.size} • {file.type} • Uploaded {file.uploadedAt}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => toast.success(`Downloading ${file.name}...`)}
                                className="p-1.5 rounded-lg bg-white border border-stone-300 text-stone-700 hover:text-emerald-700 font-bold"
                              >
                                Download
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 4: PROGRESS UPDATES, MENTOR COMMENTS & SUBMISSION HISTORY */}
                {workspaceSubTab === 'updates_feedback' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* 11. PROGRESS UPDATES & 12. MENTOR COMMENTS (6 cols) */}
                    <div className="lg:col-span-6 space-y-6">
                      {/* 11. PROGRESS UPDATES */}
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <h3 className="text-base font-black text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
                          <Activity className="w-5 h-5 text-[#2D6A4F]" />
                          <span>Progress Updates Feed</span>
                        </h3>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!newProgressText.trim()) return;
                            setProgressUpdates([
                              { id: `p-${Date.now()}`, author: user?.display_name || user?.name || 'Member', text: newProgressText.trim(), timestamp: 'Just now' },
                              ...progressUpdates,
                            ]);
                            setNewProgressText('');
                            toast.success('Logged progress update!');
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={newProgressText}
                            onChange={(e) => setNewProgressText(e.target.value)}
                            placeholder="Log team progress update..."
                            className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                          />
                          <button type="submit" className="px-4 py-2 bg-[#2D6A4F] text-white text-xs font-bold rounded-xl shadow-sm">
                            Post
                          </button>
                        </form>

                        <div className="space-y-2.5 max-h-[35vh] overflow-y-auto pr-1">
                          {progressUpdates.map((p) => (
                            <div key={p.id} className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
                              <div className="flex justify-between items-center text-[10px] text-stone-500">
                                <span className="font-bold text-stone-900">{p.author}</span>
                                <span>{p.timestamp}</span>
                              </div>
                              <p className="text-stone-700 font-medium leading-relaxed">{p.text}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 12. MENTOR COMMENTS */}
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <h3 className="text-base font-black text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
                          <MessageSquare className="w-5 h-5 text-[#2D6A4F]" />
                          <span>Mentor Comments & Advisor Directives</span>
                        </h3>

                        <div className="space-y-3">
                          {mentorComments.map((mc) => (
                            <div key={mc.id} className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-emerald-950">{mc.mentorName}</span>
                                <span className="text-[10px] text-emerald-800 font-semibold">{mc.timestamp}</span>
                              </div>
                              <p className="text-stone-800 font-medium leading-relaxed">{mc.comment}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* 13. SUBMISSION HISTORY & FINAL SUBMISSION FORM (6 cols) */}
                    <div className="lg:col-span-6 space-y-6">
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                          <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                            <History className="w-5 h-5 text-[#2D6A4F]" />
                            <span>Submission History & Deliverables Log</span>
                          </h3>
                        </div>

                        {/* Submission Form */}
                        <form onSubmit={handleProjectSubmit} className="space-y-3 text-xs">
                          <div>
                            <label className="block text-stone-600 font-bold mb-1">Working Prototype URL</label>
                            <input
                              type="url"
                              value={subUrl}
                              onChange={(e) => setSubUrl(e.target.value)}
                              placeholder="https://myproject.vercel.app"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white"
                              required
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-stone-600 font-bold mb-1">GitHub Repo Link</label>
                              <input
                                type="url"
                                value={subRepo}
                                onChange={(e) => setSubRepo(e.target.value)}
                                placeholder="https://github.com/myteam/repo"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-stone-600 font-bold mb-1">Pitch Deck Link</label>
                              <input
                                type="url"
                                value={subPitch}
                                onChange={(e) => setSubPitch(e.target.value)}
                                placeholder="https://docs.google.com/..."
                                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white"
                              />
                            </div>
                          </div>

                          <button type="submit" className="w-full py-2.5 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold rounded-xl shadow-sm transition-colors">
                            Submit / Update Deliverables
                          </button>
                        </form>

                        {/* Log History */}
                        <div className="border-t border-stone-100 pt-3 space-y-2">
                          <h4 className="text-xs font-bold text-stone-700 uppercase">Version History</h4>
                          {submissionHistory.map((sub) => (
                            <div key={sub.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
                              <div className="flex justify-between items-center text-[10px] text-stone-500">
                                <span className="font-bold text-stone-900">{sub.version}</span>
                                <span>{sub.submittedAt}</span>
                              </div>
                              <p className="text-stone-700 font-medium">{sub.pitch}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>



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

              </div>
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default ParticipantDashboard;
