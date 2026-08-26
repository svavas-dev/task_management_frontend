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
  Users, Layers, MessageSquare, Check,
  Send, HelpCircle, Code, Plus, X, ArrowRight, UserCheck,
  Search, ShieldCheck, Target, Award, Calendar, FileText, CheckSquare,
  Folder, PlayCircle, Activity, History
} from 'lucide-react';
import { motion } from 'framer-motion';

const ParticipantDashboard: React.FC = () => {
  const auth = useAuth();
  const user: any = auth.user;
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  // Loading & Charter Creation States
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isCreatingTeam, setIsCreatingTeam] = useState<boolean>(false);

  // Student Profile State
  const [_studentProfile, setStudentProfile] = useState<any>(null);
  const [freeAgents, setFreeAgents] = useState<any[]>([]);
  const [matchmakerSubTab, setMatchmakerSubTab] = useState<'teams' | 'free_agents'>('free_agents');
  const [matchmakerSearch, setMatchmakerSearch] = useState<string>('');
  
  const [activeTab, _setActiveTab] = useState<'team' | 'matchmaker' | 'qa' | 'settings'>('team');
  const [_events, setEvents] = useState<Event[]>([]);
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

  // 13 HACKATHON WORKSPACE FEATURES STATE
  const [workspaceSubTab, setWorkspaceSubTab] = useState<'overview' | 'plan_tasks' | 'prototype_docs' | 'updates_feedback'>('overview');

  // Tasks & Role-Based Dashboard State
  const [taskFilterStatus, setTaskFilterStatus] = useState<string>('all');
  const [taskViewMode, setTaskViewMode] = useState<'board' | 'list' | 'table'>('board');
  const [memberTaskView, setMemberTaskView] = useState<'my' | 'all'>('my');
  const [showTaskCreateModal, setShowTaskCreateModal] = useState<boolean>(false);
  const [selectedTaskForModal, setSelectedTaskForModal] = useState<any | null>(null);
  const [taskModalType, setTaskModalType] = useState<'detail' | 'submit' | 'blocker' | null>(null);
  const [taskSubmitUrl, setTaskSubmitUrl] = useState<string>('');
  const [taskSubmitNotes, setTaskSubmitNotes] = useState<string>('');
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newTaskMilestone, setNewTaskMilestone] = useState<string>('Phase 1');

  const [taskList, setTaskList] = useState<any[]>([
    { id: 't1', title: 'System Architecture & Database Schema', status: 'completed', assignee: 'Team Leader', priority: 'High', milestone: 'Phase 1', subtasks: [{ id: 'st1', title: 'ER Diagram', done: true }, { id: 'st2', title: 'Migrations Script', done: true }] },
    { id: 't3', title: 'UI/UX Prototype & Component Design', status: 'in_progress', assignee: 'UI/UX Lead', priority: 'Medium', milestone: 'Phase 2', subtasks: [{ id: 'st3', title: 'Figma Mockups', done: true }, { id: 'st4', title: 'Responsive Testing', done: false }] },
    { id: 't2', title: 'API Integration & Auth Layer', status: 'under_review', assignee: 'Lead Dev', priority: 'High', milestone: 'Phase 2', subtasks: [{ id: 'st5', title: 'JWT Middleware', done: true }, { id: 'st6', title: 'Swagger Docs', done: true }] },
    { id: 't4', title: 'Final Pitch Deck & Video Demo', status: 'to_do', assignee: 'All Members', priority: 'Low', milestone: 'Phase 3', subtasks: [{ id: 'st7', title: 'Slide Outline', done: false }] },
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');

  // Prototype, Files & Logs
  const [prototypeUrl, setPrototypeUrl] = useState('https://sthitih.com/demo-sandbox');
  const [prototypeDemoVideo, setPrototypeDemoVideo] = useState('https://youtube.com/watch?v=demo');
  const [prototypeCredentials, setPrototypeCredentials] = useState('Demo Account: demo@sthitih.com / Pass: demo123');

  const [filesList, setFilesList] = useState<any[]>([
    { id: 'f1', name: 'Project_Architecture_V1.pdf', size: '2.4 MB', type: 'PDF Document', uploadedAt: '2 hours ago' },
    { id: 'f2', name: 'Hackathon_Pitch_Deck.pdf', size: '5.1 MB', type: 'PDF Presentation', uploadedAt: '1 day ago' },
  ]);

  const [progressUpdates, setProgressUpdates] = useState<any[]>([
    { id: 'p1', author: 'Team Leader', text: 'Completed team charter setup, locked problem statement, and dispatched role invitations.', timestamp: '3 hours ago' },
    { id: 'p2', author: 'Lead Dev', text: 'Configured API endpoints and multi-tenant database models.', timestamp: '1 hour ago' },
  ]);
  const [newProgressText, setNewProgressText] = useState('');

  const [mentorComments] = useState<any[]>([
    { id: 'mc1', mentorName: 'Dr. A. Sharma (Faculty Advisor)', comment: 'Great progress on problem statement alignment! Focus on scalable architecture for the mid-evaluation.', timestamp: 'Yesterday' },
  ]);

  const [submissionHistory] = useState<any[]>([
    { id: 's1', version: 'v1.0 (Draft Submission)', url: 'https://sthitih.com/demo-sandbox', repo: 'https://github.com/org/hackathon-repo', pitch: 'Initial draft pitch deck attached', submittedAt: 'Yesterday at 4:30 PM' },
  ]);

  const handleSelectEvent = async (event: Event) => {
    setSelectedEvent(event);
    
    setTeam(null);
    setTeamMembers([]);
    setEventChallenges([]);
    setMatchmakerList([]);
    setThreads([]);
    setSelectedThread(null);

    try {
      const [challenges, ths, matcher, agentList, liveTeam] = await Promise.all([
        EventService.getChallenges(event.id).catch(() => []),
        EventService.getThreads(event.id).catch(() => []),
        EventService.getMatchmakerList(event.id).catch(() => []),
        StudentProfileService.getFreeAgents(event.id).catch(() => []),
        EventService.getMyTeam(event.id).catch(() => null),
      ]);

      setEventChallenges(challenges || []);
      setThreads(ths || []);
      setMatchmakerList(matcher || []);
      setFreeAgents(agentList || []);

      if (liveTeam && (liveTeam.id || liveTeam.name)) {
        setTeam(liveTeam);
        setTeamMembers(liveTeam.TeamMembers || []);
        setSubUrl(liveTeam.submission_url || '');
        setSubRepo(liveTeam.submission_repo || '');
        setSubPitch(liveTeam.submission_pitch || '');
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

  if (!team && selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="w-full min-h-[85vh] flex items-center justify-center p-2 sm:p-4 bg-[#FAF8F5]">
          <div className="w-full rounded-[28px] bg-[#C4B8A5] p-6 md:p-10 text-[#1B4332] shadow-xl border border-[#B5A894] relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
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

                <div className="pt-2 flex flex-wrap gap-4 items-center">
                  <button
                    type="button"
                    onClick={() => setIsCreatingTeam(true)}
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

              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#1B4332]/15 pt-8 lg:pt-0 lg:pl-10 space-y-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-black tracking-widest uppercase text-[#1B4332]/70">
                    KEY FOCUS AREAS
                  </span>
                </div>

                <div className="space-y-5 text-xs font-semibold">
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
      </Layout>
    );
  }

  if (!team) return null;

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

                {/* SUB-TAB 2: ROLE-BASED TASKS DASHBOARD (LEADER VS MEMBER) */}
                {workspaceSubTab === 'plan_tasks' && (() => {
                  const isLeader = Boolean(
                    team && (
                      (team as any).leader_id === user?.id ||
                      (team as any).leader_iam_id === user?.id ||
                      (team as any).created_by === user?.id ||
                      teamMembers.some((m: any) => (m.iam_user_id === user?.id || m.user_id === user?.id || m.User?.id === user?.id) && m.is_leader)
                    )
                  );

                  return (
                    <div className="space-y-6">
                      {/* HEADER WITH ROLE BADGE */}
                      <div className="p-6 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              isLeader ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            }`}>
                              {isLeader ? '👑 Team Leader Dashboard View' : '👤 Team Member Dashboard View'}
                            </span>
                          </div>
                          <h2 className="text-xl font-black text-stone-900">
                            {isLeader ? 'Leader Task Control Center & Distribution' : 'My Assigned Tasks & Deliverables'}
                          </h2>
                          <p className="text-xs text-stone-600 mt-0.5 font-medium">
                            {isLeader
                              ? 'Assign team responsibilities, track milestone progress, review sub-task submissions, and resolve blockers.'
                              : 'Review your task assignments, check off completed subtasks, and submit your work for team leader review.'}
                          </p>
                        </div>

                        {isLeader ? (
                          <button
                            type="button"
                            onClick={() => setShowTaskCreateModal(true)}
                            className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-md flex items-center gap-2 shrink-0 transition-all"
                          >
                            <Plus className="w-4 h-4" />
                            <span>+ Assign New Task</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 bg-[#FAF6F0] p-1.5 rounded-xl border border-[#E8DFD1] shrink-0">
                            <button
                              type="button"
                              onClick={() => setMemberTaskView('my')}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${
                                memberTaskView === 'my' ? 'bg-[#1B4332] text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
                              }`}
                            >
                              My Tasks
                            </button>
                            <button
                              type="button"
                              onClick={() => setMemberTaskView('all')}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${
                                memberTaskView === 'all' ? 'bg-[#1B4332] text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
                              }`}
                            >
                              All Team Tasks ({taskList.length})
                            </button>
                          </div>
                        )}
                      </div>

                      {/* METRICS CARDS */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm">
                          <span className="text-[10px] font-bold text-stone-500 uppercase block">Total Tasks</span>
                          <span className="text-2xl font-black text-stone-900 mt-1 block">{taskList.length}</span>
                        </div>
                        <div className="p-4 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm">
                          <span className="text-[10px] font-bold text-amber-700 uppercase block">In Progress</span>
                          <span className="text-2xl font-black text-amber-900 mt-1 block">
                            {taskList.filter(t => t.status === 'in_progress').length}
                          </span>
                        </div>
                        <div className="p-4 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm">
                          <span className="text-[10px] font-bold text-purple-700 uppercase block">Under Review</span>
                          <span className="text-2xl font-black text-purple-900 mt-1 block">
                            {taskList.filter(t => t.status === 'under_review').length}
                          </span>
                        </div>
                        <div className="p-4 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm">
                          <span className="text-[10px] font-bold text-emerald-700 uppercase block">Completed</span>
                          <span className="text-2xl font-black text-emerald-900 mt-1 block">
                            {taskList.filter(t => t.status === 'completed').length}
                          </span>
                        </div>
                      </div>

                      {/* LEADER DASHBOARD UI (KANBAN / BOARD VIEW MATCHING PROJECT LEADER TASKS TAB) */}
                      {isLeader ? (
                        <div className="space-y-6">
                          {/* LEADER TOOLBAR & FILTER SWITCHER */}
                          <div className="p-4 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                              {['all', 'to_do', 'in_progress', 'under_review', 'completed'].map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => setTaskFilterStatus(st)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-black capitalize transition-all ${
                                    taskFilterStatus === st
                                      ? 'bg-[#1B4332] text-white shadow-sm'
                                      : 'bg-[#FAF6F0] text-stone-700 border border-[#E8DFD1] hover:bg-stone-100'
                                  }`}
                                >
                                  {st.replace('_', ' ')}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-stone-500">View:</span>
                              {(['board', 'list'] as const).map((vm) => (
                                <button
                                  key={vm}
                                  type="button"
                                  onClick={() => setTaskViewMode(vm)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-black capitalize transition-all ${
                                    taskViewMode === vm
                                      ? 'bg-[#1B4332] text-white shadow-sm'
                                      : 'bg-white text-stone-600 border border-[#E8DFD1]'
                                  }`}
                                >
                                  {vm} View
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* KANBAN BOARD COLUMNS (LEADER UI) */}
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            {[
                              { id: 'to_do', title: '1. To Do / Unassigned' },
                              { id: 'in_progress', title: '2. In Progress' },
                              { id: 'under_review', title: '3. Under Review' },
                              { id: 'completed', title: '4. Completed & Verified' },
                            ].map((col) => {
                              const colTasks = taskList.filter((t) => (taskFilterStatus === 'all' || taskFilterStatus === col.id) && t.status === col.id);
                              return (
                                <div key={col.id} className="p-4 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-3 min-h-[40vh]">
                                  <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                                    <h4 className="font-black text-xs text-stone-900">{col.title}</h4>
                                    <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-800 text-[10px] font-bold">
                                      {colTasks.length}
                                    </span>
                                  </div>

                                  <div className="space-y-3">
                                    {colTasks.length === 0 ? (
                                      <p className="text-[11px] text-stone-400 italic text-center py-6">No tasks in this stage.</p>
                                    ) : (
                                      colTasks.map((t) => (
                                        <div key={t.id} className="p-4 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-3 shadow-xs hover:border-[#1B4332] transition-all">
                                          <div className="flex justify-between items-start">
                                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                              t.priority === 'High' ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
                                            }`}>
                                              {t.priority || 'Medium'}
                                            </span>
                                            <span className="text-[10px] font-mono text-stone-500 font-bold">{t.milestone || 'Phase 1'}</span>
                                          </div>

                                          <div>
                                            <h5 className="font-extrabold text-xs text-stone-900 leading-snug">{t.title}</h5>
                                            <p className="text-[11px] text-stone-600 mt-1 font-medium">Assignee: <strong className="text-stone-800">{t.assignee}</strong></p>
                                          </div>

                                          {/* Leader Controls */}
                                          <div className="pt-2 border-t border-stone-200 flex flex-wrap items-center justify-between gap-1 text-[10px]">
                                            {t.status === 'under_review' && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setTaskList(taskList.map(item => item.id === t.id ? { ...item, status: 'completed' } : item));
                                                  toast.success(`Verified and approved task: ${t.title}`);
                                                }}
                                                className="w-full py-1.5 bg-emerald-700 text-white rounded-lg font-bold shadow-xs flex items-center justify-center gap-1"
                                              >
                                                <Check className="w-3 h-3 stroke-[3]" /> Approve & Complete
                                              </button>
                                            )}

                                            {t.status === 'to_do' && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setTaskList(taskList.map(item => item.id === t.id ? { ...item, status: 'in_progress' } : item));
                                                  toast.success(`Dispatched task to team: ${t.title}`);
                                                }}
                                                className="w-full py-1.5 bg-[#1B4332] text-white rounded-lg font-bold shadow-xs flex items-center justify-center gap-1"
                                              >
                                                <PlayCircle className="w-3 h-3" /> Start / Assign Task
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        /* TEAM MEMBER DASHBOARD UI (MATCHING PROJECT MEMBER TASKS TAB) */
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {(memberTaskView === 'my' ? taskList.filter(t => t.assignee.toLowerCase().includes('lead') || t.assignee === 'All Members' || t.assignee === 'Team Leader') : taskList).map((t) => (
                              <div key={t.id} className="p-5 rounded-2xl bg-white border border-[#E8DFD1] shadow-sm space-y-4 hover:border-[#1B4332] transition-all flex flex-col justify-between">
                                <div className="space-y-3">
                                  <div className="flex justify-between items-start">
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                      t.status === 'completed' ? 'bg-emerald-100 text-emerald-900 border border-emerald-200' :
                                      t.status === 'under_review' ? 'bg-purple-100 text-purple-900 border border-purple-200' :
                                      t.status === 'in_progress' ? 'bg-blue-100 text-blue-900 border border-blue-200' :
                                      'bg-stone-100 text-stone-800 border border-stone-200'
                                    }`}>
                                      {t.status.replace('_', ' ')}
                                    </span>
                                    <span className="text-[10px] font-bold text-stone-500">Assignee: {t.assignee}</span>
                                  </div>

                                  <div>
                                    <h4 className="font-extrabold text-sm text-stone-900">{t.title}</h4>
                                    <p className="text-xs text-stone-600 mt-1 font-medium">Milestone: {t.milestone || 'Phase 1'}</p>
                                  </div>

                                  {/* Subtasks Checklist */}
                                  {Array.isArray(t.subtasks) && t.subtasks.length > 0 && (
                                    <div className="space-y-1.5 pt-2 border-t border-stone-100">
                                      <span className="text-[10px] font-bold text-stone-500 uppercase">Subtasks Checklist</span>
                                      {t.subtasks.map((st: any) => (
                                        <div
                                          key={st.id}
                                          onClick={() => {
                                            setTaskList(taskList.map(item => item.id === t.id ? {
                                              ...item,
                                              subtasks: item.subtasks.map((s: any) => s.id === st.id ? { ...s, done: !s.done } : s)
                                            } : item));
                                          }}
                                          className="flex items-center gap-2 text-xs cursor-pointer hover:opacity-80"
                                        >
                                          <CheckSquare className={`w-3.5 h-3.5 ${st.done ? 'text-emerald-600' : 'text-stone-300'}`} />
                                          <span className={`text-stone-800 ${st.done ? 'line-through opacity-70' : ''}`}>{st.title}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                {/* Member Actions */}
                                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                                  {t.status === 'to_do' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setTaskList(taskList.map(item => item.id === t.id ? { ...item, status: 'in_progress' } : item));
                                        toast.success(`Marked as In Progress: ${t.title}`);
                                      }}
                                      className="w-full py-2 bg-[#1B4332] text-white text-xs font-bold rounded-xl shadow-xs"
                                    >
                                      ▶ Start Working
                                    </button>
                                  )}

                                  {t.status === 'in_progress' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedTaskForModal(t);
                                        setTaskModalType('submit');
                                      }}
                                      className="w-full py-2 bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs"
                                    >
                                      📤 Submit Deliverable
                                    </button>
                                  )}

                                  {t.status === 'under_review' && (
                                    <span className="text-xs text-purple-800 font-bold bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200 w-full text-center">
                                      Submitted — Pending Leader Review
                                    </span>
                                  )}

                                  {t.status === 'completed' && (
                                    <span className="text-xs text-emerald-800 font-bold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 w-full text-center flex items-center justify-center gap-1">
                                      <Check className="w-3.5 h-3.5 stroke-[3]" /> Verified Completed
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CREATE TASK FORM MODAL (FOR LEADER) */}
                      {showTaskCreateModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
                          <div className="w-full max-w-lg bg-white rounded-3xl p-6 border border-[#E8DFD1] shadow-2xl space-y-4">
                            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                              <h3 className="text-base font-black text-stone-900">Assign New Task</h3>
                              <button onClick={() => setShowTaskCreateModal(false)} className="p-1 rounded-lg hover:bg-stone-100">
                                <X className="w-4 h-4 text-stone-500" />
                              </button>
                            </div>

                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!newTaskTitle.trim()) return;
                                setTaskList([
                                  ...taskList,
                                  {
                                    id: `t-${Date.now()}`,
                                    title: newTaskTitle.trim(),
                                    status: 'to_do',
                                    assignee: newTaskAssignee || 'Unassigned',
                                    priority: newTaskPriority,
                                    milestone: newTaskMilestone,
                                    subtasks: []
                                  }
                                ]);
                                setNewTaskTitle('');
                                setNewTaskAssignee('');
                                setShowTaskCreateModal(false);
                                toast.success('Dispatched new task assignment!');
                              }}
                              className="space-y-3 text-xs"
                            >
                              <div>
                                <label className="block font-bold text-stone-700 uppercase mb-1">Task Title</label>
                                <input
                                  type="text"
                                  value={newTaskTitle}
                                  onChange={(e) => setNewTaskTitle(e.target.value)}
                                  placeholder="Task title..."
                                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                                  required
                                />
                              </div>

                              <div>
                                <label className="block font-bold text-stone-700 uppercase mb-1">Assign To Member</label>
                                <select
                                  value={newTaskAssignee}
                                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                                >
                                  <option value="Unassigned">Select Team Member...</option>
                                  {teamMembers.map((m, idx) => (
                                    <option key={idx} value={m.User?.display_name || m.User?.name || `Member ${idx + 1}`}>
                                      {m.User?.display_name || m.User?.name || `Member ${idx + 1}`} ({m.is_leader ? 'Leader' : 'Member'})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block font-bold text-stone-700 uppercase mb-1">Priority</label>
                                  <select
                                    value={newTaskPriority}
                                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white font-bold"
                                  >
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block font-bold text-stone-700 uppercase mb-1">Milestone Phase</label>
                                  <select
                                    value={newTaskMilestone}
                                    onChange={(e) => setNewTaskMilestone(e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white font-bold"
                                  >
                                    <option value="Phase 1">Phase 1 (Initial Setup)</option>
                                    <option value="Phase 2">Phase 2 (Prototype)</option>
                                    <option value="Phase 3">Phase 3 (Final Submission)</option>
                                  </select>
                                </div>
                              </div>

                              <div className="pt-3 flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setShowTaskCreateModal(false)}
                                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-bold"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="px-5 py-2 rounded-xl bg-[#1B4332] text-white font-bold shadow-md"
                                >
                                  Confirm & Assign Task
                                </button>
                              </div>
                            </form>
                          </div>
                        </div>
                      )}

                      {/* MEMBER SUBMISSION MODAL */}
                      {taskModalType === 'submit' && selectedTaskForModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
                          <div className="w-full max-w-lg bg-white rounded-3xl p-6 border border-[#E8DFD1] shadow-2xl space-y-4">
                            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                              <h3 className="text-base font-black text-stone-900">Submit Work for Review</h3>
                              <button onClick={() => setTaskModalType(null)} className="p-1 rounded-lg hover:bg-stone-100">
                                <X className="w-4 h-4 text-stone-500" />
                              </button>
                            </div>

                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                setTaskList(taskList.map(item => item.id === selectedTaskForModal.id ? { ...item, status: 'under_review' } : item));
                                setTaskModalType(null);
                                setTaskSubmitUrl('');
                                setTaskSubmitNotes('');
                                toast.success('Submitted deliverable to Team Leader for review!');
                              }}
                              className="space-y-3 text-xs"
                            >
                              <div>
                                <label className="block font-bold text-stone-700 uppercase mb-1">Deliverable / Demo Link</label>
                                <input
                                  type="url"
                                  value={taskSubmitUrl}
                                  onChange={(e) => setTaskSubmitUrl(e.target.value)}
                                  placeholder="https://github.com or https://figma.com..."
                                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white"
                                  required
                                />
                              </div>

                              <div>
                                <label className="block font-bold text-stone-700 uppercase mb-1">Submission Notes</label>
                                <textarea
                                  value={taskSubmitNotes}
                                  onChange={(e) => setTaskSubmitNotes(e.target.value)}
                                  placeholder="Notes for Team Leader..."
                                  className="w-full p-3 text-xs rounded-xl border border-stone-200 bg-white h-20 resize-none"
                                />
                              </div>

                              <div className="pt-2 flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setTaskModalType(null)}
                                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-bold"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="px-5 py-2 rounded-xl bg-blue-700 text-white font-bold shadow-md"
                                >
                                  Submit Deliverable
                                </button>
                              </div>
                            </form>
                          </div>
                        </div>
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
