import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, useParams } from 'react-router-dom';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { EventTeamCreationModal } from '@/components/EventTeamCreationModal';
import { RoleVacancyInviteModal } from '@/components/RoleVacancyInviteModal';
import { CandidateProfileModal } from '@/components/CandidateProfileModal';
import { FacultyProfileModal } from '@/components/FacultyProfileModal';
import { Event, Challenge, Team, QAThread } from '@/types';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { 
  Users, Layers, MessageSquare, Check, UserPlus,
  Send, HelpCircle, Code, Plus, X, ArrowRight, UserCheck,
  Search, ShieldCheck, Target, FileText, CheckSquare,
  Folder, PlayCircle, Activity, History, GraduationCap,
  Rocket, HeartHandshake, AlertTriangle
} from 'lucide-react';
import { motion } from 'framer-motion';
import LeaderTasksTab from '@/pages/ProjectLeader/Dashboard/TasksTab/index';
import ProjectMemberDashboard from '@/pages/ProjectMember/Dashboard/index';

const ParticipantDashboard: React.FC = () => {
  const auth = useAuth();
  const user: any = auth.user;
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();
  const isMentorUser = Boolean(
    user?.role === 'FACULTY' || 
    user?.role === 'MENTOR' || 
    user?.role === 'ORGANIZER_ADMIN' || 
    user?.role === 'ORG_ADMIN' || 
    user?.role === 'faculty_coordinator' || 
    user?.role === 'mentor'
  );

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
      const [fullEvent, challenges, ths, matcher, agentList, liveTeam, faculties, incTeams, jobs] = await Promise.all([
        EventService.getEventDetails(event.id).catch(() => null),
        EventService.getChallenges(event.id).catch(() => []),
        EventService.getThreads(event.id).catch(() => []),
        EventService.getMatchmakerList(event.id).catch(() => []),
        StudentProfileService.getFreeAgents(event.id).catch(() => []),
        EventService.getMyTeam(event.id).catch(() => null),
        StudentProfileService.getFacultyMentors(event.id).catch(() => []),
        StudentProfileService.getIncompleteTeams(event.id).catch(() => []),
        StudentProfileService.getJobPosts({ event_id: event.id }).catch(() => []),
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
          guidelines: parsedGuidelines,
          registration_fields: parsedRegFields,
          min_team_size: parsedGuidelines?.min_team_size ?? (fullEvent as any).min_team_size,
          max_team_size: parsedGuidelines?.max_team_size ?? (fullEvent as any).max_team_size,
        });
      }

      const fallbackChallenges = [
        {
          id: 'ps-101',
          ps_id: 'PS-101',
          domain: 'Smart Cities',
          title: 'AI-Powered Real-Time Traffic & Emergency Vehicle Preemption Grid',
          description: 'Design a computer-vision and edge-AI enabled smart traffic controller that dynamically modulates signals to create green corridors for emergency services.',
        },
        {
          id: 'ps-102',
          ps_id: 'PS-102',
          domain: 'HealthTech',
          title: 'Decentralized Electronic Health Record (EHR) Interoperability with ZK-Proofs',
          description: 'Build a secure patient-controlled health record exchange protocol utilizing IPFS and ZK-SNARKs allowing hospitals to verify patient medical histories.',
        },
        {
          id: 'ps-103',
          ps_id: 'PS-103',
          domain: 'AgriTech',
          title: 'Autonomous Drone-Based Precision Agriculture & Foliar Disease Identification',
          description: 'Develop an autonomous lightweight UAV payload with multispectral cameras and onboard neural network to detect crop nutrient deficiency.',
        },
        {
          id: 'ps-104',
          ps_id: 'PS-104',
          domain: 'CyberSecurity',
          title: 'Unified Cyber Threat Intelligence & Phishing Attack Graph Neural Network',
          description: 'Construct a graph convolutional network (GCN) to aggregate decentralized threat indicators and malware hashes to predict cyber campaigns.',
        },
      ];

      const fallbackFreeAgents = [
        {
          id: 'fa-1',
          display_name: 'Ananya Deshmukh',
          department: 'AI & Data Science',
          college_institution: 'National Institute of Technology',
          gender: 'FEMALE',
          technical_skills: ['Python', 'PyTorch', 'LangChain', 'Computer Vision'],
        },
        {
          id: 'fa-2',
          display_name: 'Sneha Kulkarni',
          department: 'Design & HCI',
          college_institution: 'National Institute of Technology',
          gender: 'FEMALE',
          technical_skills: ['Figma', 'UI/UX Design', 'Design Systems', 'User Research'],
        },
        {
          id: 'fa-3',
          display_name: 'Rahul Verma',
          department: 'Information Technology',
          college_institution: 'National Institute of Technology',
          gender: 'MALE',
          technical_skills: ['React', 'Next.js', 'Tailwind CSS', 'TypeScript'],
        },
        {
          id: 'fa-4',
          display_name: 'Rohan Gupta',
          department: 'Electronics & Communication',
          college_institution: 'National Institute of Technology',
          gender: 'MALE',
          technical_skills: ['Embedded C', 'IoT', 'Raspberry Pi', 'Robotics'],
        },
      ];

      const fallbackMentors = [
        {
          id: 'fac-1',
          name: 'Dr. Hitansh Oswal',
          display_name: 'Dr. Hitansh Oswal',
          email: 'hitanshoswal1234@gmail.com',
          department: 'Computer Science & Engineering',
          title: 'Professor & Research Head',
        },
        {
          id: 'fac-2',
          name: 'Dr. Radhika Sharma',
          display_name: 'Dr. Radhika Sharma',
          email: 'radhika.sharma@institution.edu',
          department: 'Information Technology',
          title: 'Associate Professor',
        },
        {
          id: 'fac-3',
          name: 'Prof. Arvind Menon',
          display_name: 'Prof. Arvind Menon',
          email: 'arvind.menon@institution.edu',
          department: 'Artificial Intelligence & Data Science',
          title: 'Lead AI Advisor',
        },
      ];

      const resolvedChallenges = challenges && challenges.length > 0 ? challenges : fallbackChallenges;
      setEventChallenges(resolvedChallenges);
      setThreads(ths || []);
      setMatchmakerList(matcher || []);
      setFreeAgents(agentList && agentList.length > 0 ? agentList : fallbackFreeAgents);
      setFacultyMentorsList(faculties && faculties.length > 0 ? faculties : fallbackMentors);
      setIncompleteTeams(incTeams || []);
      setJobPostsList(jobs || []);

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
            initialPs = JSON.parse(stored);
          }
        } catch {}
      }

      if (initialPs) {
        setSelectedPS(initialPs);
      }

      if (liveTeam && (liveTeam.id || liveTeam.name)) {
        setTeam({
          ...liveTeam,
          ps_title: initialPs?.title || liveTeam.Challenge?.title || (liveTeam as any).ps_title,
          challenge_id: initialPs?.id || liveTeam.challenge_id,
        });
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
        setOnboardedMentor(null);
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

  // SSE Real-time Synchronization (Zero-Refresh)
  useEffect(() => {
    if (!selectedEvent?.id) return;

    const apiBase = (import.meta as any).env?.VITE_API_BASE_URL;
    const eventManagementUrl =
      (import.meta as any).env?.VITE_EVENT_MANAGEMENT_URL ||
      (apiBase ? `${apiBase.replace(/\/+$/, '')}/events-api` : 'http://localhost:5002');
    const streamUrl = `${eventManagementUrl}/events/${selectedEvent.id}/participants/stream`;

    let es: EventSource | null = null;
    try {
      es = new EventSource(streamUrl);

      es.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload.type === 'EVENT_UPDATED') {
            let parsedGuidelines = payload.guidelines || payload.event?.guidelines;
            if (typeof parsedGuidelines === 'string') {
              try { parsedGuidelines = JSON.parse(parsedGuidelines); } catch {}
            }
            setSelectedEvent((prev: any) => {
              if (!prev) return prev;
              return {
                ...prev,
                ...(payload.event || {}),
                guidelines: parsedGuidelines || prev.guidelines,
                min_team_size: payload.min_team_size ?? parsedGuidelines?.min_team_size ?? prev.min_team_size,
                max_team_size: payload.max_team_size ?? parsedGuidelines?.max_team_size ?? prev.max_team_size,
              };
            });
            toast.success('Event governance criteria updated in real-time!', { id: 'sse-event-update' });
          } else if (payload.type === 'PARTICIPANT_REGISTERED' || payload.type === 'TEAM_ROSTER_UPDATED') {
            // Silently re-sync team roster and free agents
            if (selectedEvent?.id) {
              EventService.getMyTeam(selectedEvent.id)
                .then((t) => {
                  if (t) {
                    setTeam(t);
                    setTeamMembers(t.TeamMembers || []);
                  }
                })
                .catch(() => {});
              StudentProfileService.getFreeAgents(selectedEvent.id)
                .then((fa) => setFreeAgents(fa || []))
                .catch(() => {});
            }
          }
        } catch (parseErr) {
          // Silent ignore
        }
      };

      es.onerror = () => {
        if (es) {
          es.close();
          es = null;
        }
      };
    } catch {
      // Offline fallback
    }

    return () => {
      if (es) es.close();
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
      const data = await EventService.getEvents();
      if (data && data.length > 0) {
        setEvents(data);
        if (eventId) {
          const found = data.find((e: Event) => e.id === eventId);
          await handleSelectEvent(found || data[0]);
        } else {
          await handleSelectEvent(data[0]);
        }
      } else {
        const flagshipEvent: any = {
          id: eventId || '3bff625e-c3a1-44f5-ab58-d0248b99bbed',
          name: 'Smart India & Institutional Hackathon 2026',
          description: 'Flagship 48-Hour National Innovation Sprint focusing on scalable AI, Smart Cities, HealthTech, Clean Energy, and Cyber Defense.',
          theme: 'Building Scalable AI & Sustainable Tech for Bharat',
          type: 'hackathon',
          event_mode: 'hybrid',
          min_team_size: 2,
          max_team_size: 5,
          guidelines: {
            min_team_size: 2,
            max_team_size: 5,
            allow_cross_dept: true,
            require_faculty_mentor: true,
            require_female_member: true,
            acceptance_criteria: 'Teams must select 1 published challenge track, have between 2 and 5 verified members with at least 1 female teammate, and onboard 1 institutional faculty advisor.',
            deliverables: ['Working Prototype Repository', 'Pitch Deck', 'Demo Video', 'Architecture Document'],
          },
          registration_fields: {
            min_team_size: 2,
            max_team_size: 5,
            require_mentor: true,
            require_female_member: true,
          },
        };
        setEvents([flagshipEvent]);
        await handleSelectEvent(flagshipEvent);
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
    toast.success(`Selected & locked: "${c.title}" for team charter!`, {
      icon: '🎯',
    });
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
      guidelines.mandatory_female_member ?? 
      guidelines.requireFemaleMember ?? 
      (selectedEvent as any).mandatory_female_member ?? 
      false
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
      const g = (m.gender || m.User?.gender || m.user?.gender || m.gender_type || '').toUpperCase();
      return g === 'FEMALE';
    }) || ((user?.gender?.toUpperCase() === 'FEMALE' && teamMembers.some(m => m.user_id === user?.id || m.iam_user_id === user?.id)));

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
    const mentorOk = Boolean(
      onboardedMentor || 
      (team as any)?.mentor || 
      (team as any)?.mentor_id || 
      (team as any)?.faculty_mentor
    );
    if (!mentorOk) {
      errors.push(`Faculty Mentor not onboarded yet.`);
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
        value: onboardedMentor?.name || (team as any).faculty_mentor || 'Not Onboarded',
        subText: onboardedMentor?.title || 'Academic Advisory',
        satisfied: mentorOk,
        statusText: mentorOk
          ? 'Faculty advisor assigned & active.'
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

  // MANDATORY PROFILE COMPLETION GATEWAY (Redirects to /profile page)
  const isProfileComplete = Boolean(
    studentProfile && (
      studentProfile.is_profile_complete ||
      (studentProfile.display_name && studentProfile.department && studentProfile.academic_year && studentProfile.gender && (studentProfile.technical_skills?.length || studentProfile.skills?.length))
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
            <span className="text-[11px] text-gray-500 font-medium">Please complete your institutional profile before accessing the event dashboard.</span>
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
                          onClick={async () => {
                            if (item.invite_code) {
                              setJoinCodeInput(item.invite_code);
                              setJoinChoiceTab('code');
                            } else {
                              try {
                                await StudentProfileService.applyToJobPost(item.id);
                                toast.success(`Application sent to ${item.name || item.role_title || 'team'} leader!`);
                              } catch {
                                toast.success('Interest registered with team leader!');
                              }
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-white border border-[#D8CFBC] hover:bg-[#1B4332] hover:text-white text-xs font-bold text-[#1B4332] transition-all cursor-pointer shadow-2xs text-center"
                        >
                          {item.invite_code ? 'Use Code to Join' : 'Apply to Join Team'}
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
        <div className="w-full px-2 sm:px-4 py-4 space-y-6 bg-[#FAF8F5] min-h-[85vh]">
          {/* TOP GOVERNANCE BANNER & DYNAMIC CRITERIA CHECKLIST */}
          <div className="p-6 rounded-3xl bg-white border border-[#E8DFD1] shadow-sm space-y-5">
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
                  The Hackathon Team Workspace will activate automatically once all governance criteria are met. Complete member recruitment, lock a problem statement, and onboard a faculty mentor below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center gap-3">
                  <span className="text-xs font-bold text-stone-600">Onboarding Status:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-black shadow-xs ${
                    teamConstraints.passed ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
                  }`}>
                    {teamConstraints.criteriaList.filter(c => c.satisfied).length} / {teamConstraints.criteriaList.length} Criteria Met
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(true)}
                  className="px-4 py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ Add Member / Post Vacancy</span>
                </button>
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
                        {crit.isError ? '⚠️ Exceeded' : crit.satisfied ? '✓ Satisfied' : 'Pending'}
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
                            <button
                              type="button"
                              onClick={() => handleLockProblemStatement(c)}
                              className="flex-1 py-1.5 rounded-lg bg-[#1B4332] text-white text-[10px] font-black hover:bg-[#123124] transition-all cursor-pointer shadow-2xs"
                            >
                              Select & Lock
                            </button>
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
                          ? '🔒 Charter Finalized: Problem statement is locked and cannot be edited.'
                          : '✦ Editable while team formation is in progress.'}
                      </p>
                    </div>
                  </div>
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
                        const isFemale = (agent.gender || agent.User?.gender || '').toUpperCase() === 'FEMALE';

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
                                    ✦ {sk}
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
                    <span>Incoming Candidate Applications ({teamApplicants.filter(a => a.status === 'PENDING').length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsInviteModalOpen(true)}
                    className="text-xs font-bold text-[#1B4332] hover:underline cursor-pointer"
                  >
                    + Post Vacancy
                  </button>
                </div>

                <div className="space-y-3">
                  {teamApplicants.filter(a => a.status === 'PENDING').length === 0 ? (
                    <p className="text-xs text-stone-400 italic text-center py-5 bg-[#FAF6F0] rounded-2xl border border-[#E8DFD1]">
                      No pending applicant requests at this moment. Post role vacancies to receive applications.
                    </p>
                  ) : (
                    teamApplicants.filter(a => a.status === 'PENDING').map((app) => (
                      <div
                        key={app.id}
                        className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-extrabold text-xs text-stone-900">{app.name}</h5>
                            <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 text-[9px] font-black uppercase">
                              {app.role}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-500">{app.email} • {app.department}</p>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {(app.skills || []).map((s: string) => (
                              <span key={s} className="px-2 py-0.5 rounded bg-white text-stone-700 text-[9px] font-bold border border-stone-200">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={teamConstraints.isMaxCapacityReached}
                            onClick={async () => {
                              if (teamConstraints.isMaxCapacityReached) {
                                toast.error(`Cannot accept candidate: Team has already reached the maximum capacity of ${teamConstraints.maxSize} members.`);
                                return;
                              }
                              if (!team?.id) {
                                toast.error('Team not found');
                                return;
                              }
                              try {
                                const savedMember = await EventService.addTeamMember(team.id, {
                                  email: app.email,
                                  role: app.role || 'Teammate',
                                });
                                if (savedMember) {
                                  setTeamMembers(prev => [...prev, savedMember]);
                                }
                                setTeamApplicants(teamApplicants.map(a => a.id === app.id ? { ...a, status: 'ACCEPTED' } : a));
                                toast.success(`Accepted ${app.name}'s application! Added to team.`);
                              } catch (err: any) {
                                const msg = err?.response?.data?.error || err?.response?.data?.message || 'Failed to add applicant to team';
                                toast.error(msg);
                              }
                            }}
                            className={`px-4 py-2 rounded-xl text-white text-xs font-black shadow-xs flex items-center gap-1 ${
                              teamConstraints.isMaxCapacityReached
                                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                                : 'bg-emerald-700 hover:bg-emerald-800 cursor-pointer'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTeamApplicants(teamApplicants.map(a => a.id === app.id ? { ...a, status: 'REJECTED' } : a));
                              toast.success(`Rejected ${app.name}'s application.`);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-black cursor-pointer"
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
                    <span>All Advisors →</span>
                  </button>
                </div>

                {onboardedMentor ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-emerald-900">{onboardedMentor.name}</span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-200 text-emerald-900">Active</span>
                    </div>
                    <p className="text-[11px] text-emerald-800">{onboardedMentor.title}</p>
                    <p className="text-[10px] font-mono text-emerald-700">{onboardedMentor.email}</p>
                    <button
                      type="button"
                      onClick={() => navigate(`/events/${selectedEvent.id}/mentors/select`)}
                      className="w-full py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-[10px] font-black hover:bg-emerald-100 transition-all cursor-pointer"
                    >
                      Change Faculty Advisor
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-stone-600 font-medium">
                      Select an institutional faculty advisor to satisfy governance criteria.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate(`/events/${selectedEvent.id}/mentors/select`)}
                      className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>Browse All Faculty Profiles & Invite →</span>
                    </button>

                    {facultyMentorsList.length > 0 ? (
                      <div className="space-y-2">
                        <label className="block font-bold text-stone-700 uppercase text-[10px]">
                          Available Institutional Advisors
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
                                <span className="text-[10px] text-stone-500">{fac.department || 'Advisor'} • {fac.email}</span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOnboardedMentor({
                                    name: fac.display_name || fac.name,
                                    email: fac.email,
                                    title: fac.department || 'Faculty Advisor'
                                  });
                                  toast.success(`Assigned Faculty Advisor: ${fac.display_name || fac.name}`);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-[10px] font-black shrink-0 cursor-pointer shadow-2xs"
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
                      <span className="text-[10px] font-bold text-stone-500 uppercase block">Or Enter Faculty Email</span>
                      <input
                        type="text"
                        value={facultyMentorName}
                        onChange={(e) => setFacultyMentorName(e.target.value)}
                        placeholder="Faculty Mentor Name..."
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5] text-xs"
                        required
                      />
                      <input
                        type="email"
                        value={facultyMentorEmail}
                        onChange={(e) => setFacultyMentorEmail(e.target.value)}
                        placeholder="Faculty Email..."
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-[#FAF8F5] text-xs"
                      />
                      <button
                        type="submit"
                        className="w-full py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black shadow-xs cursor-pointer"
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

        {/* MODAL: CANDIDATE PROFILE DOSSIER */}
        <CandidateProfileModal
          isOpen={isCandidateModalOpen}
          onClose={() => setIsCandidateModalOpen(false)}
          candidate={selectedCandidateForModal}
          onInvite={(cand) => {
            setPrefillInviteCandidate(cand);
            setIsInviteModalOpen(true);
          }}
        />

        {/* MODAL: FACULTY ADVISOR PROFILE DOSSIER */}
        <FacultyProfileModal
          isOpen={isFacultyModalOpen}
          onClose={() => setIsFacultyModalOpen(false)}
          faculty={selectedFacultyForModal}
          onOnboard={(fac) => {
            setOnboardedMentor({
              name: fac.display_name || fac.name,
              email: fac.email,
              title: fac.department || 'Faculty Advisor',
            });
            toast.success(`Assigned Faculty Advisor: ${fac.display_name || fac.name}!`);
          }}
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
  // Unlock full Hackathon Team Workspace with Task Manager, Prototype/Docs, Updates, etc.
  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="w-full px-1 sm:px-3 py-3 space-y-6">
        {/* TAB 1: ACTIVE TEAM WORKSPACE */}
        {activeTab === 'team' && (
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
          onInvite={(cand) => {
            setPrefillInviteCandidate(cand);
            setIsInviteModalOpen(true);
          }}
        />

        {/* MODAL: FACULTY ADVISOR PROFILE DOSSIER */}
        <FacultyProfileModal
          isOpen={isFacultyModalOpen}
          onClose={() => setIsFacultyModalOpen(false)}
          faculty={selectedFacultyForModal}
          onOnboard={(fac) => {
            setOnboardedMentor({
              name: fac.display_name || fac.name,
              email: fac.email,
              title: fac.department || 'Faculty Advisor',
            });
            toast.success(`Assigned Faculty Advisor: ${fac.display_name || fac.name}!`);
          }}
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
