import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Users,
  BookOpen,
  Calendar,
  X,
  TrendingUp,
  Clock,
  CheckCircle,
  Activity,
  Send,
  Download,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Bell,
  Check,
  Compass,
  Search,
  Key,
  Mail,
  Inbox,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { subscribeRealtimeEvent, emitRealtimeEvent } from '@/utils/realtimeSync';
import { useMentorProjects } from '@/hooks/useMentorProjects';
import { EventService } from '@/services/event.service';
import { getActiveBlockers } from '@/services/tms.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import LeaderTasksTab from '@/pages/ProjectLeader/Dashboard/TasksTab/index';

interface CalendarReminder {
  id: string;
  dateKey: string;
  title: string;
  time: string;
  type: "Reminder" | "Review" | "Meeting" | "Deadline";
  project?: string;
  completed?: boolean;
}

const GeneralMentorDashboard: React.FC<{
  projects: any[];
  events: any[];
  isLoading: boolean;
  onSelectProject: (id: string) => void;
  onRefresh?: () => void;
}> = ({ projects = [], events = [], isLoading: _isLoading, onSelectProject, onRefresh }) => {
  const navigate = useNavigate();

  // Mentorship Discovery, Invitations & Join Code state
  const [showBrowseProjectsModal, setShowBrowseProjectsModal] = React.useState<boolean>(false);
  const [showJoinCodeModal, setShowJoinCodeModal] = React.useState<boolean>(false);
  const [showInvitationsModal, setShowInvitationsModal] = React.useState<boolean>(false);

  const [discoverableProjects, setDiscoverableProjects] = React.useState<any[]>([]);
  const [loadingDiscover, setLoadingDiscover] = React.useState<boolean>(false);
  const [discoverSearch, setDiscoverSearch] = React.useState<string>("");
  const [discoverTrack, setDiscoverTrack] = React.useState<string>("all");
  const [requestedTeamIds, setRequestedTeamIds] = React.useState<Set<string>>(new Set());

  const [incomingInvitations, setIncomingInvitations] = React.useState<any[]>([]);
  const [loadingInvitations, setLoadingInvitations] = React.useState<boolean>(false);

  const [joinCodeInput, setJoinCodeInput] = React.useState<string>("");
  const [joiningCode, setJoiningCode] = React.useState<boolean>(false);

  const loadInvitations = React.useCallback(async () => {
    try {
      setLoadingInvitations(true);
      const data = await EventService.getMentorInvitations();
      setIncomingInvitations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to load mentor invitations:", err);
    } finally {
      setLoadingInvitations(false);
    }
  }, []);

  const loadDiscoverProjects = React.useCallback(async () => {
    try {
      setLoadingDiscover(true);
      const data = await EventService.getDiscoverableProjects();
      setDiscoverableProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to load discoverable projects:", err);
    } finally {
      setLoadingDiscover(false);
    }
  }, []);

  React.useEffect(() => {
    StudentProfileService.getProfile().then((prof) => {
      if (prof && !prof.is_profile_complete) {
        navigate('/profile?returnTo=/mentor-dashboard&needProfile=true', { replace: true });
      }
    }).catch(() => {});
  }, [navigate]);

  React.useEffect(() => {
    loadInvitations();
    const unsub = subscribeRealtimeEvent((event) => {
      if (event.type === 'mentor:invited') {
        loadInvitations();
      }
    });
    return unsub;
  }, [loadInvitations]);

  const handleRequestToMentor = async (teamId: string) => {
    try {
      const res = await EventService.requestToMentorTeam(teamId);
      setRequestedTeamIds(prev => new Set([...prev, teamId]));
      toast.success(res?.message || "Mentorship request sent to the team leader!");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to submit mentorship request");
    }
  };

  const handleJoinWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) {
      toast.error("Please enter a valid invite code");
      return;
    }
    try {
      setJoiningCode(true);
      const res = await EventService.joinTeamWithCodeAsMentor(joinCodeInput.trim());
      toast.success(`Successfully joined Team "${res.name || 'Project'}" as Mentor!`);
      setJoinCodeInput("");
      setShowJoinCodeModal(false);
      emitRealtimeEvent({
        type: 'mentor:accepted',
        teamId: res.id || res.team_id
      });
      if (onRefresh) onRefresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Invalid invite code or team not found");
    } finally {
      setJoiningCode(false);
    }
  };

  const handleRespondInvitation = async (invId: string, action: 'accept' | 'decline') => {
    try {
      const res = await EventService.respondToMentorshipInvitation(invId, action);
      toast.success(res?.message || (action === 'accept' ? 'Mentorship confirmed!' : 'Invitation declined'));
      setIncomingInvitations(prev => prev.filter(i => i.id !== invId));
      emitRealtimeEvent({
        type: action === 'accept' ? 'mentor:accepted' : 'mentor:declined',
        invitationId: invId
      });
      if (action === 'accept' && onRefresh) {
        onRefresh();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to respond to invitation");
    }
  };

  const filteredDiscoverable = React.useMemo(() => {
    return discoverableProjects.filter((p: any) => {
      const name = (p.name || '').toLowerCase();
      const eventName = (p.Event?.name || '').toLowerCase();
      const psTitle = (p.Challenge?.title || '').toLowerCase();
      const track = (p.Challenge?.track || '').toLowerCase();
      const q = discoverSearch.toLowerCase().trim();

      const matchesSearch = !q || name.includes(q) || eventName.includes(q) || psTitle.includes(q) || track.includes(q);
      const matchesTrack = discoverTrack === 'all' || track.toLowerCase().includes(discoverTrack.toLowerCase()) || psTitle.toLowerCase().includes(discoverTrack.toLowerCase());

      return matchesSearch && matchesTrack;
    });
  }, [discoverableProjects, discoverSearch, discoverTrack]);

  React.useEffect(() => {
    localStorage.setItem("activeView", "mentor");
    window.dispatchEvent(new CustomEvent("sthitih:auth-update", { detail: { activeView: "mentor" } }));
  }, []);

  const today = new Date();
  const [navDate, setNavDate] = React.useState<Date>(today);
  const [selectedDate, setSelectedDate] = React.useState<number>(today.getDate());
  const [feedActivity, setFeedActivity] = React.useState<any[]>([]);
  const [calendarEvents, setCalendarEvents] = React.useState<Record<number, any[]>>({});

  // Reminders state with localStorage persistence
  const [reminders, setReminders] = React.useState<CalendarReminder[]>(() => {
    try {
      const saved = localStorage.getItem("mentor_calendar_reminders");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  React.useEffect(() => {
    try {
      localStorage.setItem("mentor_calendar_reminders", JSON.stringify(reminders));
    } catch (e) {}
  }, [reminders]);

  // Reminder form state
  const [showAddReminder, setShowAddReminder] = React.useState<boolean>(false);
  const [reminderTitle, setReminderTitle] = React.useState<string>("");
  const [reminderTime, setReminderTime] = React.useState<string>("10:00 AM");
  const [reminderType, setReminderType] = React.useState<"Reminder" | "Review" | "Meeting" | "Deadline">("Reminder");

  const navYear = navDate.getFullYear();
  const navMonth = navDate.getMonth();
  const monthName = navDate.toLocaleString("default", { month: "long" }).toUpperCase();
  const monthYearLabel = `${monthName} ${navYear}`;
  const isCurrentMonth = navYear === today.getFullYear() && navMonth === today.getMonth();

  const selectedDateKey = `${navYear}-${String(navMonth + 1).padStart(2, "0")}-${String(selectedDate).padStart(2, "0")}`;

  const handlePrevMonth = () => {
    setNavDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    setSelectedDate(1);
    setShowAddReminder(false);
  };

  const handleNextMonth = () => {
    setNavDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    setSelectedDate(1);
    setShowAddReminder(false);
  };

  const handleJumpToday = () => {
    const now = new Date();
    setNavDate(now);
    setSelectedDate(now.getDate());
    setShowAddReminder(false);
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderTitle.trim()) {
      toast.error("Please enter a reminder title");
      return;
    }
    const newRem: CalendarReminder = {
      id: `rem-${Date.now()}`,
      dateKey: selectedDateKey,
      title: reminderTitle.trim(),
      time: reminderTime,
      type: reminderType,
      project: events[0]?.name || "General Advisory",
      completed: false
    };
    setReminders(prev => [newRem, ...prev]);
    toast.success(`Reminder added for ${monthName.slice(0, 3)} ${selectedDate}`);
    setReminderTitle("");
    setShowAddReminder(false);
  };

  const handleToggleReminder = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  };

  const handleDeleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
    toast.success("Reminder removed");
  };

  React.useEffect(() => {
    let isMounted = true;
    const loadFeedAndSchedule = async () => {
      const allActivities: any[] = [];
      const dateEventsMap: Record<number, any[]> = {};

      // 1. Fetch real QA threads and milestones from active events
      if (events && events.length > 0) {
        for (const ev of events) {
          if (ev.id) {
            try {
              const threads = await EventService.getThreads(ev.id).catch(() => []);
              if (Array.isArray(threads)) {
                threads.slice(0, 5).forEach((th: any) => {
                  allActivities.push({
                    id: th.id || `th-${Math.random()}`,
                    project: ev.name || "Event Workspace",
                    user: th.author_name || th.author || "Participant",
                    message: th.title || th.content || "Posted an advisory question.",
                    timeLabel: th.created_at ? new Date(th.created_at).toLocaleDateString() : "Recent",
                    isGreen: !th.is_resolved,
                  });
                });
              }
            } catch (e) {}

            // Map real event dates onto the calendar for the navigated month & year
            if (ev.start_date) {
              try {
                const d = new Date(ev.start_date);
                if (d.getMonth() === navMonth && d.getFullYear() === navYear) {
                  const dayNum = d.getDate();
                  if (!dateEventsMap[dayNum]) dateEventsMap[dayNum] = [];
                  dateEventsMap[dayNum].push({
                    id: `ev-start-${ev.id}`,
                    title: `${ev.name} - Kickoff & Review`,
                    project: ev.name,
                    time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    type: "Event Milestone"
                  });
                }
              } catch (e) {}
            }
            if (ev.end_date) {
              try {
                const d = new Date(ev.end_date);
                if (d.getMonth() === navMonth && d.getFullYear() === navYear) {
                  const dayNum = d.getDate();
                  if (!dateEventsMap[dayNum]) dateEventsMap[dayNum] = [];
                  dateEventsMap[dayNum].push({
                    id: `ev-end-${ev.id}`,
                    title: `${ev.name} - Final Submissions Review`,
                    project: ev.name,
                    time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    type: "Event Milestone"
                  });
                }
              } catch (e) {}
            }
          }
        }
      }

      // 2. Fetch real roadblocks from PIS projects
      if (projects && projects.length > 0) {
        for (const prj of projects) {
          if (prj.id) {
            try {
              const blockersRes = await getActiveBlockers(prj.id).catch(() => null);
              const blockers = blockersRes?.data?.data || blockersRes?.data || [];
              if (Array.isArray(blockers)) {
                blockers.slice(0, 5).forEach((b: any) => {
                  allActivities.push({
                    id: b.id || `b-${Math.random()}`,
                    project: prj.projectTitle || "Research Project",
                    user: b.assigned_to_name || b.reported_by || "Team Member",
                    message: b.description || b.title || "Reported task roadblock.",
                    timeLabel: b.created_at ? new Date(b.created_at).toLocaleDateString() : "Recent",
                    isGreen: false,
                  });
                });
              }
            } catch (e) {}
          }
        }
      }

      if (isMounted) {
        setFeedActivity(allActivities);
        setCalendarEvents(dateEventsMap);
      }
    };

    loadFeedAndSchedule();
    return () => {
      isMounted = false;
    };
  }, [events, projects, navMonth, navYear]);

  // Generate calendar days dynamically for navigated month
  const calendarWeeks = React.useMemo(() => {
    const firstDayIndex = new Date(navYear, navMonth, 1).getDay();
    // Monday as index 0: (day + 6) % 7
    const startOffset = (firstDayIndex + 6) % 7;
    const daysInMonth = new Date(navYear, navMonth + 1, 0).getDate();

    const weeks: (number | null)[][] = [];
    let currentWeek: (number | null)[] = [];

    for (let i = 0; i < startOffset; i++) {
      currentWeek.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    return weeks;
  }, [navYear, navMonth]);

  const dotDates = React.useMemo(() => {
    const set = new Set<number>();
    Object.keys(calendarEvents).forEach(d => set.add(Number(d)));
    reminders.forEach(r => {
      const parts = r.dateKey.split("-").map(Number);
      if (parts[0] === navYear && parts[1] === navMonth + 1) {
        set.add(parts[2]);
      }
    });
    return Array.from(set);
  }, [calendarEvents, reminders, navYear, navMonth]);

  const handleCardClick = (id: string) => {
    onSelectProject(id);
  };

  const handleJoinSession = (title: string) => {
    const loadingToast = toast.loading(`Connecting to "${title}" room...`);
    setTimeout(() => {
      toast.dismiss(loadingToast);
      toast.success(`Successfully joined meeting!`);
    }, 1500);
  };

  const activeBackendEvents = calendarEvents[selectedDate] || [];
  const activeReminders = reminders.filter(r => r.dateKey === selectedDateKey);

  return (
    <div className="w-full text-left bg-transparent animate-in fade-in duration-300">
      <style>{`
        @keyframes pulse-orange-dot {
          0% {
            box-shadow: 0 0 0 0 rgba(198, 107, 61, 0.4);
          }
          70% {
            box-shadow: 0 0 0 8px rgba(198, 107, 61, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(198, 107, 61, 0);
          }
        }
        .animate-pulse-orange {
          animation: pulse-orange-dot 1.8s infinite;
        }
      `}</style>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Research Initiatives Grid */}
        <div className="lg:col-span-2">
          <div
            className="rounded-[2rem] p-6 border bg-[#FAF7F5]"
            style={{ borderColor: "#EEDDCC" }}
          >
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
              <div>
                <h2
                  className="text-xl font-extrabold text-left"
                  style={{ color: "#2C1810" }}
                >
                  Projects &amp; Events Under Your Mentorship
                </h2>
                <p className="text-xs text-gray-450 font-semibold text-left mt-1">
                  Oversee active event hackathons, research pipelines, and student advisory tracks.
                </p>
              </div>

              {/* Action Buttons: Browse Projects, Join with Code, Invitations */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setShowBrowseProjectsModal(true);
                    loadDiscoverProjects();
                  }}
                  className="px-3.5 py-2 bg-[#2D6A4F] text-white hover:bg-[#1B4332] text-xs font-black rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer hover:scale-105 active:scale-95"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Browse Projects</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowJoinCodeModal(true)}
                  className="px-3.5 py-2 bg-white hover:bg-gray-50 border border-[#E5DEC9] text-[#2C1810] text-xs font-black rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer hover:scale-105 active:scale-95"
                >
                  <Key className="w-3.5 h-3.5 text-[#C66B3D]" />
                  <span>Join with Code</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowInvitationsModal(true);
                    loadInvitations();
                  }}
                  className="px-3.5 py-2 bg-white hover:bg-gray-50 border border-[#E5DEC9] text-[#2C1810] text-xs font-black rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer relative hover:scale-105 active:scale-95"
                >
                  <Inbox className="w-3.5 h-3.5 text-[#2D6A4F]" />
                  <span>Invitations</span>
                  {incomingInvitations.length > 0 && (
                    <span className="w-5 h-5 bg-[#C66B3D] text-white text-[10px] font-black rounded-full flex items-center justify-center -mr-1">
                      {incomingInvitations.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 1. Real Events / Hackathons Assigned to Mentor */}
              {events.map((event: any) => (
                <div
                  key={`event-${event.id}`}
                  onClick={() => navigate(`/events/${event.id}`)}
                  className="bg-[#FAF5EE] rounded-3xl p-6 shadow-sm border border-[#E5DEC9] border-l-[6px] border-l-[#2D6A4F] flex flex-col justify-between min-h-[260px] cursor-pointer hover:shadow-md hover:scale-[1.01] transition-all duration-300"
                >
                  {/* Top category & status */}
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black tracking-widest text-left text-[#C66B3D] uppercase">
                        {event.event_type || "EVENT / HACKATHON WORKSPACE"}
                      </span>
                      <span
                        className="text-[9px] font-black px-2.5 py-0.5 rounded-md tracking-wider uppercase bg-[rgba(45,106,79,0.08)] text-[#2D6A4F]"
                      >
                        {event.status || "ACTIVE"}
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="text-lg font-black text-left mb-1.5 leading-snug" style={{ color: "#2C1810" }}>
                      {event.name}
                    </h3>
                    <p className="text-xs font-bold text-left mb-4 text-gray-500">
                      {event.institution_name || event.organizer || "Sthitih Event Platform"} • Role: <span className="text-[#2C1810] font-black">Faculty Advisor / Mentor</span>
                    </p>

                    {/* Milestones progress steps */}
                    <div className="mb-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-between items-center text-xs font-black text-[#2C1810] mb-2">
                        <span>Advisory Governance</span>
                        <span className="text-gray-400">Rosters &amp; Problem Statements</span>
                      </div>
                      <div className="flex items-center justify-between w-full gap-1">
                        {[true, true, true, false, null, null].map((m, mIdx) => (
                          <div
                            key={mIdx}
                            className={`w-3.5 h-3.5 rounded-full flex-shrink-0 flex items-center justify-center ${
                              m === false ? "animate-pulse-orange" : ""
                            }`}
                            style={{
                              backgroundColor: m === true ? "#2D6A4F" : "transparent",
                              border: m === true ? "none" : m === false ? "none" : "2px solid #E5DEC9",
                            }}
                          >
                            {m === false && <div className="w-1.5 h-1.5 rounded-full bg-[#C66B3D]" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Attention / Info box */}
                  <div>
                    <div
                      className="flex items-center gap-2 py-2 px-3 rounded-xl mb-4 border bg-[rgba(45,106,79,0.05)] border-[#D1E2D9] text-[#2D6A4F]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-[#2D6A4F]" />
                      <span className="text-xs font-semibold leading-normal text-left">
                        Advisory Access: Team charter reviews, mentorship Q&amp;A, and participant governance.
                      </span>
                    </div>

                    {/* Footer team metrics */}
                    <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#2C1810]/60">
                        <Users className="w-4 h-4 text-gray-450" />
                        <span>{event.teams_count || 1} Active Teams</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/events/${event.id}`);
                        }}
                        className="font-black text-xs tracking-widest uppercase flex items-center gap-1 text-[#2D6A4F] hover:opacity-80 transition-all cursor-pointer"
                      >
                        <span>ENTER WORKSPACE &gt;</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* 2. Real PIS Projects Assigned to Mentor */}
              {projects.map((project: any) => (
                <div
                  key={`project-${project.id}`}
                  onClick={() => handleCardClick(project.id)}
                  className="bg-[#FAF5EE] rounded-3xl p-6 shadow-sm border border-[#E5DEC9] border-l-[6px] flex flex-col justify-between min-h-[260px] cursor-pointer hover:shadow-md hover:scale-[1.01] transition-all duration-300"
                  style={{
                    borderLeftColor: project.riskLevel === "Low" ? "#2D6A4F" : project.riskLevel === "Medium" ? "#C66B3D" : "#D9534F"
                  }}
                >
                  {/* Top category & status */}
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black tracking-widest text-left text-[#C66B3D] uppercase">
                        {project.projectCategory || "RESEARCH PROJECT"}
                      </span>
                      <span
                        className="text-[9px] font-black px-2.5 py-0.5 rounded-md tracking-wider uppercase"
                        style={{
                          backgroundColor: project.riskLevel === "Low"
                            ? "rgba(45, 106, 79, 0.08)"
                            : project.riskLevel === "Medium"
                              ? "rgba(198, 107, 61, 0.08)"
                              : "rgba(217, 83, 79, 0.08)",
                          color: project.riskLevel === "Low"
                            ? "#2D6A4F"
                            : project.riskLevel === "Medium"
                              ? "#C66B3D"
                              : "#D9534F"
                        }}
                      >
                        {project.riskLevel === "Low" ? "HEALTHY" : project.riskLevel === "Medium" ? "AT RISK" : "CRITICAL"}
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="text-lg font-black text-left mb-1.5 leading-snug" style={{ color: "#2C1810" }}>
                      {project.projectTitle}
                    </h3>
                    <p className="text-xs font-bold text-left mb-4 text-gray-500">
                      {project.Teamname} • Role: <span className="text-[#2C1810] font-black">{project.userRole || "Mentor"}</span>
                    </p>

                    {/* Milestones progress steps */}
                    <div className="mb-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-between items-center text-xs font-black text-[#2C1810] mb-2">
                        <span>Lifecycle Milestones</span>
                        <span className="text-gray-400">{project.progress || 0}% Maturity</span>
                      </div>
                      <div className="flex items-center justify-between w-full gap-0.5">
                        {[true, true, false, null, null, null].map((m, mIdx) => (
                          <div
                            key={mIdx}
                            className={`w-3.5 h-3.5 rounded-full flex-shrink-0 flex items-center justify-center ${
                              m === false ? "animate-pulse-orange" : ""
                            }`}
                            style={{
                              backgroundColor: m === true ? "#2D6A4F" : "transparent",
                              border: m === true ? "none" : m === false ? "none" : "2px solid #E5DEC9",
                            }}
                          >
                            {m === false && <div className="w-1.5 h-1.5 rounded-full bg-[#C66B3D]" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Attention / Info box */}
                  <div>
                    <div
                      className="flex items-center gap-2 py-2 px-3 rounded-xl mb-4 border"
                      style={{
                        backgroundColor: project.riskLevel === "Low" ? "rgba(45, 106, 79, 0.05)" : "#FFF8F2",
                        borderColor: project.riskLevel === "Low" ? "#D1E2D9" : "#FCE8D5",
                        color: project.riskLevel === "Low" ? "#2D6A4F" : "#8B5A2B"
                      }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: project.riskLevel === "Low" ? "#2D6A4F" : "#C66B3D"
                        }}
                      />
                      <span className="text-xs font-semibold leading-normal text-left">
                        {project.lastActivity || "Research pipeline active and undergoing validation."}
                      </span>
                    </div>

                    {/* Footer team metrics */}
                    <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#2C1810]/60">
                        <Users className="w-4 h-4 text-gray-450" />
                        <span>{project.memberCount} Team Members</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCardClick(project.id);
                        }}
                        className="font-black text-xs tracking-widest uppercase flex items-center gap-1 text-[#2D6A4F] hover:opacity-80 transition-all cursor-pointer"
                      >
                        <span>ENTER WORKSPACE &gt;</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Empty state if neither events nor projects are present */}
              {events.length === 0 && projects.length === 0 && (
                <div className="col-span-full py-12 px-6 text-center bg-[#FAF5EE] rounded-3xl border border-dashed border-[#E5DEC9] space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100/60 border border-[#C66B3D]/30 flex items-center justify-center mx-auto text-[#C66B3D]">
                    <Compass className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-[#2C1810]">No Active Projects Under Mentorship</h3>
                    <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                      You are not currently assigned to any active event or project team. You can discover student teams seeking guidance, join directly with an invite code, or respond to pending invitations.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowBrowseProjectsModal(true);
                        loadDiscoverProjects();
                      }}
                      className="px-4 py-2.5 bg-[#2D6A4F] text-white hover:bg-[#1B4332] text-xs font-black rounded-xl shadow-sm flex items-center gap-2 transition-all cursor-pointer hover:scale-105 active:scale-95"
                    >
                      <Compass className="w-4 h-4" />
                      <span>Browse Projects to Mentor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowJoinCodeModal(true)}
                      className="px-4 py-2.5 bg-white hover:bg-gray-50 border border-[#E5DEC9] text-[#2C1810] text-xs font-black rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer hover:scale-105 active:scale-95"
                    >
                      <Key className="w-4 h-4 text-[#C66B3D]" />
                      <span>Join with Invite Code</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowInvitationsModal(true);
                        loadInvitations();
                      }}
                      className="px-4 py-2.5 bg-white hover:bg-gray-50 border border-[#E5DEC9] text-[#2C1810] text-xs font-black rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer relative hover:scale-105 active:scale-95"
                    >
                      <Inbox className="w-4 h-4 text-[#2D6A4F]" />
                      <span>View Invitations</span>
                      {incomingInvitations.length > 0 && (
                        <span className="px-2 py-0.5 bg-[#C66B3D] text-white text-[10px] font-black rounded-full">
                          {incomingInvitations.length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Column: Calendar Slots & Active Feed */}
        <div className="space-y-6 text-left">
          {/* Calendar Widget */}
          <div
            className="bg-white rounded-[2.25rem] p-7 md:p-8 border shadow-sm transition-all"
            style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
          >
            {/* Header: Title, Active status & Month Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <span className="text-sm font-black text-[#2C1810] tracking-widest uppercase block">PORTFOLIO CALENDAR</span>
                {isCurrentMonth ? (
                  <span className="text-[10.5px] font-bold text-gray-400">Current active month</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleJumpToday}
                    className="text-[10.5px] font-black text-[#2D6A4F] hover:underline flex items-center gap-1 cursor-pointer transition-all mt-0.5"
                  >
                    <span>← Jump to Today</span>
                  </button>
                )}
              </div>

              {/* Month Navigation Controls */}
              <div className="flex items-center gap-1.5 bg-[#FAF7F5] p-1 rounded-2xl border border-[#E5DEC9]/80 shadow-inner">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="w-7 h-7 rounded-xl flex items-center justify-center hover:bg-white text-gray-650 hover:text-gray-900 transition-all cursor-pointer hover:shadow-sm"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-black text-[#2C1810] tracking-wider uppercase px-2 min-w-[96px] text-center select-none">
                  {monthYearLabel}
                </span>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="w-7 h-7 rounded-xl flex items-center justify-center hover:bg-white text-gray-650 hover:text-gray-900 transition-all cursor-pointer hover:shadow-sm"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekdays Row */}
            <div className="grid grid-cols-7 gap-2.5 text-center mb-3 text-[11px] font-black text-gray-400 uppercase tracking-widest">
              <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
            </div>

            {/* Spacious Days Grid */}
            <div className="grid grid-cols-7 gap-2.5 text-center mb-6">
              {calendarWeeks.flatMap((week) =>
                week.map((day, idx) => {
                  if (day === null) return <span key={`empty-${idx}`} className="w-10 h-10 mx-auto" />;
                  const hasDot = dotDates.includes(day);
                  const isSelected = selectedDate === day;
                  const isToday = navYear === today.getFullYear() && navMonth === today.getMonth() && day === today.getDate();

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => {
                        setSelectedDate(day);
                        setShowAddReminder(false);
                      }}
                      className={`w-10 h-10 mx-auto rounded-2xl flex flex-col items-center justify-center font-black text-xs transition-all hover:scale-105 active:scale-95 cursor-pointer relative ${
                        isSelected
                          ? "bg-[#2D6A4F] text-white shadow-md ring-2 ring-[#2D6A4F]/20 scale-105"
                          : isToday
                          ? "bg-[#FAF5EE] text-[#2D6A4F] border border-[#2D6A4F]/30 hover:bg-[#FAF7F5]"
                          : "bg-[#FAF7F5] text-[#2C1810] hover:bg-[#F2ECE4]"
                      }`}
                    >
                      <span className={hasDot ? "-mt-0.5" : ""}>{day}</span>
                      {hasDot && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full absolute bottom-1 ${
                            isSelected ? "bg-white" : "bg-[#C66B3D]"
                          }`}
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Event & Reminder Ledger Section */}
            <div className="border-t border-gray-150 pt-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#C66B3D]" />
                  <span className="text-[10px] font-black text-[#C66B3D] tracking-widest uppercase">
                    Events &amp; Reminders for {monthName} {selectedDate}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddReminder(!showAddReminder)}
                  className="px-3 py-1 bg-green-50 hover:bg-green-100 text-[#2D6A4F] border border-green-200/60 rounded-full text-[10px] font-black tracking-wider uppercase flex items-center gap-1 transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  <Plus className="w-3 h-3" />
                  <span>{showAddReminder ? "Close" : "Add Reminder"}</span>
                </button>
              </div>

              {/* Inline Add Reminder Composer */}
              {showAddReminder && (
                <form onSubmit={handleCreateReminder} className="p-4 bg-[#FAF7F5] border border-[#E5DEC9] rounded-2xl space-y-3 animate-in fade-in zoom-in-95 duration-200 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#2C1810] uppercase tracking-wider flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-[#C66B3D]" />
                      <span>New Reminder for {monthName.slice(0, 3)} {selectedDate}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAddReminder(false)}
                      className="text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="e.g. Review team pitch deck, project charter check-in..."
                      value={reminderTitle}
                      onChange={(e) => setReminderTitle(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs bg-white rounded-xl border border-gray-200 outline-none font-semibold text-gray-800 placeholder:text-gray-400 focus:border-[#2D6A4F] transition-all shadow-inner"
                      autoFocus
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1">Time</label>
                      <select
                        value={reminderTime}
                        onChange={(e) => setReminderTime(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-white rounded-xl border border-gray-200 outline-none font-semibold text-gray-700 cursor-pointer"
                      >
                        <option>09:00 AM</option>
                        <option>10:00 AM</option>
                        <option>11:30 AM</option>
                        <option>02:00 PM</option>
                        <option>03:30 PM</option>
                        <option>04:30 PM</option>
                        <option>06:00 PM</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1">Type</label>
                      <select
                        value={reminderType}
                        onChange={(e) => setReminderType(e.target.value as any)}
                        className="w-full px-2.5 py-1.5 text-xs bg-white rounded-xl border border-gray-200 outline-none font-semibold text-gray-700 cursor-pointer"
                      >
                        <option value="Reminder">Reminder</option>
                        <option value="Review">Review Sync</option>
                        <option value="Meeting">Advisory Meeting</option>
                        <option value="Deadline">Milestone Deadline</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddReminder(false)}
                      className="px-3 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-[#2D6A4F] text-white rounded-xl text-xs font-black shadow hover:opacity-95 active:scale-95 transition-all cursor-pointer"
                    >
                      Save Reminder
                    </button>
                  </div>
                </form>
              )}

              {/* Combined Events & Reminders List */}
              {activeBackendEvents.length === 0 && activeReminders.length === 0 ? (
                <div className="flex items-center gap-2 text-gray-450 py-3.5 bg-gray-50 rounded-2xl px-4 text-xs font-semibold border border-dashed">
                  <CheckCircle className="w-4 h-4 text-green-700 shrink-0" />
                  <span>No events or reminders scheduled for this date. All systems nominal.</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Backend Event Milestones */}
                  {activeBackendEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-4 rounded-2xl bg-white border border-gray-150 border-l-[5px] border-l-[#C66B3D] flex justify-between items-center shadow-sm"
                    >
                      <div className="text-left">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[8.5px] font-black uppercase tracking-wider px-1.5 py-0.2 bg-amber-50 text-[#C66B3D] border border-[#C66B3D]/30 rounded">
                            EVENT MILESTONE
                          </span>
                        </div>
                        <h4 className="text-xs font-black text-[#2C1810] leading-snug">{ev.title}</h4>
                        <p className="text-[10.5px] text-gray-400 font-semibold leading-relaxed mt-0.5">
                          {ev.project} • {ev.time}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleJoinSession(ev.title)}
                        className="px-3.5 py-1.5 bg-[#C66B3D] text-white text-[9.5px] font-black uppercase rounded-full tracking-wider hover:opacity-90 active:scale-95 transition-all shrink-0 ml-3 shadow-sm cursor-pointer"
                      >
                        JOIN
                      </button>
                    </div>
                  ))}

                  {/* User Reminders */}
                  {activeReminders.map((rem) => (
                    <div
                      key={rem.id}
                      className={`p-3.5 rounded-2xl bg-white border flex justify-between items-center shadow-sm transition-all ${
                        rem.completed ? "opacity-60 bg-gray-50/80 border-gray-200" : "border-gray-150 border-l-[5px] border-l-[#2D6A4F]"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 text-left">
                        <button
                          type="button"
                          onClick={() => handleToggleReminder(rem.id)}
                          className={`w-4 h-4 rounded-md border mt-0.5 flex items-center justify-center transition-all cursor-pointer ${
                            rem.completed ? "bg-[#2D6A4F] border-[#2D6A4F] text-white" : "border-gray-300 hover:border-gray-400"
                          }`}
                          title={rem.completed ? "Mark incomplete" : "Mark completed"}
                        >
                          {rem.completed && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                        <div>
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className={`text-[8.5px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border ${
                              rem.type === "Deadline"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : rem.type === "Meeting"
                                ? "bg-green-50 text-[#2D6A4F] border-green-200"
                                : rem.type === "Review"
                                ? "bg-amber-50 text-[#C66B3D] border-amber-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            }`}>
                              {rem.type}
                            </span>
                            <span className="text-[10px] text-gray-400 font-semibold">{rem.time}</span>
                          </div>
                          <h4 className={`text-xs font-bold text-[#2C1810] leading-snug ${rem.completed ? "line-through text-gray-400" : ""}`}>
                            {rem.title}
                          </h4>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteReminder(rem.id)}
                        className="p-1.5 text-gray-350 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all cursor-pointer ml-2"
                        title="Delete reminder"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Active Feed matching the image */}
          <div
            className="bg-white rounded-[2rem] p-6 border shadow-sm"
            style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
          >
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-5 h-5 text-[#2C1810]" />
              <span className="text-sm font-black tracking-wider text-[#2C1810] uppercase">
                ACTIVE FEED &amp; ROADBLOCKS
              </span>
            </div>

            <div className="relative border-l border-gray-150 pl-5 ml-2.5 space-y-6">
              {feedActivity.length === 0 ? (
                <div className="py-6 text-center text-xs text-gray-400 font-semibold">
                  No active roadblocks or team alerts reported yet.
                </div>
              ) : (
                feedActivity.map((item) => (
                  <div key={item.id} className="relative">
                    <div
                      className={`absolute -left-[27px] top-[3.5px] w-3.5 h-3.5 rounded-full border-2 border-white ${
                        item.isGreen ? "bg-[#1B4332]" : "bg-[#C66B3D]"
                      }`}
                    />
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span className="text-xs font-black text-[#2C1810] tracking-wide uppercase">{item.project}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{item.timeLabel}</span>
                    </div>
                    <p className="text-[13px] text-gray-600 font-semibold leading-relaxed text-left">
                      <span className="font-extrabold text-[#2C1810] mr-1">{item.user}:</span> {item.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* ══════════ PORTAL MODALS: BROWSE PROJECTS, JOIN CODE, INVITATIONS ══════════ */}
      {createPortal(
        <>
          {/* 1. Browse Projects Modal */}
          {showBrowseProjectsModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="bg-[#FAF7F5] rounded-3xl w-full max-w-4xl max-h-[90vh] shadow-2xl border border-[#E5DEC9] flex flex-col overflow-hidden">
                <div className="p-6 border-b border-[#E5DEC9] flex items-center justify-between bg-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#2D6A4F]/10 text-[#2D6A4F] flex items-center justify-center">
                      <Compass className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-[#2C1810]">Browse Student Projects &amp; Teams</h3>
                      <p className="text-xs text-gray-500 font-medium">Discover active teams and raise a mentorship request to guide them.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowBrowseProjectsModal(false)}
                    className="w-8 h-8 rounded-full bg-gray-150 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 sm:p-6 border-b border-[#E5DEC9] bg-white/60 flex flex-col sm:flex-row gap-3 items-center justify-between">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search teams, tracks, problem statements..."
                      value={discoverSearch}
                      onChange={(e) => setDiscoverSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-xs bg-white rounded-xl border border-[#E5DEC9] outline-none font-semibold text-[#2C1810] placeholder:text-gray-400 focus:border-[#2D6A4F] transition-all"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                    {["all", "AI / ML", "Web3", "HealthTech", "FinTech", "Smart Systems"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDiscoverTrack(t)}
                        className={`px-3 py-1.5 text-[11px] font-black rounded-lg uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                          discoverTrack === t
                            ? "bg-[#2D6A4F] text-white shadow-xs"
                            : "bg-white text-gray-600 border border-[#E5DEC9] hover:bg-gray-50"
                        }`}
                      >
                        {t === "all" ? "All Tracks" : t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 overflow-y-auto flex-1 space-y-4">
                  {loadingDiscover ? (
                    <div className="py-16 text-center text-xs text-gray-400 font-bold">
                      <Activity className="w-6 h-6 animate-spin mx-auto text-[#2D6A4F] mb-2" />
                      <span>Loading discoverable projects across active events...</span>
                    </div>
                  ) : filteredDiscoverable.length === 0 ? (
                    <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-[#E5DEC9] space-y-2">
                      <Compass className="w-8 h-8 text-gray-350 mx-auto" />
                      <h4 className="text-sm font-black text-[#2C1810]">No projects found matching criteria</h4>
                      <p className="text-xs text-gray-400">Try adjusting your search terms or track filters.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredDiscoverable.map((t: any) => {
                        const hasRequested = requestedTeamIds.has(t.id);
                        const membersCount = Array.isArray(t.TeamMembers) ? t.TeamMembers.length : (t.member_count || 1);
                        return (
                          <div
                            key={t.id}
                            className="bg-white rounded-2xl p-5 border border-[#E5DEC9] shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-all text-left"
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[9px] font-black px-2 py-0.5 rounded bg-emerald-50 text-[#2D6A4F] border border-[#2D6A4F]/20 uppercase tracking-wider">
                                  {t.Event?.name || "HACKATHON EVENT"}
                                </span>
                                <span className="text-[9px] font-black px-2 py-0.5 rounded bg-amber-50 text-[#C66B3D] border border-[#C66B3D]/20 uppercase tracking-wider">
                                  {t.mentor_status === "assigned" ? "Mentored" : "Seeking Mentor"}
                                </span>
                              </div>

                              <h4 className="text-base font-black text-[#2C1810] leading-snug">
                                {t.name}
                              </h4>

                              {t.Challenge && (
                                <div className="bg-[#FAF7F5] p-2.5 rounded-xl border border-[#E5DEC9]/80 text-xs">
                                  <span className="text-[9px] font-black uppercase text-gray-400 block tracking-wider mb-0.5">Problem Statement</span>
                                  <p className="font-bold text-[#2C1810] line-clamp-2">{t.Challenge.title}</p>
                                </div>
                              )}

                              <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                                {t.bio || "Active hackathon team building innovative technical solutions."}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                              <div className="flex items-center gap-1.5 text-gray-500 font-bold text-[11px]">
                                <Users className="w-3.5 h-3.5 text-gray-400" />
                                <span>{membersCount} Members</span>
                              </div>

                              {hasRequested ? (
                                <span className="text-xs font-black text-[#2D6A4F] flex items-center gap-1">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Request Sent</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRequestToMentor(t.id)}
                                  className="px-3.5 py-1.5 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-black rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer hover:scale-105 active:scale-95"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>Request to Mentor</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. Join with Code Modal */}
          {showJoinCodeModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="bg-[#FAF7F5] rounded-3xl w-full max-w-md shadow-2xl border border-[#E5DEC9] p-6 space-y-5 text-left">
                <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#C66B3D]/10 text-[#C66B3D] flex items-center justify-center">
                      <Key className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-[#2C1810]">Join Project with Invite Code</h3>
                      <p className="text-[11px] text-gray-500 font-semibold">Enter the unique team invite code shared by the team lead.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowJoinCodeModal(false)}
                    className="w-7 h-7 rounded-full bg-gray-150 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleJoinWithCode} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1.5">
                      Team / Project Invite Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. BHARAT-2026 or 7A9X2B"
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                      className="w-full px-4 py-2.5 text-sm bg-white rounded-xl border border-[#E5DEC9] outline-none font-mono font-black text-[#2C1810] tracking-wider placeholder:text-gray-400 focus:border-[#2D6A4F] transition-all uppercase"
                      autoFocus
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowJoinCodeModal(false)}
                      className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={joiningCode}
                      className="px-5 py-2 bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-black rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {joiningCode ? (
                        <>
                          <Activity className="w-3.5 h-3.5 animate-spin" />
                          <span>Joining...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Join as Mentor</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 3. Mentorship Invitations Modal */}
          {showInvitationsModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="bg-[#FAF7F5] rounded-3xl w-full max-w-2xl max-h-[85vh] shadow-2xl border border-[#E5DEC9] flex flex-col overflow-hidden">
                <div className="p-6 border-b border-[#E5DEC9] flex items-center justify-between bg-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#C66B3D]/10 text-[#C66B3D] flex items-center justify-center">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-[#2C1810]">Incoming Mentorship Invitations</h3>
                      <p className="text-xs text-gray-500 font-medium">Review requests from teams asking you to join as their mentor.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowInvitationsModal(false)}
                    className="w-8 h-8 rounded-full bg-gray-150 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1 space-y-3">
                  {loadingInvitations ? (
                    <div className="py-12 text-center text-xs text-gray-400 font-bold">
                      <Activity className="w-5 h-5 animate-spin mx-auto text-[#C66B3D] mb-2" />
                      <span>Loading pending invitations...</span>
                    </div>
                  ) : incomingInvitations.length === 0 ? (
                    <div className="py-12 text-center bg-white rounded-2xl border border-dashed border-[#E5DEC9] space-y-2">
                      <Mail className="w-8 h-8 text-gray-350 mx-auto" />
                      <h4 className="text-sm font-black text-[#2C1810]">No pending invitations</h4>
                      <p className="text-xs text-gray-400">When teams invite you to mentor them, their requests will appear here.</p>
                    </div>
                  ) : (
                    incomingInvitations.map((inv: any) => (
                      <div
                        key={inv.id}
                        className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DEC9] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black px-2 py-0.5 rounded bg-amber-50 text-[#C66B3D] border border-[#C66B3D]/30 uppercase tracking-wider">
                              {inv.event?.name || "HACKATHON EVENT"}
                            </span>
                            <span className="text-[10px] text-gray-400 font-bold">
                              {inv.created_at ? new Date(inv.created_at).toLocaleDateString() : 'Recent'}
                            </span>
                          </div>
                          <h4 className="text-sm font-black text-[#2C1810]">
                            Team: {inv.team?.name || "Student Team"}
                          </h4>
                          <p className="text-xs text-gray-600 font-medium italic">
                            "{inv.message || `Invitation to onboard as Mentor for Team ${inv.team?.name || ''}`}"
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleRespondInvitation(inv.id, 'decline')}
                            className="px-3.5 py-1.5 text-xs font-bold text-gray-500 hover:text-red-700 bg-gray-100 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespondInvitation(inv.id, 'accept')}
                            className="px-4 py-1.5 text-xs font-black text-white bg-[#2D6A4F] hover:bg-[#1B4332] rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </>,
        document.body
      )}
    </div>
  );
};

interface MentorDashboardContentProps {
  projectId?: string;
}

const MentorDashboardContent: React.FC<MentorDashboardContentProps> = ({ projectId }) => {
  const auth = useAuth();
  const navigate = useNavigate();
  const { projects, events, loading, refreshProjects } = useMentorProjects("Functional Mentor");
  const [searchParams, setSearchParams] = useSearchParams();

  // Selected project ID for frontend-only workspace navigation
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null);

  // Sync selectedProjectId with search parameters from React Router
  const activeProjectId = projectId || searchParams.get("projectId") || selectedProjectId;

  // If mentor has only one event and no standalone projects, directly enter that event workspace
  React.useEffect(() => {
    if (loading) return;

    // Filter standalone PIS projects (exclude event team mappings)
    const pisProjects = (projects || []).filter((p: any) => !p.lastActivity?.includes('Event: ') && p.userRole !== 'Faculty Advisor / Mentor');

    if (events && events.length === 1 && events[0]?.id && pisProjects.length === 0) {
      navigate(`/events/${events[0].id}`, { replace: true });
    }
  }, [loading, events, projects, navigate]);

  // Inner workspace subview tab trigger
  const [subView, setSubView] = React.useState<"submissions" | "tasks" | "phases" | "chat" | "hours" | "charter">("submissions");

  // Outcomes Dossier State list (real submissions submitted for this project)
  const [outcomes, setOutcomes] = React.useState<any[]>([]);

  // Modal template review toggles
  const [activeReviewOutcomeId, setActiveReviewOutcomeId] = React.useState<string | null>(null);
  const [showFullTemplateModal, setShowFullTemplateModal] = React.useState<boolean>(false);
  const [outcomeFeedback, setOutcomeFeedback] = React.useState<string>("");

  // Evaluation Logs Notepad ledger
  const [evaluationLogs, setEvaluationLogs] = React.useState<Record<string, { action: string; comment: string; timestamp: string }[]>>({});

  // Availability schedule slots logged by mentor
  const [scheduleSlots, setScheduleSlots] = React.useState<{ id: string; label: string; time: string }[]>([]);
  const [newSlotLabel, setNewSlotLabel] = React.useState("");
  const [newSlotTime, setNewSlotTime] = React.useState("09:00 AM");

  // Mentorship Hours Log State
  const [mentorshipHours, setMentorshipHours] = React.useState<{ id: string; date: string; activity: string; type: string; hours: number; status: string }[]>([]);
  const [newHourActivity, setNewHourActivity] = React.useState("");
  const [newHourType, setNewHourType] = React.useState("Offline Prep");
  const [newHourValue, setNewHourValue] = React.useState("1.0");
  const [newHourDate, setNewHourDate] = React.useState(new Date().toISOString().split('T')[0]);

  // Encrypted Chat Threads channels state
  const [activeChatChannel, setActiveChatChannel] = React.useState<string>("#student-team");
  const [chatMessages, setChatMessages] = React.useState<Record<string, { id: string; sender: string; role: string; text: string; time: string }[]>>({
    "#student-team": [],
    "#faculty-advisor": []
  });
  const [typedMessage, setTypedMessage] = React.useState("");

  const projectsList = projects;
  const currentProject = activeProjectId
    ? projectsList.find((p) => p.id === activeProjectId)
    : null;

  const activeItem = outcomes.find(o => o.id === activeReviewOutcomeId);
  const logs = activeReviewOutcomeId ? (evaluationLogs[activeReviewOutcomeId as string] || []) : [];
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowFullTemplateModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setSearchParams({ projectId: id });
  };

  const handleAddSlot = () => {
    if (!newSlotLabel.trim()) {
      toast.error("Please enter availability slot details");
      return;
    }
    const newSlot = {
      id: `slot-${Date.now()}`,
      label: newSlotLabel,
      time: newSlotTime
    };
    setScheduleSlots(prev => [...prev, newSlot]);
    toast.success("Availability slot logged!");
    setNewSlotLabel("");
  };

  const handleRemoveSlot = (id: string) => {
    setScheduleSlots(prev => prev.filter(s => s.id !== id));
    toast.success("Availability slot removed");
  };

  const handleReviewDecision = (action: "Approved" | "Revision Requested") => {
    if (!activeReviewOutcomeId) return;

    // Update outcome status
    setOutcomes(prev => prev.map(o => o.id === activeReviewOutcomeId ? { ...o, status: action } : o));

    // Log the transaction
    const newLog = {
      action,
      comment: outcomeFeedback || "No feedback logged.",
      timestamp: new Date().toLocaleDateString("en-GB")
    };
    setEvaluationLogs(prev => ({
      ...prev,
      [activeReviewOutcomeId]: [newLog, ...(prev[activeReviewOutcomeId] || [])]
    }));

    toast.success(`Successfully saved review decision: ${action}`);
    setOutcomeFeedback("");
    setActiveReviewOutcomeId(null);
    setShowFullTemplateModal(false);
  };

  const handleLogHours = () => {
    if (!newHourActivity.trim()) {
      toast.error("Please specify a log activity description");
      return;
    }
    // Format YYYY-MM-DD to DD-MM-YYYY if user used date picker
    let displayDate = newHourDate;
    if (newHourDate.includes("-")) {
      const parts = newHourDate.split("-");
      if (parts[0].length === 4) { // YYYY-MM-DD
        displayDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    const newLog = {
      id: `h-${Date.now()}`,
      date: displayDate,
      activity: newHourActivity,
      type: newHourType,
      hours: parseFloat(newHourValue),
      status: "Signed-off"
    };
    setMentorshipHours(prev => [newLog, ...prev]);
    toast.success("Mentorship hours successfully logged!");
    setNewHourActivity("");
  };

  const handleDownloadTemplate = (item: any) => {
    toast.success(`Downloading ${item.file}...`);
    const link = document.createElement("a");
    link.href = "#";
    link.setAttribute("download", item.file);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSendMessage = () => {
    if (!typedMessage.trim()) return;
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: auth.user?.name || "Mentor",
      role: "Faculty Mentor",
      text: typedMessage,
      time: new Date().toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => ({
      ...prev,
      [activeChatChannel]: [...(prev[activeChatChannel] || []), newMsg]
    }));
    setTypedMessage("");
  };

  // Sort: Approved first, then Under Review, then Revision Requested
  const statusOrder: Record<string, number> = {
    "Approved": 1,
    "Under Review": 2,
    "Revision Requested": 3
  };
  const sortedOutcomes = [...outcomes].sort((a, b) => (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99));

  const totalHours = mentorshipHours.reduce((acc, curr) => acc + curr.hours, 0);
  const onlineHours = mentorshipHours.filter(h => h.type === "Online Sync").reduce((acc, curr) => acc + curr.hours, 0);
  const offlineHours = mentorshipHours.filter(h => h.type === "Offline Prep").reduce((acc, curr) => acc + curr.hours, 0);

  const calendarWeeks = [
    [null, null, 11, 12, 13, 14, 15],
    [16, 17, 18, 19, 20, 21, 22],
    [23, 24, 25, null, null, null, null]
  ];

  return (
    <div className="w-full p-8 text-left min-h-screen bg-[#F5F0E9] animate-in fade-in duration-300">
      {!activeProjectId ? (
        <GeneralMentorDashboard
          projects={projectsList}
          events={events}
          isLoading={loading}
          onSelectProject={handleSelectProject}
          onRefresh={refreshProjects}
        />
      ) : (
        <div>
          {/* Back to Portfolio Overview button */}
          <button
            onClick={() => {
              setSelectedProjectId(null);
              setSearchParams({});
            }}
            className="px-4 py-1.5 bg-white border border-gray-200/80 hover:bg-gray-50 text-gray-650 hover:text-gray-900 text-xs font-bold rounded-full shadow-sm flex items-center gap-1.5 transition-all mb-4 w-fit"
          >
            <span>← Back to Portfolio Overview</span>
          </button>

          {/* Workspace header sub-navigation tabs */}
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6 border-b pb-4 border-gray-200/60 text-left">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 bg-green-50/50 text-[#1B4332] text-[9px] font-black uppercase rounded-md tracking-wider border">
                  {(currentProject as any)?.projectCategory || "RESEARCH PROJECT"}
                </span>
                <span className="px-2 py-0.5 bg-amber-50 text-[#C66B3D] text-[9px] font-black uppercase rounded-md tracking-wider border">
                  {(currentProject as any)?.riskLevel === "Low" ? "HEALTHY" : (currentProject as any)?.riskLevel === "Medium" ? "AT RISK" : "ACTIVE"}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-[#2C1810]">
                {currentProject ? ((currentProject as any).projectTitle || (currentProject as any).title) : "Research Workspace"}
              </h2>
              <p className="text-xs text-gray-500 font-bold mt-1">
                Lead: <span className="text-[#2C1810]">{(currentProject as any)?.lead || (currentProject as any)?.teamName || "Team Lead"}</span> • Team: <span className="text-[#2C1810]">{(currentProject as any)?.Teamname || (currentProject as any)?.org || "Assigned Team"}</span>
              </p>
            </div>

            <div className="flex gap-1.5 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm text-xs font-bold w-full overflow-x-auto scrollbar-none flex-nowrap">
              {(["submissions", "tasks", "phases", "chat", "hours", "charter"] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => {
                    setSubView(view);
                    setActiveReviewOutcomeId(null);
                  }}
                  className={`px-3 sm:px-4 py-2 rounded-xl transition-all shrink-0 whitespace-nowrap cursor-pointer ${subView === view
                      ? "bg-[#1B4332] text-white shadow-sm font-black"
                      : "text-gray-500 hover:text-gray-900 bg-gray-50/60"
                    }`}
                >
                  {view === "submissions" && "Submissions & Reviews"}
                  {view === "tasks" && "Tasks & Kanban Board"}
                  {view === "phases" && "Research Phases"}
                  {view === "chat" && "Secure Chat Workroom"}
                  {view === "hours" && "Mentorship Hours Log"}
                  {view === "charter" && "Charter Dossier"}
                </button>
              ))}
            </div>
          </div>

          {/* Sub View Contents */}
          <div className="w-full">
            {subView === "submissions" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* Submissions dossier (Left column) */}
                <div className="lg:col-span-2">
                  <div className="rounded-[2rem] p-6 border shadow-sm bg-[#FAF7F5]" style={{ borderColor: "#EEDDCC" }}>
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-[#C66B3D]" />
                        <h3 className="text-sm font-black text-[#2C1810] uppercase tracking-wider">
                          Research Deliverables & Activity Submissions
                        </h3>
                      </div>
                      <span className="px-3 py-1 bg-[#FAF5EE] text-[#2C1810] rounded-xl text-[10px] font-black tracking-widest uppercase border">
                        {sortedOutcomes.length} Submissions
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {sortedOutcomes.length === 0 ? (
                        <div className="col-span-full py-16 text-center bg-[#FAF5EE] rounded-3xl border border-dashed border-[#E5DEC9] space-y-2">
                          <BookOpen className="w-10 h-10 text-[#C66B3D] mx-auto opacity-70" />
                          <h4 className="text-sm font-black text-[#2C1810]">No Deliverables Submitted Yet</h4>
                          <p className="text-xs text-gray-500 max-w-sm mx-auto">
                            When the student team submits their project charter, SWOT analysis, or design blueprints, they will appear here for advisory review.
                          </p>
                        </div>
                      ) : (
                        sortedOutcomes.map((item) => (
                          <div
                            key={item.id}
                            className="bg-[#FAF3E8] border border-[#D2C5B5] rounded-[2rem] p-6 flex flex-col justify-between min-h-[340px] hover:shadow-md transition-all animate-in zoom-in-95 duration-200"
                          >
                          <div>
                            {/* Subtitle category status */}
                            <div className="flex justify-between items-center mb-4">
                              <span className="text-[9px] font-black tracking-widest uppercase text-gray-400">
                                {item.category}
                              </span>
                              <span
                                className="px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider"
                                style={{
                                  backgroundColor: item.status === "Approved"
                                    ? "rgba(45, 106, 79, 0.08)"
                                    : item.status === "Under Review"
                                      ? "rgba(198, 107, 61, 0.08)"
                                      : "rgba(217, 83, 79, 0.08)",
                                  color: item.status === "Approved"
                                    ? "#2D6A4F"
                                    : item.status === "Under Review"
                                      ? "#C66B3D"
                                      : "#D9534F"
                                }}
                              >
                                {item.status}
                              </span>
                            </div>

                            {/* Creative unique box representations per type */}
                            {item.id === "charter" && (
                              <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-inner mb-4 min-h-[120px] text-left">
                                <div className="flex justify-between text-[9px] text-[#C66B3D] font-black uppercase tracking-widest mb-2 border-b pb-1 border-gray-100">
                                  <span>Focus Charter V2</span>
                                  <span>Target Gate: Phase 2</span>
                                </div>
                                <h4 className="text-xs font-black text-[#2C1810] mb-1">{item.details}</h4>
                                <p className="text-[10px] text-gray-500 font-semibold leading-relaxed">
                                  {item.desc}
                                </p>
                              </div>
                            )}

                            {item.id === "swot" && (
                              <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-inner mb-4 min-h-[120px] flex flex-col justify-between text-left">
                                <span className="text-[9px] text-[#C66B3D] font-black uppercase tracking-widest block mb-2 border-b pb-1 border-gray-100">SWOT Preview Matrix</span>
                                <div className="grid grid-cols-2 gap-1 text-[9px] font-bold text-center text-gray-700">
                                  <div className="p-1 rounded bg-green-50 text-green-800">S: Strength</div>
                                  <div className="p-1 rounded bg-blue-50 text-blue-800">W: Weakness</div>
                                  <div className="p-1 rounded bg-purple-50 text-purple-800">O: Opportunity</div>
                                  <div className="p-1 rounded bg-rose-50 text-rose-800">T: Threat</div>
                                </div>
                              </div>
                            )}

                            {item.id === "lit" && (
                              <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-inner mb-4 min-h-[120px] flex flex-col justify-between text-left">
                                <span className="text-[9px] text-[#C66B3D] font-black uppercase tracking-widest block mb-2 border-b pb-1 border-gray-100">Literature References Ledger</span>
                                <div className="space-y-1">
                                  <div className="flex justify-between items-center text-[9px] bg-gray-50 p-1.5 rounded font-bold">
                                    <span className="truncate max-w-[100px] text-[#2C1810]">PubMed: Alarm Fatigue</span>
                                    <span className="text-green-700">92% Match</span>
                                  </div>
                                  <div className="flex justify-between items-center text-[9px] bg-gray-50 p-1.5 rounded font-bold">
                                    <span className="truncate max-w-[100px] text-[#2C1810]">IEEE: Low Latency IoT</span>
                                    <span className="text-green-700">95% Match</span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {item.id === "persona" && (
                              <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-inner mb-4 min-h-[120px] flex items-center gap-3 text-left">
                                <div className="w-10 h-10 rounded-full bg-[#FAF5EE] border flex items-center justify-center font-black text-xs text-[#8B5A2B] shadow-sm shrink-0">
                                  NS
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h5 className="text-[10px] font-black text-[#2C1810]">Nurse Sarah (Age 34)</h5>
                                  <p className="text-[9px] text-gray-400 italic font-semibold truncate mt-0.5">"Sensory noise bypass threshold..."</p>
                                  <div className="w-full bg-gray-100 h-1 rounded-full mt-2 overflow-hidden">
                                    <div className="bg-green-700 h-full w-[85%]" />
                                  </div>
                                </div>
                              </div>
                            )}

                            {item.id === "bom" && (
                              <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-inner mb-4 min-h-[120px] flex flex-col justify-between text-left">
                                <span className="text-[9px] text-[#C66B3D] font-black uppercase tracking-widest block mb-2 border-b pb-1 border-gray-100">PCB CAD Parts BOM List</span>
                                <div className="space-y-1 text-[8.5px] font-bold">
                                  <div className="flex justify-between"><span>STM32 Node MCU</span><span className="text-gray-500">$4.20</span></div>
                                  <div className="flex justify-between"><span>BLE Transceiver</span><span className="text-gray-500">$2.10</span></div>
                                  <div className="flex justify-between"><span>Haptic Driver Array</span><span className="text-gray-500">$1.50</span></div>
                                </div>
                              </div>
                            )}

                            {/* Deliverable footer info */}
                            <h4 className="text-sm font-black text-[#2C1810] tracking-wide mt-1.5 leading-snug text-left">{item.name}</h4>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[9.5px] font-bold text-gray-450 text-left">
                              <span className="font-black text-[#8B5A2B] bg-[#FAF5EE] border border-[#EEDDCC] px-1.5 py-0.2 rounded text-[8px] uppercase">
                                {(item as any).version || "v1.0"}
                              </span>
                              <span>•</span>
                              <span className="truncate max-w-[130px]">{item.file}</span>
                              <span>•</span>
                              <span className="capitalize">{item.submitter}</span>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-gray-150 flex justify-between items-center mt-4">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.timeLabel}</span>
                            <button
                              onClick={() => {
                                setActiveReviewOutcomeId(item.id);
                                setOutcomeFeedback("");
                                setShowFullTemplateModal(true);
                              }}
                              className="px-5 py-2.5 bg-[#8B5A2B] text-white rounded-xl text-xs font-black hover:bg-[#724A24] active:scale-95 uppercase tracking-wider shadow-sm transition-all"
                            >
                              Review
                            </button>
                          </div>
                        </div>
                      )))
                    }
                    </div>
                  </div>
                </div>

                {/* Right column (Availability log slots) */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-3xl p-5 border shadow-sm text-left border-gray-200/80">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-xs font-black text-[#2C1810] tracking-wider">AVAILABILITY SLOTS</span>
                      </div>
                      <span className="text-[10px] font-black text-gray-400 tracking-wider">
                        {new Date().toLocaleString("default", { month: "long" }).toUpperCase()} {new Date().getFullYear()}
                      </span>
                    </div>

                    {/* Calendar days grid */}
                    <div className="grid grid-cols-7 gap-y-3 gap-x-1 text-center mb-4 text-xs font-semibold text-gray-400 border-b pb-4">
                      <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>

                      {calendarWeeks.flatMap((week) =>
                        week.map((day, idx) => {
                          if (day === null) return <span key={`spec-empty-${idx}`} />;
                          const isToday = day === new Date().getDate();

                          return (
                            <div
                              key={day}
                              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs"
                              style={{
                                backgroundColor: isToday ? "#1B4332" : "transparent",
                                color: isToday ? "#FAF7F5" : "#2C1810"
                              }}
                            >
                              {day}
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Add availability form */}
                    <div className="space-y-4">
                      <span className="text-[9px] font-black text-gray-400 tracking-widest block uppercase">
                        Log Availability Slot
                      </span>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Slot details..."
                          value={newSlotLabel}
                          onChange={(e) => setNewSlotLabel(e.target.value)}
                          className="flex-1 px-3 py-2 bg-[#FAF7F5] focus:bg-white text-xs rounded-xl outline-none border border-gray-200 focus:border-gray-300 font-semibold"
                        />
                        <select
                          value={newSlotTime}
                          onChange={(e) => setNewSlotTime(e.target.value)}
                          className="px-2.5 py-2 bg-[#FAF7F5] text-xs rounded-xl border border-gray-200 outline-none font-semibold text-gray-700"
                        >
                          <option>09:00 AM</option>
                          <option>10:00 AM</option>
                          <option>11:30 AM</option>
                          <option>02:00 PM</option>
                          <option>03:00 PM</option>
                          <option>04:30 PM</option>
                          <option>06:00 PM</option>
                        </select>
                        <button
                          onClick={handleAddSlot}
                          className="px-3 py-2 bg-[#1B4332] text-white rounded-xl text-xs font-black shadow hover:opacity-95 cursor-pointer"
                        >
                          Add
                        </button>
                      </div>

                      {/* Slots ledger */}
                      <div className="space-y-2 pt-2 border-t">
                        {scheduleSlots.length === 0 ? (
                          <p className="text-[11px] text-gray-450 italic text-center py-2">
                            No availability slots added yet.
                          </p>
                        ) : (
                          scheduleSlots.map((slot) => (
                            <div
                              key={slot.id}
                              className="p-3 bg-[#FAF5EE]/60 border rounded-2xl flex justify-between items-center text-xs border-gray-200/50"
                            >
                              <div className="flex items-start gap-2.5">
                                <Clock className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                                <div>
                                  <p className="font-bold text-[#2C1810]">{slot.label}</p>
                                  <p className="text-[10px] text-gray-450 mt-0.5">Available: {slot.time}</p>
                                </div>
                              </div>
                              <button
                                onClick={() => handleRemoveSlot(slot.id)}
                                className="text-gray-455 hover:text-red-700 font-extrabold text-sm px-1.5 cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Team Tasks Kanban Board */}
            {subView === "tasks" && (
              <div className="w-full bg-white/70 p-6 rounded-[2rem] border border-gray-200/80 shadow-sm animate-in fade-in duration-200">
                <LeaderTasksTab
                  projectId={activeProjectId}
                  eventId={(currentProject as any)?.eventId}
                  teamId={(currentProject as any)?.id}
                  teamMembers={(currentProject as any)?.members || []}
                  isHackathon={Boolean((currentProject as any)?.isEventTeam || (currentProject as any)?.eventId)}
                  isLeader={false}
                />
              </div>
            )}

            {/* Research maturity phases visual map */}
            {subView === "phases" && (
              <div className="bg-white rounded-[2rem] p-8 border shadow-sm text-left max-w-4xl mx-auto border-gray-200/60 animate-in fade-in duration-200">
                <div className="flex items-center gap-2 mb-6">
                  <Activity className="w-5 h-5 text-[#C66B3D]" />
                  <h3 className="text-base font-extrabold text-gray-900 uppercase tracking-wide">Research Phase Maturity Map</h3>
                </div>

                <div className="relative border-l-2 pl-6 ml-4 space-y-8 border-[#FAF5EE]">
                  <div className="relative">
                    <div className="absolute -left-[31px] w-4.5 h-4.5 rounded-full bg-[#1B4332] border-4 border-white shadow flex items-center justify-center" />
                    <h4 className="text-xs font-black text-gray-900 uppercase">Phase 1: Theme Finalization</h4>
                    <p className="text-[11px] text-gray-500 font-semibold mt-1">Scope research boundaries and remote clinician hardware triggers. Approved & signed off.</p>
                  </div>
                  <div className="relative">
                    <div className="absolute -left-[31px] w-4.5 h-4.5 rounded-full bg-[#1B4332] border-4 border-white shadow" />
                    <h4 className="text-xs font-black text-gray-900 uppercase">Phase 2: Market opportunity Exploration</h4>
                    <p className="text-[11px] text-gray-500 font-semibold mt-1">SWOT matrix validation and BLE MCU unit pricing index validation. Approved & signed off.</p>
                  </div>
                  <div className="relative">
                    <div className="absolute -left-[31px] w-4.5 h-4.5 rounded-full bg-[#C66B3D] border-4 border-white shadow" />
                    <h4 className="text-xs font-black text-[#C66B3D] uppercase">Phase 3: Literature Survey (Active)</h4>
                    <p className="text-[11px] text-gray-500 font-semibold mt-1">Active review of ICU alarm sensory thresholds. Currently awaiting citation clearances.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive secure chat */}
            {subView === "chat" && (
              <div className="bg-white rounded-[2rem] p-6 border shadow-sm max-w-4xl mx-auto text-left border-gray-200/60 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 min-h-[420px]">

                  {/* Channels sidebar */}
                  <div className="md:col-span-1 bg-[#FAF7F5] p-4 rounded-3xl border border-[#EEDDCC] flex flex-col gap-3 shadow-inner">
                    <h4 className="text-[10px] font-black text-gray-450 tracking-widest uppercase mb-1">Chat Channels</h4>
                    <div className="space-y-1.5">
                      {["#student-team", "#faculty-advisor"].map((ch) => {
                        const isActive = activeChatChannel === ch;
                        return (
                          <button
                            key={ch}
                            onClick={() => setActiveChatChannel(ch)}
                            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all flex items-center justify-between border ${isActive
                                ? "bg-[#2D6A4F] text-white border-transparent font-black shadow-sm"
                                : "text-gray-400 border-transparent hover:bg-gray-100 hover:text-gray-900 font-bold"
                              }`}
                          >
                            <span>{ch}</span>
                            {isActive && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chat messages screen */}
                  <div className="md:col-span-3 flex flex-col justify-between pl-2">

                    {/* Header */}
                    <div className="border-b pb-3 mb-4 flex justify-between items-center text-left">
                      <div>
                        <span className="text-sm font-black text-[#2C1810]">{activeChatChannel}</span>
                        <p className="text-[9px] text-gray-400 font-semibold mt-0.5">Secure collaborative project room</p>
                      </div>
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded border border-gray-200">E2E ENCRYPTED</span>
                    </div>

                    {/* Message ledger scroll */}
                    <div className="flex-1 space-y-4 overflow-y-auto mb-4 max-h-[300px] pr-1.5 flex flex-col justify-center">
                      {(chatMessages[activeChatChannel] || []).length === 0 ? (
                        <div className="py-8 text-center text-xs text-gray-400 font-semibold">
                          No messages in {activeChatChannel} yet. Start the conversation with the team below.
                        </div>
                      ) : (
                        (chatMessages[activeChatChannel] || []).map((msg) => {
                          const isMe = msg.sender === (auth.user?.name || "Mentor");
                          return (
                            <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"} max-w-[85%] ${isMe ? "ml-auto" : "mr-auto"}`}>
                              <div className="flex items-center gap-1.5 mb-1 px-1">
                                <span className="text-[10px] font-black text-[#2C1810]">{msg.sender}</span>
                                <span className="text-[9px] font-bold text-gray-400">{msg.time}</span>
                              </div>
                              <div
                                className={`p-3.5 rounded-2xl text-[12px] font-semibold leading-relaxed ${isMe
                                    ? "bg-[#EAF2EE] border border-green-200/80 text-[#2C1810] rounded-tr-none"
                                    : "bg-[#FAF5EE] border border-[#EEDDCC] text-gray-700 rounded-tl-none"
                                  }`}
                              >
                                <p className="text-left leading-normal">{msg.text}</p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Send message text box form */}
                    <div className="flex gap-2 border-t pt-3.5">
                      <input
                        type="text"
                        placeholder={`Type message to ${activeChatChannel}...`}
                        value={typedMessage}
                        onChange={(e) => setTypedMessage(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                        className="flex-1 px-4 py-2.5 bg-[#FAF7F5] focus:bg-white text-xs rounded-xl outline-none border border-gray-200 focus:border-gray-300 text-gray-700 font-semibold shadow-inner transition-all"
                      />
                      <button
                        onClick={handleSendMessage}
                        className="w-10 h-10 rounded-xl bg-[#2D6A4F] text-white flex items-center justify-center hover:opacity-95 shadow active:scale-95 transition-all"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>

                  </div>

                </div>
              </div>
            )}

            {/* Interactive Mentorship Hours Log prep */}
            {subView === "hours" && (
              <div className="bg-white rounded-[2rem] p-6 border shadow-sm max-w-5xl mx-auto text-left border-gray-200/60 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">

                  {/* LEFT SIDE: Sizing metrics and Log Hours Form */}
                  <div className="lg:col-span-2 space-y-6">

                    {/* total hours online and offline summary */}
                    <div className="bg-[#FAF7F5] border border-[#EEDDCC] rounded-3xl p-5 shadow-inner">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Cumulative Mentorship Hours</span>
                      <h4 className="text-3xl font-black text-[#2C1810] mb-3">{totalHours} Hours</h4>

                      <div className="grid grid-cols-2 gap-4 border-t border-[#8B5A2B]/10 pt-3.5 mb-4 text-xs">
                        <div>
                          <span className="block text-[9px] font-black text-gray-400 uppercase tracking-wider">Online Sync</span>
                          <span className="font-extrabold text-[#2D6A4F]">{onlineHours} hrs</span>
                        </div>
                        <div>
                          <span className="block text-[9px] font-black text-gray-400 uppercase tracking-wider">Offline Prep</span>
                          <span className="font-extrabold text-[#C66B3D]">{offlineHours} hrs</span>
                        </div>
                      </div>

                      <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden mb-2">
                        <div className="bg-[#2D6A4F] h-full" style={{ width: `${Math.min(100, (totalHours / 30) * 100)}%` }} />
                      </div>
                      <div className="flex justify-between text-[9.5px] font-black text-gray-455 uppercase">
                        <span>Milestone Log Target</span>
                        <span>{totalHours} / 30 Hours</span>
                      </div>
                    </div>

                    {/* Log Entry Form */}
                    <div className="bg-gray-50/80 p-5 rounded-3xl border border-gray-200/60 space-y-4">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#C66B3D]" />
                        <span className="text-xs font-black text-[#2C1810] tracking-wider uppercase">Log Mentorship Session</span>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-[9px] font-black text-gray-400 uppercase tracking-wider mb-1">Activity Title / Topic</label>
                          <input
                            type="text"
                            placeholder="e.g. Reviewing CAD BOM sheets..."
                            value={newHourActivity}
                            onChange={(e) => setNewHourActivity(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-white border rounded-xl outline-none focus:border-gray-300 font-semibold"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black text-gray-400 uppercase tracking-wider mb-1">Session Date</label>
                            <input
                              type="date"
                              value={newHourDate}
                              onChange={(e) => setNewHourDate(e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-white border rounded-xl outline-none focus:border-gray-300 font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black text-gray-400 uppercase tracking-wider mb-1">Duration (Hours)</label>
                            <input
                              type="number"
                              step="0.5"
                              min="0.5"
                              value={newHourValue}
                              onChange={(e) => setNewHourValue(e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-white border rounded-xl text-center font-black outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-black text-gray-400 uppercase tracking-wider mb-1">Session Type</label>
                          <select
                            value={newHourType}
                            onChange={(e) => setNewHourType(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-white border rounded-xl font-bold outline-none"
                          >
                            <option>Offline Prep</option>
                            <option>Online Sync</option>
                          </select>
                        </div>

                        <button
                          onClick={handleLogHours}
                          className="w-full py-2.5 bg-[#2D6A4F] text-white text-xs font-black rounded-xl uppercase tracking-wider shadow active:scale-[0.98] transition-all mt-2"
                        >
                          Log Advising Hours
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* RIGHT SIDE: Time Ledger Logs List */}
                  <div className="lg:col-span-3 space-y-4">
                    <h4 className="text-xs font-black text-[#2C1810] tracking-wider uppercase mb-1">Advising Time Ledger History</h4>
                    <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                      {mentorshipHours.length === 0 ? (
                        <div className="p-8 text-center bg-white border border-dashed rounded-2xl text-xs text-gray-450 font-medium">
                          No advising hours logged yet. Record your review sessions using the form on the left.
                        </div>
                      ) : (
                        mentorshipHours.map((h) => (
                          <div key={h.id} className="p-4 bg-white border rounded-2xl flex justify-between items-center text-xs shadow-sm">
                            <div>
                              <h5 className="font-extrabold text-[#2C1810] text-sm text-left">{h.activity}</h5>
                              <p className="text-[10px] text-gray-450 font-semibold mt-1 text-left">{h.date} • {h.type}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-[#2D6A4F] bg-green-50 border border-green-200/50 px-2 py-0.5 rounded">{h.hours} hrs</span>
                              <span className="text-[9px] font-black text-gray-400 uppercase">{h.status}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* Charter parameters details */}
            {subView === "charter" && (
              <div className="bg-white rounded-[2rem] p-8 border shadow-sm text-left max-w-4xl mx-auto border-gray-200/60 animate-in fade-in duration-200">
                <div className="flex items-center gap-2 mb-6">
                  <BookOpen className="w-5 h-5 text-[#C66B3D]" />
                  <h3 className="text-base font-extrabold text-gray-900 uppercase tracking-wide">Charter Parameters</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-gray-600 bg-gray-50 p-4 rounded-2xl border">
                  <div><span>Target Milestone</span>: <span className="text-gray-900 font-bold">{(currentProject as any)?.milestone || "Phase 1 - Scoping"}</span></div>
                  <div><span>Research Lab / Team</span>: <span className="text-gray-900 font-bold">{(currentProject as any)?.Teamname || (currentProject as any)?.org || "Assigned Team"}</span></div>
                  <div><span>Sponsor / Domain</span>: <span className="text-gray-900 font-bold">{(currentProject as any)?.projectCategory || "Academic / Research Pipeline"}</span></div>
                  <div><span>Advisory Role</span>: <span className="text-gray-900 font-bold">{(currentProject as any)?.userRole || "Mentor / Advisor"}</span></div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. HIGH-FIDELITY TEMPLATE MODAL OVERLAY (ACTUAL DETAILED FILLED TEMPLATES) */}
      {/* ========================================================================= */}
      {createPortal(
        <AnimatePresence>
          {showFullTemplateModal && activeReviewOutcomeId && activeItem && (
            <div
              key="modal-backdrop"
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 animate-in fade-in duration-200"
              onClick={() => setShowFullTemplateModal(false)}
            >
              <motion.div
                key="modal-content"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#FAF8F5] w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-[#EEDDCC]"
                style={{ maxHeight: "90vh" }}
              >

                {/* Modal Header */}
                <div
                  className="py-4 px-6 border-b flex justify-between items-center text-left"
                  style={{ backgroundColor: "#FDFBF7", borderColor: "#EEDDCC" }}
                >
                  <div>
                    <span className="text-[10px] font-black tracking-widest text-[#C66B3D] uppercase">Reviewing Deliverable Draft</span>
                    <h3 className="text-base font-extrabold text-[#2C1810] mt-0.5">{activeItem!.name}</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleDownloadTemplate(activeItem!)}
                      className="px-4 py-2 bg-[#2D6A4F] text-white text-xs font-black uppercase rounded-xl tracking-wider hover:opacity-90 active:scale-95 flex items-center gap-2 transition-all shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download {activeItem!.file.split('.').pop()?.toUpperCase()}</span>
                    </button>
                    <button
                      onClick={() => setShowFullTemplateModal(false)}
                      className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-gray-500 border border-gray-200/80 transition-colors shadow-sm"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Modal Body & Content Scroll */}
                <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-gray-200 overflow-y-auto" style={{ maxHeight: "calc(90vh - 140px)" }}>

                  {/* LEFT & CENTER: Full Template Document Visualizations */}
                  <div className="lg:col-span-2 p-6 text-left space-y-6 overflow-y-auto" style={{ maxHeight: "calc(90vh - 140px)" }}>

                    {/* Focus Charter Full Template */}
                    {activeReviewOutcomeId === "charter" && (
                      <div className="space-y-4 bg-white p-6 rounded-2xl border border-gray-200 text-left">
                        <div className="border-b pb-3 mb-2 flex justify-between items-center text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                          <span>Project Focus Charter V2</span>
                          <span>Maturity Target: Phase 2 Review</span>
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-[#2C1810] uppercase mb-1">1. Research Theme Overview</h4>
                          <p className="text-xs text-gray-600 leading-relaxed font-semibold">
                            Decentralized Clinical Telemetry Systems to allow bedside nurse environments to bypass floor noise fatigue. Incorporates STM32 nodes sending wireless BLE micro-packets. The research specifically aims to deliver custom vibration wristbands that filter nuisance alarms and only trigger on critical priority telemetry feeds.
                          </p>
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-[#2C1810] uppercase mb-1.5">2. Technical Block Diagram Layout</h4>
                          <div className="bg-[#FAF5EE] border rounded-xl p-4 flex items-center justify-center gap-2 border-dashed mb-2">
                            <div className="px-2.5 py-1.5 bg-white border rounded text-[10px] font-bold text-gray-700 shadow-sm">[Sensory Node]</div>
                            <div className="text-gray-450">→</div>
                            <div className="px-2.5 py-1.5 bg-white border rounded text-[10px] font-bold text-gray-700 shadow-sm">[BLE Protocol]</div>
                            <div className="text-gray-450">→</div>
                            <div className="px-2.5 py-1.5 bg-white border rounded text-[10px] font-bold text-gray-700 shadow-sm">[MCU Haptic Watch]</div>
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-[#2C1810] uppercase mb-1">3. Validation Criteria</h4>
                          <ul className="list-disc pl-4 text-xs text-gray-500 font-medium space-y-1">
                            <li>Firmware warning trigger latency &lt; 250ms under heavy RF load.</li>
                            <li>Continuous operating life using standard CR2032 cells &gt; 90 days.</li>
                            <li>Silent haptic frequency response loop set between 150Hz - 250Hz.</li>
                            <li>Packet drop tolerance threshold set strictly at &lt; 0.1% to guarantee safety.</li>
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-[#2C1810] uppercase mb-1">4. Clinical Safety Protocols</h4>
                          <p className="text-xs text-gray-600 leading-relaxed font-semibold">
                            Features an override alarm buzzer if BLE contact drops for more than 15 seconds. Emergency tactile warnings are prioritised dynamically using haptic feedback intensity scaling.
                          </p>
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-[#2C1810] uppercase mb-1">5. Deployment Constraints</h4>
                          <p className="text-xs text-gray-600 leading-relaxed font-semibold">
                            Targeting pilot installation at ICU Wards of the partnering general hospital. Devices must be sterilizable with 70% IPA wipes without deteriorating the silicone strap or ABS enclosure.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* SWOT Matrix Full Template */}
                    {activeReviewOutcomeId === "swot" && (
                      <div className="space-y-4">
                        <div className="border-b pb-2 mb-2 flex justify-between items-center text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                          <span>SWOT Analysis Template</span>
                          <span>Filled by Ananya Iyer</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 rounded-2xl border text-left bg-green-50/60 border-green-200">
                            <h4 className="text-xs font-black text-green-950 uppercase mb-2">S : STRENGTHS</h4>
                            <ul className="list-disc pl-4 text-[10px] text-green-800 font-semibold space-y-1.5">
                              <li>Low-cost hardware components (total prototype parts bill under $11).</li>
                              <li>Experienced firmware lead (Nitya Dixit) with BLE profiling history.</li>
                              <li>Strong clinical sponsor backing with direct access to hospital ICU.</li>
                              <li>Fast-response haptic drivers with low latency feedback loops.</li>
                            </ul>
                          </div>
                          <div className="p-4 rounded-2xl border text-left bg-blue-50/60 border-blue-200">
                            <h4 className="text-xs font-black text-blue-950 uppercase mb-2">W : WEAKNESSES</h4>
                            <ul className="list-disc pl-4 text-[10px] text-blue-800 font-semibold space-y-1.5">
                              <li>Increased power drain during continuous wireless advertising sync cycles.</li>
                              <li>Potential RF signals shielding caused by thick emergency room concrete.</li>
                              <li>Fragile enclosure prototyping requiring clean injection mold tooling.</li>
                            </ul>
                          </div>
                          <div className="p-4 rounded-2xl border text-left bg-purple-50/60 border-purple-200">
                            <h4 className="text-xs font-black text-purple-950 uppercase mb-2">O : OPPORTUNITIES</h4>
                            <ul className="list-disc pl-4 text-[10px] text-purple-800 font-semibold space-y-1.5">
                              <li>Expedited regulatory clinical clearance for non-invasive wearables.</li>
                              <li>Export mapping to auxiliary regional community care sub-stations.</li>
                              <li>Broadening wristband diagnostics to patient vital sign triggers.</li>
                            </ul>
                          </div>
                          <div className="p-4 rounded-2xl border text-left bg-rose-50/60 border-rose-200">
                            <h4 className="text-xs font-black text-rose-950 uppercase mb-2">T : THREATS</h4>
                            <ul className="list-disc pl-4 text-[10px] text-rose-800 font-semibold space-y-1.5">
                              <li>Severe alarm noise and physical floor chaos masking wrist vibration.</li>
                              <li>Supply chain volatility on low-power STM32 processor modules.</li>
                              <li>Competing telemetry system providers holding critical haptic patents.</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Literature Survey Full Template */}
                    {activeReviewOutcomeId === "lit" && (
                      <div className="space-y-4">
                        <div className="border-b pb-2 mb-2 flex justify-between items-center text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                          <span>Literature Survey Synthesis Matrix</span>
                          <span>Filled by Aarav Sharma</span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left border-collapse">
                            <thead>
                              <tr className="bg-gray-100/80 border-b font-black text-gray-500 uppercase text-[9px] tracking-wider">
                                <th className="p-2.5">Citation Key & Title</th>
                                <th className="p-2.5">Key Methodology</th>
                                <th className="p-2.5">Findings</th>
                                <th className="p-2.5 text-center">Relevance Match</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y font-semibold text-gray-600 text-left">
                              <tr className="hover:bg-gray-50">
                                <td className="p-2.5 font-bold text-gray-900">[Smith21] Alarm Fatigue</td>
                                <td className="p-2.5 text-[11px]">Observational study in general ICU wards</td>
                                <td className="p-2.5 text-[11px]">34% of floor auditory alarms are noise nuisance false positives.</td>
                                <td className="p-2.5 text-green-700 text-center">92%</td>
                              </tr>
                              <tr className="hover:bg-gray-50">
                                <td className="p-2.5 font-bold text-gray-900">[IEEE23] BLE Latency</td>
                                <td className="p-2.5 text-[11px]">Realtime packet rate wireless benchmark</td>
                                <td className="p-2.5 text-[11px]">Sub-50ms packet transmission latency achieved using fast BLE advertise cycles.</td>
                                <td className="p-2.5 text-green-700 text-center">95%</td>
                              </tr>
                              <tr className="hover:bg-gray-50">
                                <td className="p-2.5 font-bold text-gray-900">[Chen22] Telemetry Noise</td>
                                <td className="p-2.5 text-[11px]">Clinical telemetry wireless audit trials</td>
                                <td className="p-2.5 text-[11px]">BLE packet drop rate is kept below 0.08% within shielded hospital wards.</td>
                                <td className="p-2.5 text-green-700 text-center">96%</td>
                              </tr>
                              <tr className="hover:bg-gray-50">
                                <td className="p-2.5 font-bold text-gray-900">[Kumar24] Haptic Response</td>
                                <td className="p-2.5 text-[11px]">Tactile sensitivity and fatigue pilot test</td>
                                <td className="p-2.5 text-[11px]">Vibration alert feedback accelerates ICU nurse response speeds by 42%.</td>
                                <td className="p-2.5 text-green-700 text-center">98%</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* User Persona Full Template */}
                    {activeReviewOutcomeId === "persona" && (
                      <div className="space-y-5">
                        <div className="border-b pb-2 flex justify-between items-center text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                          <span>Target User Persona Sheet</span>
                          <span>Filled by Nitya Dixit</span>
                        </div>

                        <div className="bg-[#FAF5EE] rounded-2xl p-5 border flex flex-col md:flex-row gap-6 border-gray-200">
                          {/* Avatar left column */}
                          <div className="flex flex-col items-center text-center md:w-1/3 shrink-0">
                            <div className="w-20 h-20 rounded-full bg-[#EEDDCC] flex items-center justify-center font-black text-3xl text-[#2C1810] shadow-sm mb-3">
                              NS
                            </div>
                            <h4 className="text-sm font-black text-[#2C1810]">Sarah Jenkins, RN</h4>
                            <p className="text-[10px] text-gray-400 font-semibold mt-0.5">ICU Charge Nurse • Age 34</p>
                            <p className="text-[10px] text-gray-500 font-bold italic mt-3 leading-relaxed">
                              "Floor sirens are overwhelming; I need tactile haptics to notify me silently."
                            </p>
                          </div>

                          {/* Sliders right column */}
                          <div className="flex-1 space-y-4 text-left">
                            <div>
                              <h5 className="text-[10px] font-black text-[#2C1810] uppercase mb-1">Frustrations & Pain Points</h5>
                              <ul className="list-disc pl-4 text-[10px] text-gray-600 font-semibold space-y-1">
                                <li>Auditory alarm fatigue causes critical telemetry alerts to be delayed or ignored.</li>
                                <li>Bulky hardware pagers have short battery lives and heavy form factors.</li>
                                <li>Nuisance alarms from loose patient sensors interrupt critical ICU care rounds.</li>
                              </ul>
                            </div>

                            <div>
                              <h5 className="text-[10px] font-black text-[#2C1810] uppercase mb-1">Key Goals & Needs</h5>
                              <ul className="list-disc pl-4 text-[10px] text-gray-600 font-semibold space-y-1">
                                <li>Receive silent, distinct vibration pulses for high-priority vitals triggers.</li>
                                <li>Comfortable, sanitizable strap wearable design with continuous 90+ day battery runtime.</li>
                                <li>Clear, clutter-free telemetry status dashboards for rapid team handoffs.</li>
                              </ul>
                            </div>

                            <div className="space-y-2">
                              <span className="text-[9px] font-black text-gray-455 uppercase block">Clinical Persona Sliders</span>

                              <div>
                                <div className="flex justify-between text-[9px] font-bold text-gray-500 mb-0.5"><span>Alarm Tolerance</span><span>Low (85%)</span></div>
                                <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-[#C66B3D] h-full w-[85%]" />
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-[9px] font-bold text-gray-500 mb-0.5"><span>Floor Workload</span><span>Extreme (90%)</span></div>
                                <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-[#C66B3D] h-full w-[90%]" />
                                </div>
                              </div>
                            </div>
                          </div>

                        </div>
                      </div>
                    )}

                    {/* BOM Blueprint Full Template */}
                    {activeReviewOutcomeId === "bom" && (
                      <div className="space-y-5">
                        <div className="border-b pb-2 flex justify-between items-center text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                          <span>BOM Specifications & Blueprint Layout</span>
                          <span>Filled by Nitya Dixit</span>
                        </div>

                        {/* Part List Table */}
                        <div className="bg-white rounded-xl border overflow-hidden">
                          <table className="w-full text-xs text-left border-collapse">
                            <thead>
                              <tr className="bg-gray-100 border-b font-black text-gray-400 uppercase text-[9px]">
                                <th className="p-2">Component Part</th>
                                <th className="p-2">Description</th>
                                <th className="p-2 text-center">Qty</th>
                                <th className="p-2 text-right">Unit Cost</th>
                                <th className="p-2 text-right">Total</th>
                              </tr>
                            </thead>
                            <tbody className="font-semibold text-gray-600">
                              <tr className="border-b">
                                <td className="p-2 font-bold text-gray-900">STM32 MCU</td>
                                <td className="p-2 text-left">Low power ARM Cortex-M0 MCU module</td>
                                <td className="p-2 text-center">1</td>
                                <td className="p-2 text-right">$4.20</td>
                                <td className="p-2 text-right">$4.20</td>
                              </tr>
                              <tr className="border-b">
                                <td className="p-2 font-bold text-gray-900">BLE Chip</td>
                                <td className="p-2 text-left">Low-power RF transceiver 2.4GHz module</td>
                                <td className="p-2 text-center">1</td>
                                <td className="p-2 text-right">$2.10</td>
                                <td className="p-2 text-right">$2.10</td>
                              </tr>
                              <tr className="border-b">
                                <td className="p-2 font-bold text-gray-900">Haptic Motor</td>
                                <td className="p-2 text-left">Silent linear resonant haptic actuator motor</td>
                                <td className="p-2 text-center">1</td>
                                <td className="p-2 text-right">$0.90</td>
                                <td className="p-2 text-right">$0.90</td>
                              </tr>
                              <tr className="border-b">
                                <td className="p-2 font-bold text-gray-900">Battery Cell Holders</td>
                                <td className="p-2 text-left">Dual CR2032 secure battery coin clips</td>
                                <td className="p-2 text-center">2</td>
                                <td className="p-2 text-right">$0.20</td>
                                <td className="p-2 text-right">$0.40</td>
                              </tr>
                              <tr className="border-b">
                                <td className="p-2 font-bold text-gray-900">Silicone Strap</td>
                                <td className="p-2 text-left">Medical-grade anti-microbial watch straps</td>
                                <td className="p-2 text-center">1</td>
                                <td className="p-2 text-right">$1.50</td>
                                <td className="p-2 text-right">$1.50</td>
                              </tr>
                              <tr className="border-b">
                                <td className="p-2 font-bold text-gray-900">PCB Fabrications</td>
                                <td className="p-2 text-left">Custom FR4 dual-layer copper board routing</td>
                                <td className="p-2 text-center">1</td>
                                <td className="p-2 text-right">$1.20</td>
                                <td className="p-2 text-right">$1.20</td>
                              </tr>
                              <tr className="bg-gray-50 font-black text-[#2C1810]">
                                <td className="p-2" colSpan={4}>Total Cost estimate</td>
                                <td className="p-2 text-right">$10.30</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        {/* PCB CAD Visual layout */}
                        <div>
                          <h5 className="text-[10px] font-black text-[#2C1810] uppercase mb-2">Simulated CAD Board layout</h5>
                          <div className="h-28 rounded-2xl border bg-gray-950 relative flex items-center justify-center text-green-500 font-mono text-[9px] p-4">
                            <div className="absolute top-2 left-2 border border-green-500/30 p-1 rounded">MCU Node</div>
                            <div className="absolute bottom-2 right-2 border border-green-500/30 p-1 rounded">BLE Antenna</div>
                            <div className="w-16 h-1 bg-green-500/40 absolute rotate-12" />
                            <div className="w-24 h-0.5 bg-green-500/30 absolute -rotate-45" />
                            <span>[ STM32_PCB_Layout_v2 • Dynamic Traces ]</span>
                          </div>
                        </div>

                      </div>
                    )}

                  </div>

                  {/* RIGHT COLUMN: Evaluation Notepad controls inside Modal */}
                  <div className="lg:col-span-1 p-6 text-left bg-[#FAF7F5] border-l border-gray-150 flex flex-col justify-between">
                    <div className="space-y-6">
                      <div>
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Scope Review Feedback</span>
                        <textarea
                          rows={6}
                          placeholder="Provide feedback recommendations or detail correction revisions here..."
                          value={outcomeFeedback}
                          onChange={(e) => setOutcomeFeedback(e.target.value)}
                          className="w-full p-3 text-xs bg-white border border-[#EEDDCC] rounded-xl outline-none focus:border-[#8B5A2B] font-semibold leading-relaxed shadow-inner"
                        />
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleReviewDecision("Approved")}
                          className="flex-1 py-3 bg-[#2D6A4F] text-white font-black text-xs rounded-xl hover:opacity-95 active:scale-95 transition-all uppercase tracking-wider shadow"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReviewDecision("Revision Requested")}
                          className="flex-1 py-3 bg-[#C66B3D] text-white font-black text-xs rounded-xl hover:opacity-95 active:scale-95 transition-all uppercase tracking-wider shadow"
                        >
                          Request Revision
                        </button>
                      </div>
                    </div>

                    {/* Evaluation Log history */}
                    {logs.length > 0 && (
                      <div className="border-t border-[#8B5A2B]/10 pt-4 mt-6">
                        <span className="block text-[9px] uppercase font-black text-[#C66B3D] tracking-wider mb-3">Evaluation Log History</span>
                        <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1">
                          {logs.map((log: any, idx: number) => (
                            <div key={idx} className="bg-white p-2.5 rounded-xl border border-[#8B5A2B]/5 text-[11px] leading-normal shadow-sm">
                              <div className="flex justify-between items-center font-bold mb-1">
                                <span className={log.action === "Approved" ? "text-[#1B4332]" : "text-red-700"}>
                                  {log.action}
                                </span>
                                <span className="text-[9px] text-gray-400">{log.timestamp}</span>
                              </div>
                              <p className="text-gray-600 font-medium italic">"{log.comment}"</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>

                </div>

              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

    </div>
  );
};

export default MentorDashboardContent;
