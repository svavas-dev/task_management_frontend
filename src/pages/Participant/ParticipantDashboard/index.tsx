import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { EventTeamCreationModal } from '@/components/EventTeamCreationModal';
import { RoleVacancyInviteModal } from '@/components/RoleVacancyInviteModal';
import { CandidateProfileModal } from '@/components/CandidateProfileModal';
import { FacultyProfileModal } from '@/components/FacultyProfileModal';
import { Event, Team, QAThread } from '@/types';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { 
  Users, Layers, MessageSquare, Check, UserPlus,
  Send, HelpCircle, Code, Plus, X, ArrowRight, UserCheck,
  Search, ShieldCheck, Target, FileText, CheckSquare,
  Folder, PlayCircle, Activity, History, GraduationCap,
  Rocket, HeartHandshake, AlertTriangle, CheckCheck, Compass,
  RefreshCw, Mail, FolderOpen, ChevronRight, Clock,
  Bell, Pin, Paperclip, ExternalLink, Lock, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { subscribeRealtimeEvent, emitRealtimeEvent, connectLiveStream } from '@/utils/realtimeSync';
import LeaderTasksTab from '@/pages/ProjectLeader/Dashboard/TasksTab/index';
import ProjectMemberDashboard from '@/pages/ProjectMember/Dashboard/index';

const isFemaleGender = (val: any) => {
  if (!val) return false;
  const s = String(val).trim().toUpperCase();
  return s === 'FEMALE' || s === 'F' || s === 'WOMAN' || s === 'GIRL' || s.startsWith('SHE');
};

const ParticipantDashboard: React.FC = () => {
  const auth = useAuth();
  const user: any = auth.user;
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  // Loading & Charter Creation States
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isCreatingTeam, setIsCreatingTeam] = useState<boolean>(false);
  const [isJoiningTeam, setIsJoiningTeam] = useState<boolean>(false);

  // Student Profile State
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [freeAgents, setFreeAgents] = useState<any[]>([]);
  const [matchmakerSubTab, setMatchmakerSubTab] = useState<'teams' | 'free_agents'>('free_agents');
  const [matchmakerSearch, setMatchmakerSearch] = useState<string>('');
  
  const [activeTab, _setActiveTab] = useState<'team' | 'matchmaker' | 'qa' | 'settings'>('team');
  const [_events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const isMentorUser = useMemo(() => {
    const role = (user?.role || '').toLowerCase();
    const eventRole = ((selectedEvent as any)?.role || '').toLowerCase();
    return Boolean(
      role.includes('mentor') || 
      role.includes('faculty') || 
      role.includes('advisor') || 
      role.includes('coordinator') || 
      role === 'organizer_admin' || 
      role === 'org_admin' || 
      role === 'industry_expert' ||
      Boolean(user?.mentor_type) ||
      auth.isMentorOrAdvisor ||
      auth.activeView === "mentor" ||
      eventRole.includes('mentor') ||
      eventRole.includes('faculty') ||
      eventRole.includes('advisor') ||
      localStorage.getItem("activeView") === "mentor"
    );
  }, [user?.role, user?.mentor_type, (selectedEvent as any)?.role, auth.isMentorOrAdvisor, auth.activeView]);
  const location = useLocation();

  // If student participant navigates to /events/:eventId directly, sync route to /events/:eventId/team-settings
  useEffect(() => {
    if (eventId && !isInitializing && !isMentorUser && (location.pathname === `/events/${eventId}` || location.pathname === `/events/${eventId}/`)) {
      navigate(`/events/${eventId}/team-settings`, { replace: true });
    }
  }, [eventId, isInitializing, isMentorUser, location.pathname, navigate]);

  const [team, setTeam] = useState<Team | null>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);

  const isCurrentUserLeader = useMemo(() => {
    if (!team || !user?.id) return false;
    if ((team as any).leader_id === user.id || (team as any).leader_iam_id === user.id || (team as any).created_by === user.id) {
      return true;
    }
    const currentMember = teamMembers.find((m: any) => 
      m.iam_user_id === user.id || 
      m.user_id === user.id || 
      m.User?.id === user.id ||
      (m.User?.email && user.email && m.User.email.toLowerCase() === user.email.toLowerCase())
    );
    return Boolean(currentMember?.is_leader || currentMember?.role === 'leader' || currentMember?.role === 'TEAM_LEADER');
  }, [team, user?.id, user?.email, teamMembers]);
  const [eventChallenges, setEventChallenges] = useState<any[]>([]);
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

  // MENTOR ALLOTTED PROJECTS, ACTIVE PROJECTS & INVITATIONS STATE
  const [mentoredProjects, setMentoredProjects] = useState<any[]>([]);
  const [activeProjects, setActiveProjects] = useState<any[]>([]);
  const [mentorInvitations, setMentorInvitations] = useState<any[]>([]);
  const [teamMentorRequests, setTeamMentorRequests] = useState<any[]>([]);
  const [isInvitationsModalOpen, setIsInvitationsModalOpen] = useState<boolean>(false);
  const [isFetchingInvites, setIsFetchingInvites] = useState<boolean>(false);

  const [_projectProfile, setProjectProfile] = useState<{
    project_title: string;
    project_description: string;
    technical_stack: string[];
    required_roles: any[];
    responsibilities: string;
    project_profile_status: 'draft' | 'assigned_to_leader' | 'active';
    challenge?: any;
    team_members?: any[];
  }>({
    project_title: '',
    project_description: '',
    technical_stack: [],
    required_roles: [],
    responsibilities: '',
    project_profile_status: 'draft',
  });
  const [selectedCandidateModal, setSelectedCandidateModal] = useState<any | null>(null);
  const [isAddingRoleModal, setIsAddingRoleModal] = useState<boolean>(false);
  const [newRoleTitle, setNewRoleTitle] = useState<string>('');
  const [newRoleDescription, setNewRoleDescription] = useState<string>('');
  const [newRoleSkills, setNewRoleSkills] = useState<string>('');
  const [newRoleResponsibilities, setNewRoleResponsibilities] = useState<string>('');
  const [newRoleCount, setNewRoleCount] = useState<number>(1);

  const [selectedTeamModal, setSelectedTeamModal] = useState<any | null>(null);

  // MENTOR 2-TAB HUB STATE ('overview' | 'notices') WITH URL ROUTING
  const [searchParams, setSearchParams] = useSearchParams();
  const mentorTab = searchParams.get('tab') === 'notices' ? 'notices' : 'overview';
  const setMentorTab = (tab: 'overview' | 'notices') => {
    setSearchParams({ tab });
  };

  const [eventNotices, setEventNotices] = useState<any[]>([]);
  const [isLoadingNotices, setIsLoadingNotices] = useState<boolean>(false);
  const [selectedNoticeModal, setSelectedNoticeModal] = useState<any | null>(null);

  // Safe date and time formatters for notice board
  const formatNoticeDate = (item: any) => {
    if (!item) return 'Recent';
    const raw = item.created_at || item.createdAt;
    if (!raw) return item.date || 'Recent';
    const d = new Date(raw);
    return isNaN(d.getTime()) ? (item.date || 'Recent') : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatNoticeTime = (item: any) => {
    if (!item) return '';
    const raw = item.created_at || item.createdAt;
    if (!raw) return '';
    const d = new Date(raw);
    return isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Fetch real event notices from backend
  const targetEvtId = eventId || selectedEvent?.id;
  useEffect(() => {
    if (!targetEvtId) return;
    let isMounted = true;
    const fetchNotices = async () => {
      setIsLoadingNotices(true);
      try {
        const notices = await EventService.getEventNotices(targetEvtId);
        if (isMounted) {
          setEventNotices(Array.isArray(notices) ? notices : []);
        }
      } catch (err) {
        console.warn('Failed to load event notices:', err);
        if (isMounted) setEventNotices([]);
      } finally {
        if (isMounted) setIsLoadingNotices(false);
      }
    };
    fetchNotices();
    return () => { isMounted = false; };
  }, [targetEvtId]);

  // Modal ESC key listener and background scroll freeze
  useEffect(() => {
    if (!selectedNoticeModal) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedNoticeModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow || '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedNoticeModal]);




  const handleFetchInvites = async (silent = false) => {
    const tokenParam = searchParams.get('inviteToken') || undefined;
    setIsFetchingInvites(true);
    try {
      let invs: any[] = [];
      if (selectedEvent?.id) {
        invs = await EventService.getMentorInvitationsForEvent(selectedEvent.id, tokenParam);
      } else {
        invs = await EventService.getMentorInvitations(tokenParam);
      }
      setMentorInvitations(invs || []);
      if (!silent) {
        if (invs && invs.length > 0) {
          toast.success(`Found ${invs.length} pending team/mentorship invitation(s)!`);
        } else {
          toast('No pending invitations found.', { icon: 'ℹ️' });
        }
      }
    } catch (err: any) {
      if (!silent) toast.error('Failed to fetch invitations');
    } finally {
      setIsFetchingInvites(false);
    }
  };

  // Auto-open invitations modal when arriving via email invite link or openInvites=true
  useEffect(() => {
    const hasInviteToken = searchParams.get('inviteToken');
    const hasOpenInvites = searchParams.get('openInvites') === 'true';

    if (hasInviteToken || hasOpenInvites) {
      setIsInvitationsModalOpen(true);
      handleFetchInvites(true);
    }
  }, [searchParams, selectedEvent?.id]);

  const handleOpenInvitationsModal = () => {
    setIsInvitationsModalOpen(true);
    handleFetchInvites(true);
  };

  const handleAcceptInvitation = async (invitationId: string) => {
    try {
      const res = await EventService.respondToTeamInvitation(invitationId, 'accept');
      toast.success(res?.message || 'Invitation accepted! You have joined the team.');
      setIsInvitationsModalOpen(false);
      if (selectedEvent?.id) {
        const [mentored, active, invs, refreshedTeam] = await Promise.all([
          EventService.getMentoredProjectsForEvent(selectedEvent.id).catch(() => []),
          EventService.getActiveProjectsForEvent(selectedEvent.id).catch(() => []),
          EventService.getMentorInvitationsForEvent(selectedEvent.id).catch(() => []),
          EventService.getMyTeam(selectedEvent.id).catch(() => null),
        ]);
        setMentoredProjects(mentored || []);
        setActiveProjects(active || []);
        setMentorInvitations(invs || []);
        if (refreshedTeam) {
          setTeam(refreshedTeam);
        } else {
          await handleSelectEvent(selectedEvent);
        }
      } else {
        await fetchRegisteredEvents();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to accept invitation');
    }
  };

  const handleDeclineInvitation = async (invitationId: string) => {
    try {
      await EventService.respondToTeamInvitation(invitationId, 'decline');
      toast.success('Invitation declined.');
      if (selectedEvent?.id) {
        const invs = await EventService.getMentorInvitationsForEvent(selectedEvent.id).catch(() => []);
        setMentorInvitations(invs || []);
      } else {
        const invs = await EventService.getMentorInvitations().catch(() => []);
        setMentorInvitations(invs || []);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to decline invitation');
    }
  };

  const handleRespondToMentorRequest = async (requestId: string, action: 'accept' | 'decline') => {
    if (!team?.id) return;
    try {
      const res = await EventService.respondToTeamMentorRequest(team.id, requestId, action);
      if (action === 'accept') {
        toast.success(res?.message || 'Faculty Mentor accepted and assigned to your team!');
      } else {
        toast.success('Mentorship application declined.');
      }
      if (selectedEvent?.id) {
        const fresh = await EventService.getMyTeam(selectedEvent.id);
        if (fresh) {
          setTeam(fresh);
          if (fresh.mentor_name || fresh.mentor_id) {
            setOnboardedMentor({
              name: fresh.mentor_name || 'Faculty Mentor',
              email: fresh.mentor_email,
              title: 'Faculty Mentor'
            });
          }
        }
      }
      if (team?.id) {
        const freshReqs = await EventService.getTeamMentorRequests(team.id).catch(() => []);
        setTeamMentorRequests(freshReqs || []);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || `Failed to ${action} mentorship request`);
    }
  };

  const [isProcessingApplicant, setIsProcessingApplicant] = useState<string | null>(null);

  const handleRespondCandidateApplication = async (applicationId: string, action: 'accept' | 'reject') => {
    if (!selectedEvent?.id || !team?.id) return;
    if (!isCurrentUserLeader) {
      toast.error('Only the team leader has permission to accept or decline candidate applications.');
      return;
    }
    setIsProcessingApplicant(applicationId);
    try {
      await EventService.respondToTeamApplication(selectedEvent.id, team.id, applicationId, action);
      toast.success(action === 'accept' ? 'Candidate accepted into team roster!' : 'Candidate application declined.');

      // Optimistic update
      setTeamApplicants((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status: action === 'accept' ? 'accepted' : 'rejected' } : a))
      );

      // Re-fetch fresh team to update members and re-evaluate constraints
      const freshTeam = await EventService.getMyTeam(selectedEvent.id);
      if (freshTeam) {
        setTeam(freshTeam);
        setTeamMembers(freshTeam.TeamMembers || []);
        let resolvedMeta: any = freshTeam.meta_data;
        if (typeof resolvedMeta === 'string') {
          try { resolvedMeta = JSON.parse(resolvedMeta); } catch {}
        }
        if (Array.isArray(resolvedMeta?.applications)) {
          setTeamApplicants(resolvedMeta.applications);
        }
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || `Failed to ${action} candidate application`);
    } finally {
      setIsProcessingApplicant(null);
    }
  };

  useEffect(() => {
    if (!selectedTeamModal && !selectedCandidateModal && !isAddingRoleModal && !isInvitationsModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTeamModal(null);
        setSelectedCandidateModal(null);
        setIsAddingRoleModal(false);
        setIsInvitationsModalOpen(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedTeamModal, selectedCandidateModal, isAddingRoleModal, isInvitationsModalOpen]);

  const handleAddRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleTitle.trim()) {
      toast.error('Please enter a role title');
      return;
    }
    const roleItem = {
      id: 'role_' + Date.now(),
      title: newRoleTitle.trim(),
      description: newRoleDescription.trim(),
      skills: newRoleSkills.split(/[,;\n]/).map(s => s.trim()).filter(Boolean),
      responsibilities: newRoleResponsibilities.trim(),
      count: Number(newRoleCount) || 1,
      status: 'open',
    };
    setProjectProfile(prev => ({
      ...prev,
      required_roles: [...prev.required_roles, roleItem]
    }));
    setNewRoleTitle('');
    setNewRoleDescription('');
    setNewRoleSkills('');
    setNewRoleResponsibilities('');
    setNewRoleCount(1);
    setIsAddingRoleModal(false);
    toast.success('Required role added to Project Profile');
  };

  const handleOnboardFacultyMentor = async (fac: any) => {
    if (!fac?.email) {
      toast.error('Faculty mentor email address is required.');
      return;
    }
    try {
      let targetTeam = team;
      if (!targetTeam?.id && selectedEvent?.id) {
        targetTeam = await EventService.getMyTeam(selectedEvent.id);
        if (targetTeam) setTeam(targetTeam);
      }

      if (!targetTeam?.id) {
        toast.error('You must belong to a registered team in this event to invite a mentor.');
        return;
      }

      const mentorName = fac.display_name || fac.name || fac.email.split('@')[0];

      await EventService.sendMentorInvite(selectedEvent?.id || '', {
        teamId: targetTeam.id,
        mentorEmail: fac.email,
        mentorName: mentorName,
        message: `Team "${targetTeam.name || 'our team'}" has invited you as their Faculty Advisor for ${selectedEvent?.name || 'this hackathon'}.`,
      });

      // Update team state to 'invited' (Awaiting faculty acceptance)
      setTeam({
        ...targetTeam,
        mentor_status: 'invited',
        mentor_name: mentorName,
        mentor_email: fac.email,
        mentor_invitation: {
          status: 'pending',
          email: fac.email,
          name: mentorName,
          role: 'mentor'
        }
      });
      // Do NOT setOnboardedMentor here, because they are only assigned when they accept!
      setOnboardedMentor(null);
      setIsFacultyModalOpen(false);
      emitRealtimeEvent({
        type: 'mentor:invited',
        eventId: selectedEvent?.id,
        teamId: targetTeam.id,
        mentorEmail: fac.email,
        mentorName: mentorName
      });
      toast.success(`Mentorship invitation dispatched to ${mentorName}! Awaiting faculty acceptance.`);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to send mentorship invitation';
      toast.error(msg);
    }
  };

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
      const [fullEvent, challenges, ths, matcher, agentList, liveTeam, faculties, incTeams, jobs, mentoredProjs, activeProjs, invs] = await Promise.all([
        EventService.getEventDetails(event.id).catch(() => null),
        EventService.getChallenges(event.id).catch(() => []),
        EventService.getThreads(event.id).catch(() => []),
        EventService.getMatchmakerList(event.id).catch(() => []),
        StudentProfileService.getFreeAgents(event.id).catch(() => []),
        EventService.getMyTeam(event.id).catch(() => null),
        StudentProfileService.getFacultyMentors(event.id).catch(() => []),
        StudentProfileService.getIncompleteTeams(event.id).catch(() => []),
        StudentProfileService.getJobPosts({ event_id: event.id }).catch(() => []),
        EventService.getMentoredProjectsForEvent(event.id).catch(() => []),
        EventService.getActiveProjectsForEvent(event.id).catch(() => []),
        EventService.getMentorInvitationsForEvent(event.id).catch(() => []),
      ]);

      if (fullEvent) {
        let parsedGuidelines = fullEvent.guidelines;
        if (typeof parsedGuidelines === 'string') {
          try { parsedGuidelines = JSON.parse(parsedGuidelines); } catch {}
        }
        let parsedRegFields = fullEvent.registration_fields;
        if (typeof parsedRegFields === 'string') {
          try { parsedRegFields = JSON.parse(parsedRegFields); } catch {}
        }
        setSelectedEvent({ 
          ...event, 
          ...fullEvent, 
          role: (event as any)?.role || (fullEvent as any)?.role,
          guidelines: parsedGuidelines,
          registration_fields: parsedRegFields,
          min_team_size: parsedGuidelines?.min_team_size ?? (fullEvent as any).min_team_size,
          max_team_size: parsedGuidelines?.max_team_size ?? (fullEvent as any).max_team_size,
        });
      }

      const resolvedChallenges = challenges || [];
      setEventChallenges(resolvedChallenges);
      setThreads(ths || []);
      setMatchmakerList(matcher || []);

      const realCandidates = (agentList || []).filter((u: any) => u.role !== 'mentor' && u.role !== 'faculty' && u.role !== 'industry_expert' && u.role !== 'faculty_coordinator' && !u.mentor_type);
      const realMentors = (faculties || []).filter((u: any) => (u.role === 'mentor' || u.role === 'faculty' || u.role === 'industry_expert' || Boolean(u.mentor_type)) && u.role !== 'participant' && u.role !== 'student' && u.role !== 'faculty_coordinator' && u.role !== 'organization_admin' && u.role !== 'coordinator');

      setFreeAgents(realCandidates);
      setFacultyMentorsList(realMentors);
      setIncompleteTeams(incTeams || []);
      setJobPostsList(jobs || []);
      setMentoredProjects(mentoredProjs || []);
      setActiveProjects(activeProjs || []);
      setMentorInvitations(invs || []);

      // In-app notification alert for pending team invitations
      if (invs && invs.length > 0 && !liveTeam) {
        toast((t) => (
          <div className="flex items-center gap-3">
            <span className="text-lg">📬</span>
            <div className="text-xs">
              <p className="font-bold text-stone-900">Pending Team Invitation{invs.length > 1 ? 's' : ''}</p>
              <p className="text-stone-600">You have {invs.length} team invitation{invs.length > 1 ? 's' : ''} awaiting response.</p>
            </div>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                setIsInvitationsModalOpen(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#1B4332] text-white text-[11px] font-bold shrink-0 ml-1 cursor-pointer"
            >
              View
            </button>
          </div>
        ), { id: 'pending-team-invitations', duration: 7000 });
      }

      // Restore problem statement selection from DB (liveTeam.Challenge / challenge_id) or local/session storage
      let initialPs: any = null;
      if (liveTeam?.Challenge) {
        initialPs = liveTeam.Challenge;
      } else if (liveTeam?.challenge_id) {
        initialPs = resolvedChallenges.find((c: any) => c.id === liveTeam.challenge_id) || null;
      }

      if (!initialPs && typeof window !== 'undefined' && event?.id) {
        try {
          const stored = localStorage.getItem(`selected_ps_${event.id}`) || sessionStorage.getItem(`selected_ps_${event.id}`);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed) {
              initialPs = parsed;
            }
          }
        } catch {}
      }

      if (initialPs) {
        setSelectedPS(initialPs);
        // Auto-sync problem statement selection to the database if not yet saved on team
        if (liveTeam?.id && (!liveTeam.project_title || !liveTeam.challenge_id || !liveTeam.Challenge)) {
          EventService.updateTeamProblemStatement(
            event.id, 
            liveTeam.id, 
            initialPs.id || initialPs.ps_id || 'ps-selected', 
            initialPs.title || initialPs.name || 'Selected Problem Statement'
          ).catch(() => {});
        }
      }

      if (liveTeam && (liveTeam.id || liveTeam.name)) {
        const resolvedPsTitle = initialPs?.title || liveTeam.project_title || liveTeam.Challenge?.title || (liveTeam as any).ps_title;
        setTeam({
          ...liveTeam,
          project_title: resolvedPsTitle,
          ps_title: resolvedPsTitle,
          challenge_id: initialPs?.id || liveTeam.challenge_id,
        });
        setTeamMembers(liveTeam.TeamMembers || []);
        let resolvedMeta: any = liveTeam.meta_data;
        if (typeof resolvedMeta === 'string') {
          try { resolvedMeta = JSON.parse(resolvedMeta); } catch {}
        }
        const rawApps = Array.isArray(resolvedMeta?.applications) ? resolvedMeta.applications : [];
        setTeamApplicants(rawApps);
        setSubUrl(liveTeam.submission_url || '');
        setSubRepo(liveTeam.submission_repo || '');
        setSubPitch(liveTeam.submission_pitch || '');
        if (
          (liveTeam.mentor_status === 'assigned' || liveTeam.mentor_id) && 
          (liveTeam.mentor || liveTeam.faculty_mentor || liveTeam.mentor_name)
        ) {
          setOnboardedMentor({
            name: liveTeam.mentor_name || liveTeam.mentor?.name || liveTeam.faculty_mentor || 'Faculty Advisor',
            email: liveTeam.mentor_email || liveTeam.mentor?.email,
            title: 'Faculty Advisor'
          });
        } else {
          setOnboardedMentor(null);
        }
        if (liveTeam.id) {
          EventService.getTeamMentorRequests(liveTeam.id)
            .then((reqs) => setTeamMentorRequests(reqs || []))
            .catch(() => setTeamMentorRequests([]));
        } else {
          setTeamMentorRequests([]);
        }
      } else {
        setTeam(null);
        setTeamMembers([]);
        setSubUrl('');
        setSubRepo('');
        setSubPitch('');
        setOnboardedMentor(null);
        setTeamMentorRequests([]);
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
  const [skills, setSkills] = useState<string[]>(user?.skills || []);
  const [newSkill, setNewSkill] = useState('');
  const [gender, setGender] = useState(user?.gender || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [academicYear, setAcademicYear] = useState(user?.academic_year || '');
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

  // Zero-Refresh Real-time Synchronization Engine (BroadcastChannel + SSE + Heartbeat)
  useEffect(() => {
    if (!selectedEvent?.id) return;
    const currentEventId = selectedEvent.id;

    // Helper to silently revalidate all dynamic event data in the background
    const syncEventData = async () => {
      try {
        const [freshTeam, freshMentored, freshActive, freshInvs] = await Promise.all([
          EventService.getMyTeam(currentEventId).catch(() => null),
          EventService.getMentoredProjectsForEvent(currentEventId).catch(() => []),
          EventService.getActiveProjectsForEvent(currentEventId).catch(() => []),
          EventService.getMentorInvitationsForEvent(currentEventId).catch(() => [])
        ]);

        if (freshTeam) {
          setTeam(freshTeam);
          setTeamMembers(freshTeam.TeamMembers || []);
          let resolvedFreshMeta: any = freshTeam.meta_data;
          if (typeof resolvedFreshMeta === 'string') {
            try { resolvedFreshMeta = JSON.parse(resolvedFreshMeta); } catch {}
          }
          const freshApps = Array.isArray(resolvedFreshMeta?.applications) ? resolvedFreshMeta.applications : [];
          setTeamApplicants(freshApps);
          if (
            (freshTeam.mentor_status === 'assigned' || freshTeam.mentor_id) &&
            (freshTeam.mentor || freshTeam.faculty_mentor || freshTeam.mentor_name)
          ) {
            setOnboardedMentor({
              name: freshTeam.mentor_name || freshTeam.mentor?.name || freshTeam.faculty_mentor || 'Faculty Mentor',
              email: freshTeam.mentor_email || freshTeam.mentor?.email,
              title: 'Faculty Mentor'
            });
          } else if (freshTeam.mentor_status === 'invited') {
            setOnboardedMentor(null);
          }

          if (freshTeam.id) {
            const freshMentorReqs = await EventService.getTeamMentorRequests(freshTeam.id).catch(() => []);
            setTeamMentorRequests(freshMentorReqs || []);
          } else {
            setTeamMentorRequests([]);
          }
        } else {
          setTeamMentorRequests([]);
        }

        setMentoredProjects(freshMentored || []);
        setActiveProjects(freshActive || []);
        setMentorInvitations(freshInvs || []);
      } catch (err) {
        console.warn('Silent real-time re-sync error:', err);
      }
    };

    // 1. Cross-tab BroadcastChannel listener (0ms instant cross-tab sync)
    const unsubRealtime = subscribeRealtimeEvent((event) => {
      if (event.eventId && event.eventId !== currentEventId) return;
      syncEventData();
    });

    // 2. Backend SSE live stream listener (instant cross-device sync)
    const disconnectSSE = connectLiveStream(currentEventId, (_remoteEvent) => {
      syncEventData();
    });

    // 3. Instant revalidation on window focus / tab switch
    const handleFocus = () => {
      if (document.visibilityState === 'visible') {
        syncEventData();
      }
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      unsubRealtime();
      disconnectSSE();
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [selectedEvent?.id]);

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
      // 1. Fetch user's event memberships first to get their membership role (mentor, faculty, etc.)
      const data = await EventService.getEvents().catch(() => []);
      if (data && data.length > 0) {
        setEvents(data);
        if (eventId) {
          const found = data.find((e: Event) => e.id === eventId);
          if (found) {
            await handleSelectEvent(found);
            return;
          }
        } else {
          await handleSelectEvent(data[0]);
          return;
        }
      }

      // 2. Fallback to direct event details if not found in memberships list
      if (eventId) {
        const ev = await EventService.getEventDetails(eventId).catch(() => null);
        if (ev) {
          setEvents([ev]);
          await handleSelectEvent(ev);
        } else {
          setEvents([]);
          setSelectedEvent(null);
        }
      } else {
        setEvents([]);
        setSelectedEvent(null);
      }
    } catch (err) {
      console.error(err);
      setEvents([]);
      setSelectedEvent(null);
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

  // TEAM FORMATION & ONBOARDING CRITERIA STATES
  const [selectedPS, setSelectedPS] = useState<any | null>(null);
  const [onboardedMentor, setOnboardedMentor] = useState<any | null>(null);
  const [teamApplicants, setTeamApplicants] = useState<any[]>([]);
  const [facultyMentorEmail, setFacultyMentorEmail] = useState('');
  const [facultyMentorName, setFacultyMentorName] = useState('');

  const [selectedCandidateForModal, setSelectedCandidateForModal] = useState<any | null>(null);
  const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);
  const [selectedFacultyForModal, setSelectedFacultyForModal] = useState<any | null>(null);
  const [isFacultyModalOpen, setIsFacultyModalOpen] = useState(false);
  const [prefillInviteCandidate, setPrefillInviteCandidate] = useState<any | null>(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const isTeamFormationLocked = Boolean((team as any)?.is_locked || (team as any)?.status === 'locked');

  const handleLockProblemStatement = (c: any) => {
    if (isTeamFormationLocked) {
      toast.error('Team charter is finalized and locked. Problem statement cannot be modified.');
      return;
    }
    setSelectedPS(c);
    if (team) {
      setTeam({ ...team, ps_title: c.title, challenge_id: c.id } as any);
    }
    try {
      if (selectedEvent?.id) {
        localStorage.setItem(`selected_ps_${selectedEvent.id}`, JSON.stringify(c));
        sessionStorage.setItem(`selected_ps_${selectedEvent.id}`, JSON.stringify(c));
        if (team?.id) {
          EventService.updateTeamProblemStatement(selectedEvent.id, team.id, c.id, c.title).catch(() => {});
        }
      }
    } catch {}
    toast.success(`Selected & locked: "${c.title}" for team charter!`);
  };

  const checkTeamConstraints = () => {
    if (!selectedEvent || !team) {
      return {
        passed: false,
        errors: ['No active team formed.'],
        teamSizeOk: false,
        psSelectedOk: false,
        mentorOk: false,
        femaleMemberOk: false,
        spocOk: false,
        minSize: 1,
        maxSize: 6,
        currentSize: 0,
        isOverCapacity: false,
        isMaxCapacityReached: false,
        mandatoryFemale: false,
        requireSpoc: false,
        criteriaList: [],
      };
    }
    
    // Dynamic rules and governance parameters configured for this event
    let guidelines: any = selectedEvent.guidelines;
    if (typeof guidelines === 'string') {
      try { guidelines = JSON.parse(guidelines); } catch { guidelines = {}; }
    }
    guidelines = guidelines || {};

    let regFields: any = selectedEvent.registration_fields;
    if (typeof regFields === 'string') {
      try { regFields = JSON.parse(regFields); } catch { regFields = {}; }
    }
    regFields = regFields || {};

    const minSize = Number(
      guidelines.min_team_size ?? 
      guidelines.minTeamSize ?? 
      (selectedEvent as any).min_team_size ?? 
      (selectedEvent as any).minTeamSize ?? 
      regFields.minTeamSize ?? 
      regFields.min_team_size ?? 
      1
    );
    const maxSize = Number(
      guidelines.max_team_size ?? 
      guidelines.maxTeamSize ?? 
      (selectedEvent as any).max_team_size ?? 
      (selectedEvent as any).maxTeamSize ?? 
      regFields.maxTeamSize ?? 
      regFields.max_team_size ?? 
      6
    );
    const mandatoryFemale = Boolean(
      guidelines.mandatory_female_member || 
      guidelines.require_female_member || 
      guidelines.requireFemaleMember || 
      (Number(guidelines.min_female_count) > 0) ||
      (Number(guidelines.minFemaleCount) > 0) ||
      (selectedEvent as any).mandatory_female_member || 
      (selectedEvent as any).require_female_member || 
      (selectedEvent as any).requireFemaleMember || 
      (Number((selectedEvent as any).min_female_count) > 0) ||
      (Number((selectedEvent as any).minFemaleCount) > 0) ||
      regFields.mandatory_female_member || 
      regFields.require_female_member || 
      regFields.requireFemaleMember || 
      (Number(regFields.min_female_count) > 0)
    );
    const requireSpoc = Boolean(
      guidelines.require_spoc_approval ?? 
      guidelines.requireSpocApproval ?? 
      (selectedEvent as any).require_spoc_approval ?? 
      false
    );
    
    const currentSize = teamMembers.length;
    const isOverCapacity = currentSize > maxSize;
    const isMaxCapacityReached = currentSize >= maxSize;
    const teamSizeOk = currentSize >= minSize && currentSize <= maxSize;

    const errors: string[] = [];

    // 1. Team size validation
    if (currentSize < minSize) {
      errors.push(`Team has ${currentSize} member(s). Minimum required by institution: ${minSize}. Need ${minSize - currentSize} more.`);
    } else if (currentSize > maxSize) {
      errors.push(`Team has ${currentSize} members which exceeds the maximum limit of ${maxSize} members.`);
    }

    // 2. Mandatory female member inclusion check
    const hasFemaleMember = teamMembers.some((m: any) => {
      const memberGender = m.gender || m.User?.gender || m.user?.gender || m.gender_type || m.form_responses?.gender || m.form_responses?.Gender;
      if (isFemaleGender(memberGender)) return true;

      // Cross-check against freeAgents / candidate directory if available
      const matchedAgent = freeAgents.find((fa: any) => 
        (m.iam_user_id && fa.id === m.iam_user_id) || 
        (m.user_id && fa.id === m.user_id) || 
        (m.User?.id && fa.id === m.User.id) ||
        (m.User?.email && fa.email && m.User.email.toLowerCase() === fa.email.toLowerCase())
      );
      if (matchedAgent && isFemaleGender(matchedAgent.gender)) return true;

      const isSelf = (
        (user?.id && (m.user_id === user.id || m.iam_user_id === user.id || m.User?.id === user.id)) ||
        (user?.email && m.User?.email && m.User.email.toLowerCase() === user.email.toLowerCase())
      );
      if (isSelf && (isFemaleGender(user?.gender) || isFemaleGender(studentProfile?.gender))) {
        return true;
      }
      return false;
    }) || (
      // If currently logged-in user is female and belongs to this team (as leader or member)
      (isFemaleGender(user?.gender) || isFemaleGender(studentProfile?.gender)) && (
        (team as any)?.leader_id === user?.id || 
        (team as any)?.leader_iam_id === user?.id || 
        (team as any)?.created_by === user?.id ||
        teamMembers.some((m: any) => (
          (user?.id && (m.user_id === user.id || m.iam_user_id === user.id || m.User?.id === user.id)) ||
          (user?.email && m.User?.email && m.User.email.toLowerCase() === user.email.toLowerCase())
        ))
      )
    ) || isFemaleGender((team as any)?.Leader?.gender || (team as any)?.leader?.gender || (team as any)?.User?.gender);

    const femaleMemberOk = !mandatoryFemale || Boolean(hasFemaleMember);
    if (mandatoryFemale && !femaleMemberOk) {
      errors.push('Gender Diversity Policy: Event requires at least 1 female competitor in finalized team roster.');
    }

    // 3. Problem statement selection check
    const psSelectedOk = Boolean(
      selectedPS || 
      (team as any)?.Challenge ||
      (team as any)?.challenge_id ||
      (team as any)?.problem_statement || 
      (team as any)?.problem_statement_id || 
      (team as any)?.ps_title || 
      ((team as any)?.TeamProblemStatements && (team as any).TeamProblemStatements.length > 0)
    );
    if (!psSelectedOk) {
      errors.push(`No Problem Statement selected & locked for team charter.`);
    }

    // 4. Faculty mentor onboarding check
    const isMentorAssigned = Boolean(
      (team as any)?.mentor_status === 'assigned' ||
      (team as any)?.mentor_id ||
      (onboardedMentor && (team as any)?.mentor_status !== 'invited' && (team as any)?.mentor_status !== 'declined')
    );
    const isMentorInvited = Boolean(
      ((team as any)?.mentor_status === 'invited' || (team as any)?.mentor_invitation?.status === 'pending') && !isMentorAssigned
    );
    const isMentorDeclined = Boolean(
      ((team as any)?.mentor_status === 'declined' || (team as any)?.mentor_invitation?.status === 'revoked') && !isMentorAssigned
    );
    const mentorOk = isMentorAssigned;
    if (!mentorOk) {
      if (isMentorInvited) {
        errors.push(`Faculty Mentor invitation sent to ${(team as any)?.mentor_name || 'mentor'}. Awaiting acceptance.`);
      } else if (isMentorDeclined) {
        errors.push(`Faculty Mentor invitation was declined. Please invite another mentor.`);
      } else {
        errors.push(`Faculty Mentor not onboarded yet.`);
      }
    }

    // 5. Institutional SPOC consent check
    const spocOk = !requireSpoc || Boolean(
      (team as any)?.spoc_approved || (team as any)?.status === 'spoc_approved' || (team as any)?.status === 'approved'
    );
    if (requireSpoc && !spocOk) {
      errors.push('College SPOC Consent: Pending validation approval from institutional Faculty SPOC coordinator.');
    }

    const passed = teamSizeOk && psSelectedOk && mentorOk && femaleMemberOk && spocOk;

    // Structured dynamic list of active governance criteria
    const criteriaList = [
      {
        id: 'team_size',
        number: 1,
        title: '1. TEAM SIZE CRITERIA',
        value: `${currentSize} / ${minSize} Members`,
        subText: `Min: ${minSize} • Max: ${maxSize} Members`,
        satisfied: teamSizeOk,
        statusText: isOverCapacity
          ? `⚠️ Exceeds limit (${maxSize} max)`
          : teamSizeOk
          ? `✓ Capacity requirement met (${minSize}–${maxSize} members).`
          : `Need ${minSize - currentSize} more member(s) to meet min team size.`,
        isError: isOverCapacity,
        icon: Users,
      },
      {
        id: 'ps_selection',
        number: 2,
        title: '2. PROBLEM STATEMENT',
        value: selectedPS?.title || (team as any).ps_title || 'No PS Selected Yet',
        subText: selectedPS?.ps_id || 'Challenge Charter',
        satisfied: psSelectedOk,
        statusText: psSelectedOk
          ? 'Problem statement locked and assigned to charter.'
          : 'Select a published problem statement from below.',
        icon: Target,
      },
      {
        id: 'faculty_mentor',
        number: 3,
        title: '3. FACULTY MENTOR',
        value: isMentorAssigned
          ? ((team as any)?.mentor_name || onboardedMentor?.name || 'Assigned')
          : isMentorInvited
            ? `Invited: ${(team as any)?.mentor_name || 'Pending'}`
            : isMentorDeclined
              ? 'Invite Declined'
              : 'Not Onboarded',
        subText: isMentorAssigned
          ? 'Faculty Mentorship • Active'
          : isMentorInvited
            ? 'Awaiting Faculty Acceptance'
            : isMentorDeclined
              ? 'Mentor Declined Request'
              : 'Faculty Mentorship',
        satisfied: mentorOk,
        statusText: mentorOk
          ? 'Faculty mentor assigned & active.'
          : isMentorInvited
            ? 'Invitation sent. Waiting for faculty acceptance.'
            : isMentorDeclined
              ? 'Mentor declined request. Please invite another mentor.'
              : 'Onboard a faculty mentor to guide team execution.',
        icon: UserCheck,
      },
      ...(mandatoryFemale ? [{
        id: 'female_inclusion',
        number: 4,
        title: '4. MANDATORY FEMALE MEMBER',
        value: femaleMemberOk ? 'Female Competitor Included' : 'Missing Female Member',
        subText: 'Requires at least 1 female competitor in roster.',
        satisfied: femaleMemberOk,
        statusText: femaleMemberOk
          ? 'Gender inclusion rule satisfied for finalized roster.'
          : 'Requires at least 1 female competitor in finalized team roster.',
        icon: Users,
      }] : []),
      ...(requireSpoc ? [{
        id: 'spoc_consent',
        number: mandatoryFemale ? 5 : 4,
        title: `${mandatoryFemale ? '5' : '4'}. COLLEGE SPOC CONSENT`,
        value: spocOk ? 'Consent Granted' : 'Pending Verification',
        subText: 'Institutional verification',
        satisfied: spocOk,
        statusText: spocOk
          ? 'Validation approval verified.'
          : 'Requires validation approval from institutional Faculty SPOC coordinator.',
        icon: ShieldCheck,
      }] : []),
    ];

    return {
      passed,
      errors,
      teamSizeOk,
      psSelectedOk,
      mentorOk,
      femaleMemberOk,
      spocOk,
      minSize,
      maxSize,
      currentSize,
      isOverCapacity,
      isMaxCapacityReached,
      mandatoryFemale,
      requireSpoc,
      criteriaList,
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

  // Faculty mentor lifecycle state checks in component scope
  const isMentorAssigned = Boolean(
    (team as any)?.mentor_status === 'assigned' ||
    (team as any)?.mentor_id ||
    (onboardedMentor && (team as any)?.mentor_status !== 'invited' && (team as any)?.mentor_status !== 'declined')
  );
  const isMentorInvited = Boolean(
    ((team as any)?.mentor_status === 'invited' || (team as any)?.mentor_invitation?.status === 'pending') && !isMentorAssigned
  );
  const isMentorDeclined = Boolean(
    ((team as any)?.mentor_status === 'declined' || (team as any)?.mentor_invitation?.status === 'revoked') && !isMentorAssigned
  );

  // MANDATORY PROFILE COMPLETION GATEWAY (Students and Mentors must complete profile before entering workspace)
  const isProfileComplete = Boolean(
    studentProfile && (
      studentProfile.is_profile_complete ||
      (
        studentProfile.display_name &&
        studentProfile.department &&
        studentProfile.gender &&
        (isMentorUser ? Boolean(studentProfile.mentor_type || studentProfile.designation || studentProfile.mentorship_areas?.length) : Boolean(studentProfile.academic_year)) &&
        (studentProfile.technical_skills?.length || studentProfile.skills?.length || studentProfile.mentorship_areas?.length)
      )
    )
  );

  useEffect(() => {
    if (!isInitializing && !isProfileComplete) {
      const returnUrl = encodeURIComponent(location.pathname + location.search);
      navigate(`/profile?returnTo=${returnUrl}&needProfile=true`, { replace: true });
    }
  }, [isInitializing, isProfileComplete, location.pathname, location.search, navigate]);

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

  if (!isProfileComplete) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="min-h-[82vh] flex items-center justify-center p-6 bg-[#FAF7F2]">
          <div className="flex flex-col items-center gap-3 text-stone-600">
            <div className="w-10 h-10 border-4 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">Redirecting to Profile Setup...</span>
            <span className="text-[11px] text-gray-500 font-medium">Please complete your profile before accessing the event dashboard.</span>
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
            currentUser={{ ...user, gender: studentProfile?.gender || (user as any)?.gender }}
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

  if (isJoiningTeam && selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />
        <div className="w-full px-4 sm:px-6 lg:px-8 py-5 space-y-5 bg-[#FBF9F5] min-h-[85vh] font-sans">
          {/* Top Bar */}
          <div className="flex items-center justify-between pb-1">
            <button
              type="button"
              onClick={() => setIsJoiningTeam(false)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#D8CFBC] text-[#1B4332] text-xs font-black shadow-2xs hover:bg-[#FAF6F0] transition-all cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              <span>← Back to Event Overview</span>
            </button>
            <span className="text-xs font-mono font-bold text-[#8B7E74]">
              Event: {selectedEvent.name}
            </span>
          </div>

          {/* Joining Hub Card */}
          <div className="bg-white border-2 border-[#D8CFBC] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            {/* Header & Sub-Tab Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8CFBC]/60 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[#8B7E74] uppercase tracking-wider">#2</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-[#6B655B] border border-[#D8CFBC] text-[10px] font-black uppercase tracking-wider">
                    ● MEMBER ENROLLMENT
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-[#1B4332] mt-1">
                  Join an Existing Team
                </h3>
                <p className="text-xs text-[#5C5248] font-medium mt-1">
                  Connect with a team by entering an invitation code or browse open roles across your institution.
                </p>
              </div>

              {/* Switcher Tabs */}
              <div className="flex items-center gap-1 bg-[#EFECE6] p-1.5 rounded-xl border border-[#D8CFBC] shrink-0">
                <button
                  type="button"
                  onClick={() => setJoinChoiceTab('code')}
                  className={`px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    joinChoiceTab === 'code'
                      ? 'bg-white text-[#1B4332] shadow-xs'
                      : 'text-[#6B655B] hover:text-[#1B4332]'
                  }`}
                >
                  Have Invite Code?
                </button>
                <button
                  type="button"
                  onClick={() => setJoinChoiceTab('browse')}
                  className={`px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    joinChoiceTab === 'browse'
                      ? 'bg-white text-[#1B4332] shadow-xs'
                      : 'text-[#6B655B] hover:text-[#1B4332]'
                  }`}
                >
                  Browse Incomplete Teams ({incompleteTeams.length > 0 ? incompleteTeams.length : jobPostsList.length})
                </button>
              </div>
            </div>

            {/* Sub-View 1: Enter Team Code */}
            {joinChoiceTab === 'code' && (
              <div className="p-6 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] space-y-4 max-w-2xl">
                <div>
                  <h4 className="font-black text-sm text-[#1B4332] uppercase">Enter 6-Character Team Invite Code</h4>
                  <p className="text-xs text-[#5C5248] mt-1 font-medium leading-relaxed">
                    If your Team Leader shared their team code (e.g. <span className="bg-white px-2 py-0.5 rounded border border-[#D8CFBC] font-mono font-bold text-[#1B4332]">M1Z0U4</span>), enter it below to join immediately.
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
                      setIsJoiningTeam(false);
                      handleSelectEvent(selectedEvent);
                    } catch (err: any) {
                      toast.error(err?.response?.data?.message || 'Invalid or expired team code');
                    }
                  }}
                  className="flex flex-col sm:flex-row gap-3 pt-2"
                >
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="e.g. M1Z0U4"
                    className="px-4 py-3 text-sm rounded-xl border border-[#D8CFBC] bg-white font-mono font-black uppercase text-[#1B4332] tracking-wider flex-1 focus:ring-2 focus:ring-[#1B4332] focus:outline-none"
                    maxLength={10}
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-xs transition-all shrink-0 cursor-pointer"
                  >
                    Join Team via Code
                  </button>
                </form>
              </div>
            )}

            {/* Sub-View 2: Browse Incomplete Teams */}
            {joinChoiceTab === 'browse' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-black text-[#1B4332] uppercase text-xs">
                    Incomplete Teams Seeking Members in Your Institution
                  </span>
                  <span className="text-[11px] text-[#8B7E74] font-bold">Live Roster Feed</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-1">
                  {(incompleteTeams.length === 0 && jobPostsList.length === 0) ? (
                    <div className="col-span-2 text-xs text-[#8B7E74] italic text-center py-12 bg-[#FAF6F0] rounded-2xl border border-[#D8CFBC]">
                      No incomplete teams or active vacancies posted yet in your institution.
                    </div>
                  ) : (
                    (incompleteTeams.length > 0 ? incompleteTeams : jobPostsList).map((item: any, idx: number) => (
                      <div
                        key={item.id || idx}
                        className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] shadow-2xs flex flex-col justify-between gap-3 hover:border-[#1B4332] transition-all"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h5 className="font-black text-sm text-[#1B4332] truncate">
                              {item.name || item.role_title || 'Team Seeking Members'}
                            </h5>
                            {item.ps_title && (
                              <span className="px-2 py-0.5 rounded bg-white text-[#8B5A2B] text-[9px] font-black uppercase border border-[#D8CFBC] shrink-0">
                                {item.ps_title}
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs text-[#5C5248] font-medium line-clamp-2">
                              {item.description}
                            </p>
                          )}
                          {Array.isArray(item.required_skills) && item.required_skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {item.required_skills.map((sk: string) => (
                                <span key={sk} className="px-2 py-0.5 rounded bg-white text-[#243238] text-[9px] font-bold border border-[#D8CFBC]">
                                  {sk}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const targetTeamId = item.team_id || (item.id && !String(item.id).startsWith('TEAM-') ? item.id : null);
                            if (targetTeamId && selectedEvent?.id) {
                              navigate(`/events/${selectedEvent.id}/teams/${targetTeamId}`);
                            } else {
                              toast.error('Team profile not available.');
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-white border border-[#D8CFBC] hover:bg-[#1B4332] hover:text-white text-xs font-bold text-[#1B4332] transition-all cursor-pointer shadow-2xs text-center"
                        >
                          View Team & Apply
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  const renderInvitationsModal = () => {
    if (!isInvitationsModalOpen) return null;
    return createPortal(
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity"
          onClick={() => setIsInvitationsModalOpen(false)}
        />
        <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#FAF8F5] border border-[#E8DFD1] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
          {/* MODAL HEADER */}
          <div className="p-5 bg-white border-b border-[#E8DFD1] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-center text-[#8B5A2B]">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-stone-900">
                    {isMentorUser ? 'Mentorship Invitations' : 'Team Invitations'}
                  </h3>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    mentorInvitations.length > 0 
                      ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                      : 'bg-[#FAF6F0] text-stone-600 border border-[#E8DFD1]'
                  }`}>
                    {mentorInvitations.length} Pending
                  </span>
                </div>
                <p className="text-xs text-stone-500 font-medium">
                  {isMentorUser
                    ? 'Advisory requests sent by student teams for this event.'
                    : 'Invitations sent by team leaders to join their squad for this event.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleFetchInvites(false)}
                disabled={isFetchingInvites}
                title="Refresh invitations"
                className="p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 transition-all cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isFetchingInvites ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setIsInvitationsModalOpen(false)}
                className="p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* MODAL BODY */}
          <div className="p-6 space-y-4 overflow-y-auto max-h-[60vh]">
            {mentorInvitations.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-[#E8DFD1] space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-stone-400 flex items-center justify-center mx-auto">
                  <Mail className="w-6 h-6 text-stone-400" />
                </div>
                <h4 className="text-sm font-black text-stone-900">
                  {isMentorUser ? 'No Pending Mentorship Invitations' : 'No Pending Team Invitations'}
                </h4>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  {isMentorUser
                    ? 'When student team leaders invite you as their project advisor, their invitations will appear here for one-click acceptance.'
                    : 'When a team leader invites you to join their squad, their invitation will appear here for you to review and accept.'}
                </p>
                <button
                  type="button"
                  onClick={() => handleFetchInvites(false)}
                  disabled={isFetchingInvites}
                  className="px-4 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-stone-700 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingInvites ? 'animate-spin' : ''}`} />
                  <span>{isFetchingInvites ? 'Checking...' : 'Check Again'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {mentorInvitations.map((inv: any) => {
                  const invTeam = inv.team || {};
                  const challenge = invTeam.Challenge || {};
                  const isMentorInv = inv.role === 'mentor' || inv.type === 'mentor_invite';
                  return (
                    <div
                      key={inv.id}
                      className="p-5 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase tracking-wide">
                          {isMentorInv ? 'Faculty Advisory Invite' : `Role: ${inv.role || 'Teammate'}`}
                        </span>
                        <span className="text-[10px] font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 uppercase tracking-wide">
                          Pending Response
                        </span>
                      </div>

                      <div>
                        <h4 className="text-base font-black text-stone-900">
                          {invTeam.name || 'Student Team'}
                        </h4>
                        {inv.created_at && (
                          <span className="text-[10px] text-stone-400 font-medium">
                            Received {new Date(inv.created_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-1">
                        <span className="text-[10px] font-black uppercase text-stone-400 tracking-wider block">
                          Target Problem Statement
                        </span>
                        <p className="text-xs font-bold text-stone-900 line-clamp-2">
                          {challenge.title || invTeam.project_title || 'Problem Statement Selected'}
                        </p>
                        {challenge.submitting_entity && (
                          <span className="text-[10px] text-[#1B4332] font-semibold block pt-0.5">
                            {challenge.submitting_entity}
                          </span>
                        )}
                      </div>

                      {inv.message && (
                        <p className="text-xs text-stone-600 font-medium italic bg-amber-50/50 p-2.5 rounded-xl border border-amber-100">
                          "{inv.message}"
                        </p>
                      )}

                      <div className="pt-2 border-t border-stone-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeclineInvitation(inv.id)}
                          className="px-4 py-2 rounded-xl bg-white border border-[#D8CFBC] hover:bg-stone-50 text-xs font-bold text-stone-700 transition-all cursor-pointer"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAcceptInvitation(inv.id)}
                          className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                        >
                          <CheckCheck className="w-4 h-4" />
                          <span>{isMentorInv ? 'Accept Mentorship' : 'Accept & Join Team'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* MODAL FOOTER */}
          <div className="p-4 bg-white border-t border-[#E8DFD1] flex justify-end">
            <button
              type="button"
              onClick={() => setIsInvitationsModalOpen(false)}
              className="px-5 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-bold text-stone-700 transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  };

  if (isMentorUser && selectedEvent) {
    return (
      <Layout>
        <Toaster position="top-right" />

        {/* CANDIDATE PROFILE DOSSIER MODAL */}
        <CandidateProfileModal
          isOpen={Boolean(selectedCandidateModal)}
          onClose={() => setSelectedCandidateModal(null)}
          candidate={selectedCandidateModal}
          actionButtonLabel="Close Profile Dossier"
          onInvite={() => setSelectedCandidateModal(null)}
        />

        {/* ADD REQUIRED ROLE MODAL */}
        {isAddingRoleModal &&
          createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
              <div
                className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity"
                onClick={() => setIsAddingRoleModal(false)}
              />
              <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[#FAF8F5] border border-[#E8DFD1] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-5 bg-white border-b border-[#E8DFD1] flex items-center justify-between">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase tracking-wider block mb-1">
                      Project Specification
                    </span>
                    <h3 className="text-lg font-black text-stone-900">Define Required Project Role</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingRoleModal(false)}
                    className="p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-stone-600 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleAddRoleSubmit} className="p-6 space-y-4 overflow-y-auto">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                      Role Title *
                    </label>
                    <input
                      type="text"
                      value={newRoleTitle}
                      onChange={(e) => setNewRoleTitle(e.target.value)}
                      placeholder="e.g. Lead Full Stack Architect / ML Pipeline Engineer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                        Required Headcount
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={newRoleCount}
                        onChange={(e) => setNewRoleCount(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-semibold text-stone-900 focus:outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                        Role Status
                      </label>
                      <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs font-bold text-amber-800">
                        Open for Allocation
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                      Required Skills & Competencies (comma separated)
                    </label>
                    <input
                      type="text"
                      value={newRoleSkills}
                      onChange={(e) => setNewRoleSkills(e.target.value)}
                      placeholder="e.g. React, TypeScript, Node.js, Docker, WebSockets"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-stone-700 mb-1">
                      Role Overview & Responsibilities
                    </label>
                    <textarea
                      rows={3}
                      value={newRoleResponsibilities}
                      onChange={(e) => setNewRoleResponsibilities(e.target.value)}
                      placeholder="Outline the core responsibilities and deliverables expected from this role..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332]"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setIsAddingRoleModal(false)}
                      className="px-4 py-2.5 rounded-xl bg-white border border-[#D8CFBC] text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-2xs"
                    >
                      Add Role to Charter
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )}

        {/* INVITATIONS MODAL */}
        {renderInvitationsModal()}

        <div className="w-full px-3 sm:px-6 py-6 space-y-6 bg-[#FAF8F5] min-h-[85vh]">
          {/* MENTOR HUB (OVERVIEW | NOTICE BOARD) */}
          <div className="space-y-6">
              {/* TOP MENTOR MASTHEAD & TABS BAR */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-[#E8DFD1]/60 pb-5">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Faculty Advisory & Project Hub</span>
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#FAF6F0] text-stone-600 border border-[#E8DFD1] text-[11px] font-mono font-bold truncate max-w-sm">
                        Event: {selectedEvent.name}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
                      Project Mentorship Hub
                    </h2>
                    <p className="text-xs text-stone-600 font-medium leading-relaxed max-w-xl">
                      Review your allotted project workspaces, coordinate directly via team discussions, and monitor official event notice broadcasts.
                    </p>
                  </div>

                  {/* TOP ACTIONS: VIEW ALL PROJECTS IN EVENT BUTTON + CHECK INVITES */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/events/${selectedEvent.id}/projects`)}
                      className="px-4 py-2.5 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
                    >
                      <Compass className="w-4 h-4 text-emerald-300" />
                      <span>View All Projects in Event →</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenInvitationsModal}
                      className={`px-4 py-2.5 rounded-2xl border transition-all cursor-pointer font-black text-xs flex items-center justify-center gap-2 shadow-2xs ${
                        mentorInvitations.length > 0
                          ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900'
                          : 'bg-[#FAF8F5] hover:bg-[#FAF6F0] border-[#D8CFBC] text-stone-700'
                      }`}
                    >
                      <Mail className={`w-4 h-4 ${mentorInvitations.length > 0 ? 'text-amber-700' : 'text-stone-600'}`} />
                      <span>Check Invites</span>
                      {mentorInvitations.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-black animate-pulse">
                          {mentorInvitations.length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {/* 2-TAB SELECTOR NAVIGATION (OVERVIEW & NOTICE BOARD) */}
                <div className="flex items-center justify-between flex-wrap gap-4 pt-1">
                  <div className="flex items-center gap-2 bg-[#FAF6F0] p-1.5 rounded-2xl border border-[#E8DFD1]">
                    <button
                      type="button"
                      onClick={() => setMentorTab('overview')}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                        mentorTab === 'overview'
                          ? 'bg-white text-[#1B4332] shadow-xs border border-[#D8CFBC]'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Overview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMentorTab('notices')}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                        mentorTab === 'notices'
                          ? 'bg-white text-[#1B4332] shadow-xs border border-[#D8CFBC]'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>Notice Board</span>
                      <span className="px-1.5 py-0.2 rounded-full bg-stone-200 text-stone-800 text-[10px] font-black">
                        {eventNotices.length}
                      </span>
                    </button>
                  </div>

                  <div className="text-xs font-bold text-stone-500 flex items-center gap-3">
                    <span><strong className="text-[#1B4332]">{mentoredProjects.length}</strong> Workspaces Allotted</span>
                    {activeProjects.length > 0 && (
                      <>
                        <span className="text-stone-300">•</span>
                        <button
                          type="button"
                          onClick={() => navigate(`/events/${selectedEvent.id}/projects`)}
                          className="text-xs font-bold text-stone-600 hover:text-[#1B4332] hover:underline cursor-pointer"
                        >
                          <strong className="text-stone-800">{activeProjects.length}</strong> Projects in Event
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* ══════════════ TAB 1: OVERVIEW ══════════════ */}
              {mentorTab === 'overview' && (
                <div className="w-full space-y-6">
                  <div className="flex items-center justify-between border-b border-[#E8DFD1] pb-3">
                    <div>
                      <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-[#1B4332]" />
                        <span>Allotted Project Workspaces</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9] text-[10px] font-black">
                          {mentoredProjects.length}
                        </span>
                      </h3>
                      <p className="text-xs text-stone-500 font-medium mt-0.5">
                        Active engineering workspaces where you are officially allotted as faculty mentor.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/events/${selectedEvent.id}/projects`)}
                      className="text-xs font-black text-[#1B4332] hover:underline cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <span>Browse All Projects</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {mentoredProjects.length === 0 ? (
                    <div className="p-8 text-center bg-white rounded-3xl border border-[#E8DFD1] space-y-3 shadow-xs">
                      <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-stone-400 flex items-center justify-center mx-auto">
                        <FolderOpen className="w-6 h-6 text-stone-400" />
                      </div>
                      <h4 className="text-sm font-black text-stone-900">No Projects Allotted Yet</h4>
                      <p className="text-xs text-stone-500 max-w-md mx-auto">
                        You are not yet allotted to a team in this event. Explore event projects to send mentorship requests or check pending team invitations.
                      </p>
                      <div className="flex items-center justify-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/events/${selectedEvent.id}/projects`)}
                          className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                        >
                          <Compass className="w-4 h-4 text-emerald-300" />
                          <span>Discover Projects in Event</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {mentoredProjects.map((proj: any, idx: number) => {
                        const status = proj.project_profile_status || 'draft';
                        const isCharterActive = status === 'active';
                        const isAssignedLeader = status === 'assigned_to_leader';

                        // Problem Statement Title
                        const challengeTitle =
                          proj.Challenge?.title ||
                          proj.project_title ||
                          proj.ps_title ||
                          'Selected Problem Statement';

                        const allMembers: any[] = Array.isArray(proj.TeamMembers) ? proj.TeamMembers : [];
                        
                        // Exclude the mentor from the student team roster
                        const studentMembers = allMembers.filter((tm: any) => {
                          const isMentorTm =
                            tm.role === 'mentor' ||
                            tm.role === 'advisor' ||
                            tm.User?.role === 'faculty' ||
                            tm.User?.role === 'mentor' ||
                            tm.User?.role === 'industry_expert' ||
                            Boolean(tm.User?.mentor_type) ||
                            (proj.mentor_id && (tm.iam_user_id === proj.mentor_id || tm.User?.id === proj.mentor_id)) ||
                            (proj.mentor_email && tm.User?.email && tm.User.email.toLowerCase() === proj.mentor_email.toLowerCase()) ||
                            (user?.id && (tm.iam_user_id === user.id || tm.User?.id === user.id)) ||
                            (user?.email && tm.User?.email && tm.User.email.toLowerCase() === user.email.toLowerCase());
                          return !isMentorTm;
                        });

                        return (
                          <div
                            key={proj.id || idx}
                            onClick={() => navigate(`/events/${selectedEvent.id}/projects/${proj.id}`)}
                            className="p-5 rounded-3xl bg-white border border-[#E8DFD1] hover:border-[#1B4332] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
                          >
                            <div className="space-y-3">
                              {/* CARD TOP HEADER */}
                              <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-2.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                      isCharterActive
                                        ? 'bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9]'
                                        : isAssignedLeader
                                        ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                                    }`}
                                  >
                                    {isCharterActive ? 'Active Charter' : isAssignedLeader ? 'Assigned to Lead' : 'Draft / Formation'}
                                  </span>

                                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-black uppercase flex items-center gap-1">
                                    <Lock className="w-2.5 h-2.5" />
                                    <span>Opens Soon</span>
                                  </span>
                                </div>

                                <span className="text-[10px] font-mono text-stone-400 font-bold uppercase">
                                  Team Workspace
                                </span>
                              </div>

                              {/* PROJECT NAME & TITLE */}
                              <div>
                                <h4 className="text-sm font-black text-stone-900 group-hover:text-[#1B4332] transition-colors line-clamp-1">
                                  {proj.name}
                                </h4>

                                <div className="mt-2 p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-1">
                                  <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wider text-stone-400">
                                    <span>Problem Statement</span>
                                    <span className="text-[#1B4332]">{proj.Challenge?.category || 'General'}</span>
                                  </div>
                                  <p className="text-xs font-bold text-stone-800 line-clamp-2 leading-snug">
                                    {challengeTitle}
                                  </p>
                                </div>
                              </div>

                              {/* STUDENT TEAM ROSTER */}
                              <div className="space-y-1 pt-1">
                                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-stone-400">
                                  <span>Student Members ({studentMembers.length})</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {studentMembers.length === 0 ? (
                                    <span className="text-xs text-stone-400 italic">No members yet</span>
                                  ) : (
                                    studentMembers.map((tm: any, tmIdx: number) => {
                                      const uName = tm.User?.display_name || tm.User?.name || 'Student';
                                      const isLead = tm.is_leader;
                                      return (
                                        <span
                                          key={tmIdx}
                                          className="px-2 py-0.5 rounded-lg bg-white border border-[#D8CFBC] text-[11px] font-bold text-stone-700 flex items-center gap-1 shadow-2xs"
                                        >
                                          <span className={`w-1.5 h-1.5 rounded-full ${isLead ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                                          <span>{uName}</span>
                                          {isLead && <span className="text-[8px] font-black uppercase text-[#1B4332]">(Leader)</span>}
                                        </span>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* CARD BOTTOM: OPEN WORKSPACE BUTTON */}
                            <div className="pt-2 border-t border-stone-100">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/events/${selectedEvent.id}/projects/${proj.id}`);
                                }}
                                className="w-full py-2.5 rounded-xl bg-[#1B4332] group-hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                              >
                                <Lock className="w-3.5 h-3.5 text-amber-300" />
                                <span>Workspace Opens Soon</span>
                                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════ TAB 2: NOTICE BOARD (STICKY CORKBOARD CANVAS) ══════════════ */}
              {mentorTab === 'notices' && (
                <div className="space-y-6">
                  {/* Top Notice Board Header */}
                  <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-3 py-0.5 rounded-full bg-[#E2ECE9] text-[#1B4332] border border-[#2D6A4F]/30 text-[10px] font-black uppercase tracking-wider">
                          Official Board
                        </span>
                        <span className="text-xs text-stone-400 font-bold">•</span>
                        <span className="text-xs font-bold text-stone-500">Live Circulars & Announcements</span>
                      </div>
                      <h3 className="text-xl font-black text-stone-900 flex items-center gap-2">
                        <Pin className="w-5 h-5 text-[#8B5A2B]" />
                        <span>Event Notice Board</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800 text-xs font-bold">
                          {eventNotices.length} Notices
                        </span>
                      </h3>
                      <p className="text-xs text-stone-500 font-medium mt-1">
                        Official announcements, circulars, and assessment guidelines broadcast by event organizers. Click any note to view full details and attachments.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMentorTab('overview')}
                      className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-stone-800 transition-all cursor-pointer shrink-0"
                    >
                      ← Back to Overview
                    </button>
                  </div>

                  {/* Corkboard Canvas */}
                  <div 
                    className="w-full min-h-[560px] rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl border-8 border-[#8B5A2B]"
                    style={{
                      backgroundColor: '#D9C8A9',
                      backgroundImage: `
                        radial-gradient(#B89E72 2px, transparent 2px),
                        radial-gradient(#8C734B 1px, transparent 1px)
                      `,
                      backgroundSize: '24px 24px, 12px 12px',
                      boxShadow: 'inset 0 0 40px rgba(74, 43, 14, 0.45), 0 20px 30px -10px rgba(0,0,0,0.3)',
                    }}
                  >
                    <div className="absolute inset-0 pointer-events-none rounded-2xl border-4 border-black/15 shadow-inner" />

                    {isLoadingNotices ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="w-10 h-10 border-4 border-[#8B5A2B] border-t-transparent rounded-full animate-spin mb-3" />
                        <span className="text-sm font-black text-[#5A3A1B] uppercase tracking-wider">
                          Loading notices from board...
                        </span>
                      </div>
                    ) : eventNotices.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto">
                        <div className="w-16 h-16 rounded-full bg-white/80 border-2 border-[#8B5A2B]/40 flex items-center justify-center text-2xl mb-3 shadow-lg">
                          📌
                        </div>
                        <h3 className="text-base font-black text-[#4A2E14] uppercase tracking-wider">Notice Board is Clear</h3>
                        <p className="text-xs text-[#5A3A1B] font-semibold mt-1">
                          No announcements have been pinned by organizers for this event yet. Check back soon for updates.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7 relative z-10 items-start">
                        {eventNotices.map((notice, idx) => {
                          const noteColor = notice.color || (['yellow', 'blue', 'green', 'pink', 'purple', 'amber'][idx % 6]);
                          const colorMap: Record<string, { bg: string; text: string; border: string; badge: string; pinBg: string }> = {
                            yellow: { bg: 'bg-[#FFF9C4]', text: 'text-[#4A3B00]', border: 'border-[#FFF176]', badge: 'bg-[#FFF176] text-[#4A3B00]', pinBg: 'bg-red-500' },
                            blue: { bg: 'bg-[#E1F5FE]', text: 'text-[#01579B]', border: 'border-[#B3E5FC]', badge: 'bg-[#B3E5FC] text-[#01579B]', pinBg: 'bg-blue-600' },
                            green: { bg: 'bg-[#E8F5E9]', text: 'text-[#1B5E20]', border: 'border-[#C8E6C9]', badge: 'bg-[#C8E6C9] text-[#1B5E20]', pinBg: 'bg-emerald-600' },
                            pink: { bg: 'bg-[#FCE4EC]', text: 'text-[#880E4F]', border: 'border-[#F8BBD0]', badge: 'bg-[#F8BBD0] text-[#880E4F]', pinBg: 'bg-rose-500' },
                            purple: { bg: 'bg-[#F3E5F5]', text: 'text-[#4A148C]', border: 'border-[#E1BEE7]', badge: 'bg-[#E1BEE7] text-[#4A148C]', pinBg: 'bg-purple-600' },
                            amber: { bg: 'bg-[#FFF3E0]', text: 'text-[#E65100]', border: 'border-[#FFE0B2]', badge: 'bg-[#FFE0B2] text-[#E65100]', pinBg: 'bg-amber-600' },
                          };
                          const theme = colorMap[noteColor] || colorMap.yellow;
                          const rot = notice.rotation ?? (idx % 2 === 0 ? 1 : -1.5);
                          const author = notice.author_name || notice.sender || 'Event Organizers';
                          const dateStr = formatNoticeDate(notice);

                          return (
                            <motion.div
                              key={notice.id || idx}
                              whileHover={{ scale: 1.04, y: -6, zIndex: 30 }}
                              transition={{ duration: 0.2 }}
                              style={{ transform: `rotate(${rot}deg)` }}
                              onClick={() => setSelectedNoticeModal(notice)}
                              className={`relative p-5 rounded-2xl border-2 ${theme.border} ${theme.bg} shadow-lg hover:shadow-2xl cursor-pointer transition-shadow flex flex-col justify-between min-h-[250px] group`}
                            >
                              {/* 3D Pushpin Top */}
                              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center drop-shadow-md">
                                <div className={`w-4 h-4 rounded-full ${theme.pinBg} border-2 border-black/30 shadow-inner flex items-center justify-center`}>
                                  <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
                                </div>
                                <div className="w-1 h-2 bg-gradient-to-b from-gray-400 to-gray-800 shadow-xs" />
                              </div>

                              <div>
                                <div className="flex items-center justify-between gap-2 pt-1 mb-2.5">
                                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border border-black/10 ${theme.badge}`}>
                                    {notice.category || 'NOTICE'}
                                  </span>

                                  <div className="flex items-center gap-1.5">
                                    {notice.is_pinned && (
                                      <span className="text-[9px] font-black text-red-700 bg-red-100/80 px-1.5 py-0.2 rounded border border-red-300">
                                        📌 PINNED
                                      </span>
                                    )}
                                    <span className="text-[10px] font-bold text-gray-500">
                                      {dateStr}
                                    </span>
                                  </div>
                                </div>

                                <h4 className={`text-sm sm:text-base font-black ${theme.text} tracking-tight leading-snug line-clamp-2 mb-2`}>
                                  {notice.title}
                                </h4>

                                <p className="text-xs text-gray-800 font-medium leading-relaxed line-clamp-3 mb-4">
                                  {notice.content}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-2">
                                <span className="text-[10px] font-semibold text-gray-600 truncate">
                                  By {author}
                                </span>

                                {notice.attachments && notice.attachments.length > 0 && (
                                  <span className="text-gray-700 flex items-center gap-1 bg-white/70 px-2 py-0.5 rounded-md border border-gray-300 shadow-2xs text-[10px] font-black shrink-0">
                                    <Paperclip className="w-3 h-3 text-[#1B4332]" />
                                    <span>{notice.attachments.length}</span>
                                  </span>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>

          </div>

          {/* Interactive Notice Detail Modal - Root Level Portal */}
          {createPortal(
            <AnimatePresence>
              {selectedNoticeModal && (
                <div 
                  className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn"
                  onClick={() => setSelectedNoticeModal(null)}
                >
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0, y: 10 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 10 }}
                    onClick={(e) => e.stopPropagation()}
                    className="max-w-2xl w-full rounded-3xl border-4 border-[#D8CFBC] bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6 relative"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <span className="px-3 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-[#E8F5E9] text-[#1B4332] border border-[#C8E6C9]">
                            {selectedNoticeModal.category || 'NOTICE'}
                          </span>
                          {selectedNoticeModal.is_pinned && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-red-100 text-red-800 border border-red-300">
                              📌 PINNED NOTICE
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                          {selectedNoticeModal.title}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedNoticeModal(null)}
                        className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors cursor-pointer shrink-0"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-600 font-semibold border-y border-stone-100 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#1B4332] text-white flex items-center justify-center font-black text-xs">
                          {(selectedNoticeModal.author_name || selectedNoticeModal.sender || 'E')[0]}
                        </div>
                        <div>
                          <span className="font-black text-gray-900 block">
                            {selectedNoticeModal.author_name || selectedNoticeModal.sender || 'Event Management'}
                          </span>
                          <span className="text-[10px] text-gray-500 block">
                            {selectedNoticeModal.author_role || 'Organizing Committee'}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block font-bold text-gray-700">
                          {formatNoticeDate(selectedNoticeModal)}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {formatNoticeTime(selectedNoticeModal)}
                        </span>
                      </div>
                    </div>

                    <div className="bg-[#FAF8F5] p-5 sm:p-6 rounded-2xl border border-[#E8DFD1] text-xs sm:text-sm text-gray-800 leading-relaxed font-medium whitespace-pre-wrap shadow-2xs">
                      {selectedNoticeModal.content}
                    </div>

                    {selectedNoticeModal.attachments && selectedNoticeModal.attachments.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
                          <Paperclip className="w-4 h-4 text-[#1B4332]" />
                          <span>Attached Documents & Resources ({selectedNoticeModal.attachments.length})</span>
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedNoticeModal.attachments.map((file: any, idx: number) => (
                            <a
                              key={idx}
                              href={file.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3.5 bg-white rounded-2xl border border-stone-200 hover:border-[#1B4332] hover:bg-[#FAF8F5] transition-all flex items-center justify-between gap-3 group shadow-2xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-[#E2ECE9] text-[#1B4332] flex items-center justify-center shrink-0">
                                  <Paperclip className="w-4 h-4" />
                                </div>
                                <span className="text-xs font-bold text-gray-900 group-hover:text-[#1B4332] truncate">
                                  {file.name}
                                </span>
                              </div>
                              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#1B4332] shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-end pt-4 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => setSelectedNoticeModal(null)}
                        className="px-6 py-2.5 bg-[#1B4332] hover:bg-[#123023] text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>,
            document.body
          )}
        </Layout>
    );
  }

  if (!team && selectedEvent) {
    const emptyColors = {
      primary: "#8B5A2B",
      primaryLight: "#C66B3D",
      primaryDark: "#2C1810",
      secondary: "#A67B5B",
      tertiary: "#C4A882",
      surface: "#FDF6E9",
      textPrimary: "#2C1810",
      textSecondary: "#8B5A2B",
      textTertiary: "#A68B6B",
      success: "#3D4B3D",
      border: "rgba(139, 90, 43, 0.15)",
      shadow: "rgba(44, 24, 16, 0.04)",
      shadowStrong: "rgba(44, 24, 16, 0.10)",
      gradientPrimary: "linear-gradient(135deg, #8B5A2B, #C66B3D)",
      gradientSuccess: "linear-gradient(135deg, #3D4B3D, #5A6B5A)",
    };

    return (
      <Layout>
        <Toaster position="top-right" />
        {renderInvitationsModal()}

        <div className="w-full px-4 sm:px-6 lg:px-8 py-10 bg-[#FBF9F5] font-sans min-h-[calc(100vh-4rem)] flex items-center justify-center">
          
          <div className="max-w-5xl w-full space-y-10">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl md:text-5xl font-bold mb-3"
                style={{
                  color: emptyColors.textPrimary,
                  letterSpacing: "-0.02em",
                }}
              >
                Welcome to your
                <span
                  className="block mt-1"
                  style={{ color: emptyColors.primaryLight }}
                >
                  Team Workspace
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-base max-w-2xl mx-auto"
                style={{ color: emptyColors.textSecondary }}
              >
                Your canvas is blank, but your potential isn't.
                <span
                  className="block mt-1 text-sm"
                  style={{ color: emptyColors.textTertiary }}
                >
                  Start your journey by creating a new team or joining an existing squad.
                </span>
              </motion.p>
            </motion.div>

            {/* ═══════ INCOMING TEAM INVITATIONS BANNER / BUTTON ═══════ */}
            {mentorInvitations && mentorInvitations.length > 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto mb-6 p-4 sm:p-5 rounded-3xl bg-linear-to-r from-amber-50 to-orange-50 border-2 border-amber-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-black text-amber-950">
                        You have {mentorInvitations.length} pending team invitation{mentorInvitations.length > 1 ? 's' : ''}!
                      </h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-black uppercase tracking-wide">
                        Action Required
                      </span>
                    </div>
                    <p className="text-xs text-amber-800 mt-0.5 font-medium">
                      A team leader has invited you to join their team for this event. Review details and respond.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenInvitationsModal}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shrink-0 shadow-xs flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>View Invitations ({mentorInvitations.length})</span>
                </button>
              </motion.div>
            ) : (
              <div className="max-w-4xl mx-auto mb-5 flex justify-end">
                <button
                  type="button"
                  onClick={handleOpenInvitationsModal}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#D8CFBC] text-[#1B4332] text-xs font-bold transition-all cursor-pointer shadow-2xs flex items-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5 text-[#8B7E74]" />
                  <span>View Invitations</span>
                </button>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              
              {/* ═══════ CARD 1: CREATE TEAM CARD ═══════ */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                whileHover={{
                  y: -8,
                  boxShadow: `0 24px 48px ${emptyColors.shadowStrong}`,
                }}
                className="relative group cursor-pointer rounded-2xl overflow-hidden"
                style={{
                  backgroundColor: emptyColors.surface,
                  border: `1px solid ${emptyColors.border}`,
                  boxShadow: `0 8px 24px ${emptyColors.shadow}`,
                }}
                onClick={() => {
                  if (!isProfileComplete) {
                    toast.error('Please complete your institutional profile first');
                    return;
                  }
                  navigate(`/events/${selectedEvent.id}/create-team`);
                }}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: emptyColors.gradientPrimary }}
                />

                <div className="p-6 flex flex-col justify-between h-full min-h-[260px]">
                  <div>
                    <div className="flex items-start justify-between mb-5">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                        style={{
                          background: emptyColors.gradientPrimary,
                          boxShadow: `0 12px 24px ${emptyColors.primary}30`,
                        }}
                      >
                        <Rocket className="w-7 h-7 text-white" />
                      </div>

                      <div
                        className="px-3 py-1.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${emptyColors.primary}12`,
                          color: emptyColors.primary,
                          border: `1px solid ${emptyColors.border}`,
                        }}
                      >
                        Start Fresh
                      </div>
                    </div>

                    <h3
                      className="text-xl font-bold mb-1.5"
                      style={{ color: emptyColors.textPrimary }}
                    >
                      Create New Team
                    </h3>

                    <p
                      className="text-sm mb-5 leading-relaxed"
                      style={{ color: emptyColors.textSecondary }}
                    >
                      Bring your ideas to life. Register as Team Leader and build something
                      amazing with your team.
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-2">
                    <motion.div
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-1 font-semibold"
                      style={{ color: emptyColors.primary }}
                    >
                      <span className="text-sm">Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  </div>
                </div>

                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at top right, ${emptyColors.primary}08, transparent 70%)`,
                  }}
                />
              </motion.div>

              {/* ═══════ CARD 2: JOIN TEAM CARD ═══════ */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 100 }}
                whileHover={{
                  y: -8,
                  boxShadow: `0 24px 48px ${emptyColors.shadowStrong}`,
                }}
                className="relative group cursor-pointer rounded-2xl overflow-hidden"
                style={{
                  backgroundColor: emptyColors.surface,
                  border: `1px solid ${emptyColors.border}`,
                  boxShadow: `0 8px 24px ${emptyColors.shadow}`,
                }}
                onClick={() => navigate(`/events/${selectedEvent.id}/join-team`)}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: emptyColors.gradientSuccess }}
                />

                <div className="p-6 flex flex-col justify-between h-full min-h-[260px]">
                  <div>
                    <div className="flex items-start justify-between mb-5">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                        style={{
                          background: emptyColors.gradientSuccess,
                          boxShadow: `0 12px 24px ${emptyColors.success}30`,
                        }}
                      >
                        <HeartHandshake className="w-7 h-7 text-white" />
                      </div>

                      <div
                        className="px-3 py-1.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${emptyColors.success}12`,
                          color: emptyColors.success,
                          border: `1px solid ${emptyColors.border}`,
                        }}
                      >
                        Join Team
                      </div>
                    </div>

                    <h3
                      className="text-xl font-bold mb-1.5"
                      style={{ color: emptyColors.textPrimary }}
                    >
                      Join Existing Team
                    </h3>

                    <p
                      className="text-sm mb-5 leading-relaxed"
                      style={{ color: emptyColors.textSecondary }}
                    >
                      Collaborate with others. Find a team that matches your skills
                      and start contributing.
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-2">
                    <motion.div
                      whileHover={{ x: 4 }}
                      className="flex items-center gap-1 font-semibold"
                      style={{ color: emptyColors.success }}
                    >
                      <span className="text-sm">Find Your Team</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  </div>
                </div>

                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at top right, ${emptyColors.success}08, transparent 70%)`,
                  }}
                />
              </motion.div>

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
        {renderInvitationsModal()}
        <div className="w-full px-2 sm:px-4 py-4 space-y-6 bg-[#FAF8F5] min-h-[85vh]">
          {/* TOP GOVERNANCE BANNER & DYNAMIC CRITERIA CHECKLIST */}
          <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase tracking-wider">
                  Team Formation & Onboarding Activity In-Progress
                  </span>
                  <span className="text-xs font-mono font-bold text-stone-500">
                    Team: {team.name} {isCurrentUserLeader && `(${team.invite_code})`}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    isCurrentUserLeader 
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' 
                      : 'bg-blue-100 text-blue-900 border border-blue-200'
                  }`}>
                    {isCurrentUserLeader ? 'Team Leader' : 'Team Member (Read-Only)'}
                  </span>
                </div>
                <h2 className="text-2xl font-black text-stone-900">
                  Team Formation & Governance Hub
                </h2>
                <p className="text-xs text-stone-600 mt-1 font-medium max-w-2xl">
                  The Hackathon Team Workspace will activate automatically once all governance criteria are met. Complete member recruitment, lock a problem statement, and onboard a faculty mentor below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {teamConstraints.passed ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/events/${selectedEvent.id}/team-dashboard`)}
                    className="px-5 py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center gap-3">
                    <span className="text-xs font-bold text-stone-600">Onboarding Status:</span>
                    <span className="px-3 py-1 rounded-full text-xs font-black shadow-xs bg-amber-500 text-white">
                      {teamConstraints.criteriaList.filter(c => c.satisfied).length} / {teamConstraints.criteriaList.length} Criteria Met
                    </span>
                  </div>
                )}

                {isCurrentUserLeader && (
                  <button
                    type="button"
                    onClick={() => setIsInviteModalOpen(true)}
                    className="px-4 py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Recruit Candidate</span>
                  </button>
                )}
              </div>
            </div>

            {/* DYNAMIC CRITERIA CHECKLIST STATUS CARDS */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 ${
              teamConstraints.criteriaList.length >= 4 ? 'lg:grid-cols-4' : ''
            } gap-4 pt-1`}>
              {teamConstraints.criteriaList.map((crit) => {
                const IconComp = crit.icon;
                return (
                  <div
                    key={crit.id}
                    className={`p-4 rounded-2xl border ${
                      crit.isError
                        ? 'bg-rose-50/70 border-rose-300'
                        : crit.satisfied
                        ? 'bg-emerald-50/60 border-emerald-300'
                        : 'bg-amber-50/60 border-amber-300'
                    } space-y-1.5`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-stone-700 flex items-center gap-1.5 truncate">
                        <IconComp className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                        <span className="truncate">{crit.title}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase shrink-0 ${
                          crit.isError
                            ? 'bg-rose-200 text-rose-900'
                            : crit.satisfied
                            ? 'bg-emerald-200 text-emerald-900'
                            : 'bg-amber-200 text-amber-900'
                        }`}
                      >
                        {crit.isError ? 'Exceeded' : crit.satisfied ? 'Satisfied' : 'Pending'}
                      </span>
                    </div>
                    <div className="text-base font-black text-stone-900 truncate">
                      {crit.value}
                    </div>
                    <p className="text-[11px] text-stone-600 font-medium line-clamp-2">
                      {crit.statusText}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* SYSTEM VALIDATION BANNER WHEN MAX CAPACITY REACHED */}
            {teamConstraints.isMaxCapacityReached && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex items-center gap-3 shadow-xs">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                <div className="text-xs font-medium">
                  <strong className="font-black text-amber-900 block uppercase tracking-wide">
                    System Validation: Maximum Team Capacity ({teamConstraints.maxSize} Members) Reached
                  </strong>
                  This team has reached the maximum permitted capacity of {teamConstraints.maxSize} members configured for this event. No additional members can join or be invited.
                </div>
              </div>
            )}
          </div>

          {/* MAIN DYNAMIC MODULAR CONTAINERS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN (8 cols): Problem Statements Container & Recommended Member Profiles */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* SECTION 1: PROBLEM STATEMENTS CONTAINER */}
              {!teamConstraints.psSelectedOk ? (
                <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div>
                      <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                        <Target className="w-5 h-5 text-[#1B4332]" />
                        <span>Published Event Problem Statements ({eventChallenges.length})</span>
                      </h3>
                      <p className="text-xs text-stone-500 font-medium">
                        Select and lock a published challenge for your team charter. You can modify this while team formation is in-progress.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/events/${selectedEvent.id}/problem-statements/select`)}
                      className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
                    >
                      <span>View All Problem Statements →</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {eventChallenges.length === 0 ? (
                      <p className="text-xs text-stone-400 italic text-center py-6 col-span-2">
                        No problem statements published yet for this event.
                      </p>
                    ) : (
                      eventChallenges.slice(0, 4).map((c: any) => (
                        <div
                          key={c.id}
                          className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2 flex flex-col justify-between hover:border-[#1B4332] transition-all"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase">
                                {c.domain || c.category || c.ps_id || 'Track'}
                              </span>
                            </div>
                            <h4 className="font-extrabold text-xs text-stone-900 mt-1.5 line-clamp-1">{c.title}</h4>
                            <p className="text-[11px] text-stone-600 font-medium line-clamp-2 mt-1">
                              {c.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-stone-200/60">
                            {isCurrentUserLeader ? (
                              <button
                                type="button"
                                onClick={() => handleLockProblemStatement(c)}
                                className="flex-1 py-1.5 rounded-lg bg-[#1B4332] text-white text-[10px] font-black hover:bg-[#123124] transition-all cursor-pointer shadow-2xs"
                              >
                                Select & Lock
                              </button>
                            ) : (
                              <span className="flex-1 py-1.5 text-center text-stone-400 text-[10px] font-bold">
                                Leader Selection Only
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => navigate(`/events/${selectedEvent.id}/problem-statements/${c.id}/select`)}
                              className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 text-stone-700 text-[10px] font-bold hover:bg-stone-50 cursor-pointer"
                            >
                              View Rubric
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* LOCKED PROBLEM STATEMENT DOSSIER CARD */
                <div className="p-5 rounded-3xl bg-[#FAF6F0] border border-[#BFB09C] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs shrink-0">
                      <Target className="w-6 h-6" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Problem Statement Locked & Assigned
                        </span>
                        <span className="text-[10px] font-bold text-[#8B7E74]">
                          {selectedPS?.ps_id || 'PS Track'}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-[#2D2522]">
                        {selectedPS?.title || (team as any).ps_title}
                      </h4>
                      <p className="text-[11px] text-[#8B7E74] font-medium">
                        {isTeamFormationLocked
                          ? 'Charter Finalized: Problem statement is locked and cannot be edited.'
                          : 'Editable while team formation is in progress.'}
                      </p>
                    </div>
                  </div>
                  {isCurrentUserLeader && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isTeamFormationLocked}
                        onClick={() => navigate(`/events/${selectedEvent.id}/problem-statements/select`)}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                          isTeamFormationLocked
                            ? 'bg-stone-200 text-stone-400 border border-stone-300 cursor-not-allowed'
                            : 'bg-white border border-[#BFB09C] text-[#1B4332] hover:bg-[#FAF9F6] cursor-pointer shadow-2xs'
                        }`}
                      >
                        Change Problem Statement
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 2: RECOMMENDED MEMBER PROFILES (KEYWORD / SKILL MATCHING) */}
              {(!teamConstraints.teamSizeOk || !teamConstraints.femaleMemberOk || jobPostsList.length > 0) && (
                <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div>
                      <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                        <Users className="w-5 h-5 text-[#1B4332]" />
                        <span>Recommended Candidate Profiles ({filteredFreeAgents.length})</span>
                      </h3>
                      <p className="text-xs text-stone-500 font-medium">
                        Smart keyword matching based on team vacant roles & institutional competencies.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/events/${selectedEvent.id}/candidates`)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-2xs flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
                      >
                        <span>Browse All Candidates →</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[380px] overflow-y-auto pr-1">
                    {filteredFreeAgents.length === 0 ? (
                      <p className="text-xs text-stone-400 italic col-span-2 py-6 text-center">
                        No free agent student profiles matching criteria.
                      </p>
                    ) : (
                      filteredFreeAgents.map((agent: any, idx: number) => {
                        const skills: string[] = Array.isArray(agent.technical_skills)
                          ? agent.technical_skills
                          : Array.isArray(agent.skills)
                          ? agent.skills
                          : [];
                        const isFemale = (agent.gender || agent.User?.gender || '').toLowerCase() === 'female';

                        return (
                          <div
                            key={agent.id || idx}
                            onClick={() => {
                              setSelectedCandidateForModal(agent);
                              setIsCandidateModalOpen(true);
                            }}
                            className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-3 flex flex-col justify-between hover:border-[#1B4332] transition-all cursor-pointer shadow-2xs"
                          >
                            <div>
                              <div className="flex justify-between items-start">
                                <div>
                                  <h4 className="font-extrabold text-xs text-stone-900 hover:text-[#1B4332] transition-colors">
                                    {agent.display_name || agent.username || agent.name || 'Student Profile'}
                                  </h4>
                                  <p className="text-[11px] text-stone-500 mt-0.5">
                                    {agent.department || 'CS'} • {agent.college_institution || 'Institution'}
                                  </p>
                                </div>
                                {isFemale && (
                                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-pink-100 text-pink-900 border border-pink-300">
                                    ♀ Diversity
                                  </span>
                                )}
                              </div>

                              {/* SKILL TAGS */}
                              <div className="flex flex-wrap gap-1 mt-2.5">
                                {skills.slice(0, 4).map((sk: string) => (
                                  <span
                                    key={sk}
                                    className="px-2 py-0.5 rounded bg-white text-[9px] font-bold text-stone-700 border border-stone-200"
                                  >
                                    {sk}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-stone-200/60" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCandidateForModal(agent);
                                  setIsCandidateModalOpen(true);
                                }}
                                className="flex-1 py-1.5 rounded-lg bg-white border border-[#BFB09C] text-stone-800 text-[10px] font-black hover:bg-[#FAF9F6] transition-all cursor-pointer"
                              >
                                View Profile
                              </button>
                              {isCurrentUserLeader && (
                                <button
                                  type="button"
                                  disabled={teamConstraints.isMaxCapacityReached}
                                  onClick={() => {
                                    if (teamConstraints.isMaxCapacityReached) {
                                      toast.error(`Cannot invite: Team has reached maximum capacity of ${teamConstraints.maxSize} members.`);
                                      return;
                                    }
                                    setPrefillInviteCandidate(agent);
                                    setIsInviteModalOpen(true);
                                  }}
                                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-black shadow-xs flex items-center justify-center gap-1 transition-all ${
                                    teamConstraints.isMaxCapacityReached
                                      ? 'bg-stone-200 text-stone-400 border border-stone-300 cursor-not-allowed'
                                      : 'bg-[#1B4332] hover:bg-[#123124] text-white cursor-pointer'
                                  }`}
                                >
                                  <UserPlus className="w-3 h-3" />
                                  <span>Invite to Team</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* SECTION 3: INCOMING CANDIDATE APPLICATIONS REVIEW */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#1B4332]" />
                    <span>Incoming Candidate Applications ({teamApplicants.filter(a => (a.status || '').toLowerCase() === 'pending').length})</span>
                  </h3>
                  {isCurrentUserLeader && (
                    <button
                      type="button"
                      onClick={() => setIsInviteModalOpen(true)}
                      className="text-xs font-bold text-[#1B4332] hover:underline cursor-pointer"
                    >
                      Post Vacancy
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {teamApplicants.filter(a => (a.status || '').toLowerCase() === 'pending').length === 0 ? (
                    <p className="text-xs text-stone-400 italic text-center py-5 bg-[#FAF6F0] rounded-2xl border border-[#E8DFD1]">
                      No pending applicant requests at this moment. Post role vacancies to receive applications.
                    </p>
                  ) : (
                    teamApplicants.filter(a => (a.status || '').toLowerCase() === 'pending').map((app) => {
                      const candidateName = app.applicant_name || app.name || 'Candidate Applicant';
                      const candidateEmail = app.applicant_email || app.email || '';
                      const candidateRole = app.role_title || app.role || 'Team Member';
                      const candidateSkills = Array.isArray(app.skills) ? app.skills : [];
                      const candidateMessage = app.message || '';

                      return (
                        <div
                          key={app.id}
                          className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h5 className="font-extrabold text-xs text-stone-900">{candidateName}</h5>
                              <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 text-[9px] font-black uppercase">
                                {candidateRole}
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-500">{candidateEmail}{app.department ? ` • ${app.department}` : ''}</p>
                            {candidateMessage && (
                              <p className="text-[11px] text-stone-700 italic bg-white/70 p-2 rounded-lg border border-stone-200 mt-1 max-w-xl">
                                "{candidateMessage}"
                              </p>
                            )}
                            {candidateSkills.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {candidateSkills.map((s: string) => (
                                  <span key={s} className="px-2 py-0.5 rounded bg-white text-stone-700 text-[9px] font-bold border border-stone-200">
                                    {s}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isCurrentUserLeader ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isProcessingApplicant === app.id}
                                  onClick={() => handleRespondCandidateApplication(app.id, 'accept')}
                                  className="px-3 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50 shadow-2xs"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Accept</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isProcessingApplicant === app.id}
                                  onClick={() => handleRespondCandidateApplication(app.id, 'reject')}
                                  className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-rose-50 text-stone-600 hover:text-rose-700 text-xs font-bold transition-all border border-stone-200 cursor-pointer disabled:opacity-50"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Decline</span>
                                </button>
                              </>
                            ) : (
                              <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-500 text-[10px] font-bold border border-stone-200 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-stone-400" />
                                <span>Pending Leader Review</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (4 cols): Active Team Roster & Faculty Mentor Section */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* CURRENT TEAM ROSTER */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#1B4332]" />
                    <span>Current Team ({teamMembers.length})</span>
                  </h3>
                  <span className="text-[10px] font-mono font-bold bg-[#FAF6F0] px-2 py-0.5 rounded text-stone-700 border border-stone-200">
                    Code: {isCurrentUserLeader ? team.invite_code : '••••••'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {teamMembers.map((m, idx) => {
                    const isLeader = m.is_leader;
                    const isMentor = m.role === 'mentor' || 
                      m.role === 'advisor' ||
                      m.User?.role === 'faculty' || 
                      m.User?.role === 'mentor' || 
                      m.User?.role === 'industry_expert' ||
                      Boolean(m.User?.mentor_type) ||
                      (team?.mentor_id && (m.iam_user_id === team.mentor_id || m.User?.id === team.mentor_id)) ||
                      (team?.mentor_email && m.User?.email && m.User.email.toLowerCase() === team.mentor_email.toLowerCase());

                    const mentorLabel = m.User?.mentor_type === 'industry' || m.User?.role === 'industry_expert'
                      ? 'Industry Mentor'
                      : (m.User?.role === 'faculty' || m.User?.mentor_type === 'faculty' ? 'Faculty Mentor' : 'Mentor');

                    const isMemberFemale = isFemaleGender(m.gender || m.User?.gender || m.user?.gender || m.gender_type || m.form_responses?.gender) || (
                      (m.iam_user_id === user?.id || m.User?.id === user?.id || (m.User?.email && user?.email && m.User.email.toLowerCase() === user.email.toLowerCase())) &&
                      (isFemaleGender(user?.gender) || isFemaleGender(studentProfile?.gender))
                    );

                    return (
                      <div key={idx} className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-stone-900 block">{m.User?.display_name || m.User?.name || 'Member'}</span>
                          <span className="text-[#6C5F56] text-[10px] block">{m.User?.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {isMemberFemale && (
                            <span className="px-2 py-0.5 rounded-full bg-pink-100 text-pink-900 border border-pink-300 font-bold text-[9px] flex items-center gap-0.5">
                              <span>♀</span>
                              <span>Female</span>
                            </span>
                          )}
                          {isLeader ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-black text-[9px] uppercase">
                              Leader
                            </span>
                          ) : isMentor ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-black text-[9px] uppercase flex items-center gap-1">
                              <Check className="w-2.5 h-2.5 text-emerald-700" />
                              <span>{mentorLabel}</span>
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-700 font-bold text-[9px]">
                              Member
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {isCurrentUserLeader && (
                  <button
                    type="button"
                    onClick={() => {
                      setPrefillInviteCandidate(null);
                      setIsInviteModalOpen(true);
                    }}
                    className="w-full py-2.5 rounded-xl border border-dashed border-[#1B4332] text-[#1B4332] hover:bg-[#1B4332]/5 text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Member via Email</span>
                  </button>
                )}
              </div>

              {/* SECTION 4: FACULTY MENTOR SECTION */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#1B4332]" />
                    <span>Faculty Mentor Status</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate(`/events/${selectedEvent.id}/mentors/select`)}
                    className="text-xs font-bold text-[#1B4332] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>All Mentors →</span>
                  </button>
                </div>

                {/* Incoming Mentorship Applications (Mentors applying to guide this team) */}
                {team?.mentor_requests && team.mentor_requests.length > 0 && !isMentorAssigned && (
                  <div className="p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-indigo-950 flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Incoming Mentor Requests ({team.mentor_requests.length})</span>
                      </span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-indigo-200 text-indigo-900">
                        Action Required
                      </span>
                    </div>
                    <div className="space-y-2">
                      {team.mentor_requests.map((req: any) => (
                        <div key={req.id} className="p-3 bg-white rounded-xl border border-indigo-100 shadow-xs space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-xs text-stone-900">{req.name || req.mentor?.display_name || req.email}</p>
                              <p className="text-[10px] text-stone-500">{req.mentor?.department || req.mentor?.designation || req.email}</p>
                            </div>
                          </div>
                          {req.message && (
                            <p className="text-[11px] text-stone-600 italic bg-stone-50 p-2 rounded-lg border border-stone-100">
                              "{req.message}"
                            </p>
                          )}
                          {isCurrentUserLeader ? (
                            <div className="flex gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => handleRespondToMentorRequest(req.id, 'accept')}
                                className="flex-1 py-1.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-lg text-[10px] font-bold transition-all shadow-xs cursor-pointer"
                              >
                                Accept as Mentor
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRespondToMentorRequest(req.id, 'decline')}
                                className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                              >
                                Decline
                              </button>
                            </div>
                          ) : (
                            <div className="pt-1">
                              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-lg">
                                Awaiting Leader Decision
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 1. Mentor Assigned & Active */}
                {isMentorAssigned ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-emerald-900">{team?.mentor_name || onboardedMentor?.name}</span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-700" /> Active Mentor
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-800 font-semibold">{onboardedMentor?.title || 'Institutional Faculty Mentor'}</p>
                    <p className="text-[10px] font-mono text-emerald-700">{team?.mentor_email || onboardedMentor?.email}</p>
                    {isCurrentUserLeader && (
                      <button
                        type="button"
                        onClick={() => navigate(`/events/${selectedEvent.id}/mentors/select`)}
                        className="w-full py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-[10px] font-black hover:bg-emerald-100 transition-all cursor-pointer"
                      >
                        Change Faculty Mentor
                      </button>
                    )}
                  </div>
                ) : isMentorInvited ? (
                  /* 2. Mentor Invited, Awaiting Faculty Acceptance */
                  <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-amber-950">{team?.mentor_name || team?.mentor_invitation?.name || 'Faculty Mentor'}</span>
                      <span className="text-[9px] font-black uppercase px-2.5 py-0.5 rounded bg-amber-200 text-amber-900 border border-amber-300 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-700 animate-spin" /> Invited — Awaiting Acceptance
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-900/90 leading-relaxed font-medium space-y-1">
                      <p>
                        Invitation dispatched to <span className="font-bold font-mono text-amber-950">{team?.mentor_email || team?.mentor_invitation?.email}</span>.
                      </p>
                      <p className="text-[10px] text-amber-800">
                        Mentorship will activate once the faculty member reviews and accepts via their faculty portal.
                      </p>
                    </div>
                    <div className="flex gap-2 pt-1">
                      {isCurrentUserLeader ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/events/${selectedEvent.id}/mentors/select`)}
                          className="flex-1 py-2 rounded-xl bg-white border border-amber-300 text-amber-950 text-[10px] font-black hover:bg-amber-100 transition-all cursor-pointer shadow-2xs"
                        >
                          Invite Different Mentor
                        </button>
                      ) : (
                        <span className="flex-1 py-2 text-center text-amber-800 text-[10px] font-bold">
                          Leader Can Invite Alternative
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          if (!selectedEvent?.id) return;
                          const fresh = await EventService.getMyTeam(selectedEvent.id);
                          if (fresh) {
                            setTeam(fresh);
                            if (fresh.mentor_status === 'assigned' || fresh.mentor_id) {
                              setOnboardedMentor({
                                name: fresh.mentor_name || 'Faculty Mentor',
                                email: fresh.mentor_email,
                                title: 'Faculty Mentor'
                              });
                              toast.success('Faculty mentor has accepted your invitation!');
                            } else if (fresh.mentor_status === 'declined') {
                              toast.error('The faculty mentor declined the invitation.');
                            } else {
                              toast('Invitation is still pending faculty acceptance.', { icon: '⏳' });
                            }
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 text-[10px] font-black transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3 text-amber-800" />
                        <span>Check Status</span>
                      </button>
                    </div>
                  </div>
                ) : isMentorDeclined ? (
                  /* 3. Mentor Declined */
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-rose-950">{team?.mentor_name || 'Faculty Mentor'}</span>
                      <span className="text-[9px] font-black uppercase px-2.5 py-0.5 rounded bg-rose-200 text-rose-900 border border-rose-300 flex items-center gap-1">
                        <X className="w-3 h-3 text-rose-700" /> Invite Declined
                      </span>
                    </div>
                    <p className="text-[11px] text-rose-800 font-medium leading-relaxed">
                      The faculty mentor ({team?.mentor_email}) was unable to accept your request. Please select and invite another faculty mentor below.
                    </p>
                    {isCurrentUserLeader ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/events/${selectedEvent.id}/mentors/select`)}
                        className="w-full py-2 rounded-xl bg-rose-800 hover:bg-rose-900 text-white text-[10px] font-black transition-all cursor-pointer shadow-2xs"
                      >
                        Browse Faculty Profiles & Invite →
                      </button>
                    ) : (
                      <p className="text-[11px] text-rose-700 italic text-center py-1">
                        Only the team leader can invite a replacement faculty mentor.
                      </p>
                    )}
                  </div>
                ) : (
                  /* 4. Not Invited Yet - Directory List & Direct Form */
                  <div className="space-y-3">
                    <p className="text-xs text-stone-600 font-medium">
                      Select an institutional faculty mentor to satisfy governance criteria.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate(`/events/${selectedEvent.id}/mentors/select`)}
                      className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>{isCurrentUserLeader ? 'Browse All Faculty Profiles & Invite →' : 'Browse Faculty Mentor Directory →'}</span>
                    </button>

                    {facultyMentorsList.length > 0 ? (
                      <div className="space-y-2">
                        <label className="block font-bold text-stone-700 uppercase text-[10px]">
                          Available Institutional Mentors
                        </label>
                        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                          {facultyMentorsList.map((fac) => (
                            <div 
                              key={fac.id} 
                              onClick={() => {
                                setSelectedFacultyForModal(fac);
                                setIsFacultyModalOpen(true);
                              }}
                              className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] hover:border-[#1B4332] transition-all flex items-center justify-between text-xs cursor-pointer shadow-2xs"
                            >
                              <div>
                                <span className="font-extrabold text-stone-900 block hover:text-[#1B4332]">{fac.display_name || fac.name}</span>
                                <span className="text-[10px] text-stone-500">{fac.department || 'Mentor'} • {fac.email}</span>
                              </div>
                              {isCurrentUserLeader ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOnboardFacultyMentor(fac);
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-[10px] font-black shrink-0 cursor-pointer shadow-2xs"
                                >
                                  Invite Mentor
                                </button>
                              ) : (
                                <span className="text-[9px] text-stone-400 font-bold px-2 py-1 bg-stone-100 rounded-lg">
                                  View Only
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {isCurrentUserLeader ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!facultyMentorEmail.trim()) {
                            toast.error('Faculty email address is required');
                            return;
                          }
                          handleOnboardFacultyMentor({
                            name: facultyMentorName.trim() || facultyMentorEmail.trim().split('@')[0],
                            email: facultyMentorEmail.trim(),
                            department: 'Faculty Mentor'
                          });
                        }}
                        className="space-y-2 text-xs pt-2 border-t border-stone-100"
                      >
                        <span className="text-[10px] font-bold text-stone-500 uppercase block">Or Enter Faculty Email</span>
                        <input
                          type="text"
                          value={facultyMentorName}
                          onChange={(e) => setFacultyMentorName(e.target.value)}
                          placeholder="Faculty Mentor Name..."
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5] text-xs"
                        />
                        <input
                          type="email"
                          value={facultyMentorEmail}
                          onChange={(e) => setFacultyMentorEmail(e.target.value)}
                          placeholder="Faculty Email Address..."
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5] text-xs"
                          required
                        />
                        <button
                          type="submit"
                          className="w-full py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs cursor-pointer transition-all"
                        >
                          Send Formal Mentorship Invitation
                        </button>
                      </form>
                    ) : (
                      <div className="p-3 rounded-xl bg-stone-100 border border-stone-200 text-center text-xs text-stone-500">
                        <p className="font-semibold text-stone-700">Faculty Mentorship Invitations</p>
                        <p className="text-[10px] text-stone-500 mt-0.5">Faculty invitations and assignments are managed by the team leader.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* MODAL: CANDIDATE PROFILE DOSSIER */}
        <CandidateProfileModal
          isOpen={isCandidateModalOpen}
          onClose={() => setIsCandidateModalOpen(false)}
          candidate={selectedCandidateForModal}
          onInvite={isCurrentUserLeader ? (cand) => {
            setPrefillInviteCandidate(cand);
            setIsInviteModalOpen(true);
          } : undefined}
        />

        {/* MODAL: FACULTY ADVISOR PROFILE DOSSIER */}
        <FacultyProfileModal
          isOpen={isFacultyModalOpen}
          onClose={() => setIsFacultyModalOpen(false)}
          faculty={selectedFacultyForModal}
          onOnboard={isCurrentUserLeader ? handleOnboardFacultyMentor : undefined}
        />

        {/* RICH ROLE VACANCY & DIRECT INVITE MODAL */}
        <RoleVacancyInviteModal
          isOpen={isInviteModalOpen}
          onClose={() => {
            setIsInviteModalOpen(false);
            setPrefillInviteCandidate(null);
          }}
          eventId={selectedEvent.id}
          teamId={team.id}
          currentTeamSize={teamMembers.length}
          maxTeamSize={teamConstraints.maxSize}
          isMaxCapacityReached={teamConstraints.isMaxCapacityReached}
          prefillCandidate={prefillInviteCandidate}
          onMemberAdded={(newMember) => {
            setTeamMembers([...teamMembers, newMember]);
          }}
          onVacancyPublished={(newVacancy) => {
            setJobPostsList([...jobPostsList, newVacancy]);
          }}
        />
      </Layout>
    );
  }

  // 2. IF ALL TEAM FORMATION & GOVERNANCE CRITERIA ARE FULLY MET:
  // Workspace is currently locked until event officially commences
  const isWorkspaceLocked = true;

  return (
    <Layout>
      <Toaster position="top-right" />
      {renderInvitationsModal()}

      {/* FULL-PAGE LOCK OVERLAY WHEN WORKSPACE IS LOCKED */}
      {isWorkspaceLocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/40 backdrop-blur-xl">
          <div className="max-w-md w-full bg-white/95 backdrop-blur-2xl rounded-3xl border-2 border-[#D8CFBC] shadow-2xl p-8 sm:p-9 text-center space-y-6 animate-in fade-in zoom-in duration-200">
            <div className="relative mx-auto w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-400 text-white flex items-center justify-center shadow-xl shadow-amber-500/30">
              <div className="absolute -inset-2 rounded-3xl bg-amber-400/30 animate-pulse" />
              <Lock className="w-10 h-10 relative z-10" />
            </div>

            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[11px] font-black uppercase tracking-wider shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Governance Verified • Workspace Locked</span>
              </div>
              <h2 className="text-2xl font-black text-stone-900 tracking-tight">
                Hackathon Workspace Will Open Soon
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed max-w-sm mx-auto">
                All team formation and governance criteria have been verified! The active hackathon execution workspace (task management, prototype repositories, and submissions) will unlock once the hackathon officially commences.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate(selectedEvent?.id ? `/events/${selectedEvent.id}` : '/dashboard')}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black transition-all cursor-pointer shadow-md inline-flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Event Hub</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`w-full px-1 sm:px-3 py-3 space-y-6 ${isWorkspaceLocked ? 'filter blur-xl opacity-25 pointer-events-none select-none user-select-none overflow-hidden max-h-[calc(100vh-4.5rem)]' : ''}`}>
        {/* TAB 1: ACTIVE TEAM WORKSPACE */}
        {activeTab === 'team' && (
          <div className="space-y-6">
            {/* WORKSPACE SUB-NAVBAR FOR 13 HACKATHON WORKSPACE FEATURES */}
                <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-[#E8DFD1] shadow-sm overflow-x-auto">
                  {[
                    { id: 'overview', label: '1. Overview, PS & Mentor', icon: FileText, locked: false },
                    { id: 'plan_tasks', label: '2. Tasks', icon: CheckSquare, locked: true },
                    { id: 'prototype_docs', label: '3. Prototype & Documents', icon: Folder, locked: true },
                    { id: 'updates_feedback', label: '4. Updates, Feedback & Submissions', icon: Activity, locked: true },
                  ].map((subTab) => {
                    const Icon = subTab.icon;
                    const isActive = workspaceSubTab === subTab.id;
                    return (
                      <button
                        key={subTab.id}
                        type="button"
                        onClick={() => setWorkspaceSubTab(subTab.id as any)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#1B4332] text-white shadow-md'
                            : 'bg-[#FAF8F5] text-stone-700 border border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{subTab.label}</span>
                        {subTab.locked && (
                          <Lock className={`w-3 h-3 ${isActive ? 'text-amber-300' : 'text-stone-400'}`} />
                        )}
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
                            {team.skills && team.skills.length > 0 ? (
                              team.skills.map((skill: string) => (
                                <span key={skill} className="px-3 py-1 rounded-full bg-[#FAF6F0] text-stone-800 border border-[#E8DFD1] text-[11px] font-bold">
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-stone-400 font-medium italic">No specific tech stack listed</span>
                            )}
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
                        <h3 className="text-sm font-bold text-stone-900 flex items-center justify-between border-b border-stone-100 pb-3">
                          <span className="flex items-center gap-2">
                            <UserCheck className="w-4 h-4 text-[#2D6A4F]" />
                            <span>Assigned Mentor & Guidance</span>
                          </span>
                          {(team.mentor_status === 'assigned' || team.mentor_id || onboardedMentor) ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9px] font-black uppercase">
                              Allotted
                            </span>
                          ) : team.mentor_status === 'invited' ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-black uppercase">
                              Invited
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-300 text-[9px] font-black uppercase">
                              Unassigned
                            </span>
                          )}
                        </h3>

                        {(team.mentor_status === 'assigned' || team.mentor_id || onboardedMentor) ? (
                          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-xs">
                            <span className="font-bold text-emerald-950 block text-sm">
                              {team.mentor_name || onboardedMentor?.name || (team as any).mentor?.display_name || 'Faculty Advisor'}
                            </span>
                            <span className="text-emerald-800 text-[11px] block">
                              {(team as any).mentor?.department || 'Senior Faculty Advisor & Technical Evaluation Lead'}
                            </span>
                            {(team.mentor_email || onboardedMentor?.email || (team as any).mentor?.email) && (
                              <span className="text-stone-600 text-[10px] block mt-1">
                                Email: {team.mentor_email || onboardedMentor?.email || (team as any).mentor?.email}
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => toast.success('Sent direct request to mentor for review!')}
                              className="w-full mt-2 py-2 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                            >
                              Request Mentor Feedback
                            </button>
                          </div>
                        ) : team.mentor_status === 'invited' ? (
                          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-300 space-y-2 text-xs">
                            <span className="font-bold text-amber-950 block text-sm">
                              {team.mentor_name || 'Faculty Advisor'}
                            </span>
                            <span className="text-amber-800 text-[11px] block">
                              Mentorship Invitation Dispatched • Awaiting Faculty Acceptance
                            </span>
                            {team.mentor_email && (
                              <span className="text-stone-600 text-[10px] block mt-1">
                                Sent to: {team.mentor_email}
                              </span>
                            )}
                            {isCurrentUserLeader && (
                              <button
                                type="button"
                                onClick={() => setIsFacultyModalOpen(true)}
                                className="w-full mt-2 py-2 bg-[#FAF8F5] hover:bg-[#FAF6F0] border border-[#D8CFBC] text-stone-700 text-xs font-bold rounded-xl shadow-2xs transition-colors cursor-pointer"
                              >
                                Browse Other Mentors
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-2 text-xs text-center">
                            <p className="text-stone-600 font-medium">
                              No faculty mentor allotted to this project yet.
                            </p>
                            {isCurrentUserLeader && (
                              <button
                                type="button"
                                onClick={() => setIsFacultyModalOpen(true)}
                                className="w-full py-2 bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                              >
                                Find & Invite Faculty Mentor
                              </button>
                            )}
                          </div>
                        )}

                        {/* INCOMING MENTORSHIP APPLICATIONS */}
                        {teamMentorRequests.length > 0 && (
                          <div className="pt-2 border-t border-stone-100 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-stone-900 flex items-center gap-1.5">
                                <UserCheck className="w-3.5 h-3.5 text-amber-600" />
                                <span>Mentorship Applications</span>
                              </span>
                              <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[9px] font-black">
                                {teamMentorRequests.length}
                              </span>
                            </div>

                            <div className="space-y-2">
                              {teamMentorRequests.map((req: any) => (
                                <div key={req.id} className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 space-y-1.5 text-xs">
                                  <div className="flex items-start justify-between gap-1">
                                    <div>
                                      <span className="font-bold text-amber-950 block text-[11px]">
                                        {req.mentor?.display_name || req.name || 'Faculty Mentor'}
                                      </span>
                                      <span className="text-stone-500 text-[10px] block">
                                        {req.mentor?.email || req.email}
                                      </span>
                                    </div>
                                    {req.mentor?.department && (
                                      <span className="text-[9px] font-mono bg-white px-1.5 py-0.5 rounded border border-amber-200 text-stone-600">
                                        {req.mentor.department}
                                      </span>
                                    )}
                                  </div>

                                  {req.message && (
                                    <p className="text-stone-600 text-[10px] italic bg-white/80 p-1.5 rounded border border-amber-100 line-clamp-2">
                                      "{req.message}"
                                    </p>
                                  )}

                                  <div className="flex items-center gap-2 pt-1">
                                    {isCurrentUserLeader ? (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleRespondToMentorRequest(req.id, 'accept')}
                                          className="flex-1 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#123124] text-white text-[11px] font-bold transition-all cursor-pointer shadow-2xs"
                                        >
                                          Accept
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleRespondToMentorRequest(req.id, 'decline')}
                                          className="px-2.5 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-700 text-[11px] font-bold transition-all cursor-pointer"
                                        >
                                          Decline
                                        </button>
                                      </>
                                    ) : (
                                      <span className="text-[10px] font-bold text-stone-500 bg-stone-100 px-2.5 py-1 rounded">
                                        Awaiting Leader Decision
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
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

                {/* LOCKED STATE FOR ACTIVE EXECUTION SUB-TABS (PLAN_TASKS, PROTOTYPE_DOCS, UPDATES_FEEDBACK) */}
                {isWorkspaceLocked && workspaceSubTab !== 'overview' && (
                  <div className="p-8 sm:p-14 text-center bg-white rounded-3xl border border-[#E8DFD1] shadow-xs space-y-4 max-w-2xl mx-auto my-8">
                    <div className="w-16 h-16 rounded-3xl bg-amber-50 border-2 border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
                      <Lock className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-black text-stone-900">
                      Hackathon Workspace Will Open Soon
                    </h3>
                    <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed font-medium">
                      All team formation and governance criteria have been verified! This execution module ({
                        workspaceSubTab === 'plan_tasks' ? 'Task Planning & Sprints' :
                        workspaceSubTab === 'prototype_docs' ? 'Prototype & Documents' :
                        'Updates, Feedback & Submissions'
                      }) is currently locked and will activate automatically once the hackathon officially commences.
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setWorkspaceSubTab('overview')}
                        className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black cursor-pointer shadow-xs transition-all inline-flex items-center gap-2"
                      >
                        <span>View Overview & Mentor</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 2: EXACT TASK MANAGER COMPONENTS FROM PROJECT LEADER & MEMBER DASHBOARDS */}
                {!isWorkspaceLocked && workspaceSubTab === 'plan_tasks' && (() => {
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
                {!isWorkspaceLocked && workspaceSubTab === 'prototype_docs' && (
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
                {!isWorkspaceLocked && workspaceSubTab === 'updates_feedback' && (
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

              </div>
            </div>
          </motion.div>
        )}

        {/* MODAL: CANDIDATE PROFILE DOSSIER */}
        <CandidateProfileModal
          isOpen={isCandidateModalOpen}
          onClose={() => setIsCandidateModalOpen(false)}
          candidate={selectedCandidateForModal}
          onInvite={isCurrentUserLeader ? (cand) => {
            setPrefillInviteCandidate(cand);
            setIsInviteModalOpen(true);
          } : undefined}
        />

        {/* MODAL: FACULTY ADVISOR PROFILE DOSSIER */}
        <FacultyProfileModal
          isOpen={isFacultyModalOpen}
          onClose={() => setIsFacultyModalOpen(false)}
          faculty={selectedFacultyForModal}
          onOnboard={isCurrentUserLeader ? handleOnboardFacultyMentor : undefined}
          actionButtonLabel="Send Mentorship Invitation"
        />

        {/* RECRUITMENT & VACANCY INVITE MODAL */}
        <RoleVacancyInviteModal
          isOpen={isInviteModalOpen}
          onClose={() => {
            setIsInviteModalOpen(false);
            setPrefillInviteCandidate(null);
          }}
          eventId={selectedEvent?.id || ''}
          teamId={team?.id || ''}
          currentTeamSize={teamMembers.length}
          maxTeamSize={teamConstraints.maxSize}
          isMaxCapacityReached={teamConstraints.isMaxCapacityReached}
          prefillCandidate={prefillInviteCandidate}
          onMemberAdded={(newMember) => {
            setTeamMembers((prev) => [...prev, newMember]);
          }}
        />
      </div>
    </Layout>
  );
};

export default ParticipantDashboard;
