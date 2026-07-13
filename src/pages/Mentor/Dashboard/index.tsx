import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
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
  Download
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useMentorProjects } from '@/hooks/useMentorProjects';
import {
  portfolioProjects,
  calendarEventsByDate,
  feedItems
} from './dummyData';

const GeneralMentorDashboard: React.FC<{
  projects: any[];
  isLoading: boolean;
  onSelectProject: (id: string) => void;
}> = ({ projects: _projects, onSelectProject }) => {
  const [selectedDate, setSelectedDate] = React.useState<number>(13);


  React.useEffect(() => {
    localStorage.setItem("activeView", "mentor");
  }, []);

  const calendarWeeks = [
    [null, null, 11, 12, 13, 14, 15],
    [16, 17, 18, 19, 20, 21, 22],
    [23, 24, 25, null, null, null, null]
  ];

  const dotDates = [13, 15, 16, 17, 20];

  const handleCardClick = (dummyId: string) => {
    onSelectProject(dummyId);
  };

  const handleJoinSession = (title: string) => {
    const loadingToast = toast.loading(`Connecting to "${title}" room...`);
    setTimeout(() => {
      toast.dismiss(loadingToast);
      toast.success(`Successfully joined meeting!`);
    }, 1500);
  };

  const activeEvents = calendarEventsByDate[selectedDate] || [];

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
                  Projects Under Your Mentorship
                </h2>
                <p className="text-xs text-gray-450 font-semibold text-left mt-1">
                  Oversee active research pipelines and maturity validation.
                </p>
              </div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {portfolioProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => handleCardClick(project.id)}
                  className="bg-[#FAF5EE] rounded-3xl p-6 shadow-sm border border-[#E5DEC9] border-l-[6px] flex flex-col justify-between min-h-[260px] cursor-pointer hover:shadow-md hover:scale-[1.01] transition-all duration-300"
                  style={{
                    borderLeftColor: project.status === "HEALTHY"
                      ? "#2D6A4F"
                      : project.status === "AT RISK"
                        ? "#C66B3D"
                        : "#D9534F"
                  }}
                >
                  {/* Top category & status */}
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black tracking-widest text-left text-[#C66B3D] uppercase">
                        {project.category}
                      </span>
                      <span
                        className="text-[9px] font-black px-2.5 py-0.5 rounded-md tracking-wider uppercase"
                        style={{
                          backgroundColor: project.status === "HEALTHY"
                            ? "rgba(45, 106, 79, 0.08)"
                            : project.status === "AT RISK"
                              ? "rgba(198, 107, 61, 0.08)"
                              : "rgba(217, 83, 79, 0.08)",
                          color: project.status === "HEALTHY"
                            ? "#2D6A4F"
                            : project.status === "AT RISK"
                              ? "#C66B3D"
                              : "#D9534F"
                        }}
                      >
                        {project.status}
                      </span>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="text-lg font-black text-left mb-1.5 leading-snug" style={{ color: "#2C1810" }}>
                      {project.title}
                    </h3>
                    <p className="text-xs font-bold text-left mb-4 text-gray-500">
                      {project.org} • Lead: {project.lead}
                    </p>

                    {/* Milestones progress steps */}
                    <div className="mb-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-between items-center text-xs font-black text-[#2C1810] mb-2">
                        <span>Lifecycle Milestones</span>
                        <span className="text-gray-400">{project.maturity} Maturity</span>
                      </div>
                      <div className="flex items-center justify-between w-full gap-0.5">
                        {project.milestones.slice(0, 8).map((m, mIdx) => (
                          <div
                            key={mIdx}
                            className={`w-3.5 h-3.5 rounded-full flex-shrink-0 flex items-center justify-center ${m === false ? "animate-pulse-orange" : ""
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

                  {/* Warning/Attention box */}
                  <div>
                    <div
                      className="flex items-center gap-2 py-2 px-3 rounded-xl mb-4 border"
                      style={{
                        backgroundColor: project.status === "HEALTHY" ? "rgba(45, 106, 79, 0.05)" : project.status === "AT RISK" ? "#FFF8F2" : "#FFF0F0",
                        borderColor: project.status === "HEALTHY" ? "#D1E2D9" : project.status === "AT RISK" ? "#FCE8D5" : "#FCE8E8",
                        color: project.status === "HEALTHY" ? "#2D6A4F" : project.status === "AT RISK" ? "#8B5A2B" : "#C92A2A"
                      }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: project.status === "HEALTHY" ? "#2D6A4F" : project.status === "AT RISK" ? "#C66B3D" : "#D9534F"
                        }}
                      />
                      <span
                        className="text-xs font-semibold leading-normal text-left"
                      >
                        {project.attention}
                      </span>
                    </div>

                    {/* Footer team metrics */}
                    <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#2C1810]/60">
                        <Users className="w-4 h-4 text-gray-450" />
                        <span>{project.members} Team Members</span>
                      </div>
                      <button
                        className="font-black text-xs tracking-widest uppercase flex items-center gap-1 hover:opacity-80 transition-all"
                        style={{
                          color: project.status === "HEALTHY"
                            ? "#2D6A4F"
                            : project.status === "AT RISK"
                              ? "#C66B3D"
                              : "#D9534F"
                        }}
                      >
                        <span>ENTER WORKSPACE &gt;</span>
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Right Column: Calendar Slots & Active Feed */}
        <div className="space-y-6 text-left">
          {/* Calendar Widget */}
          <div
            className="bg-white rounded-[2rem] p-6 border shadow-sm"
            style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
          >
            <div className="flex justify-between items-center mb-6">
              <span className="text-sm font-black text-[#2C1810] tracking-widest uppercase">PORTFOLIO CALENDAR</span>
              <span className="text-xs font-black text-gray-400 tracking-wider uppercase">JULY 2026</span>
            </div>

            {/* Weeks */}
            <div className="grid grid-cols-7 gap-y-3 gap-x-1.5 text-center mb-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>

              {calendarWeeks.flatMap((week) =>
                week.map((day, idx) => {
                  if (day === null) return <span key={`empty-${idx}`} />;
                  const hasDot = dotDates.includes(day);
                  const isSelected = selectedDate === day;

                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedDate(day)}
                      className={`w-8.5 h-8.5 rounded-xl flex flex-col items-center justify-center font-black text-xs transition-all hover:opacity-90 active:scale-95 ${isSelected
                          ? "bg-[#2D6A4F] text-white shadow-md scale-105"
                          : "bg-[#FAF7F5] text-[#2C1810] hover:bg-gray-150"
                        }`}
                    >
                      <span className={hasDot ? "-mt-0.5" : ""}>{day}</span>
                      {hasDot && (
                        <span className={`w-1 h-1 rounded-full mt-0.5 ${isSelected ? "bg-[#FAF7F5]" : "bg-[#C66B3D]"}`} />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Event ledger list */}
            <div className="border-t pt-4">
              <span className="text-[9px] font-black text-[#C66B3D] tracking-widest block uppercase mb-3">
                Reviews for July {selectedDate}
              </span>

              {activeEvents.length === 0 ? (
                <div className="flex items-center gap-2 text-gray-450 py-3 bg-gray-50 rounded-2xl px-3 text-xs font-semibold border border-dashed">
                  <CheckCircle className="w-4 h-4 text-green-700" />
                  <span>No reviews scheduled. All systems nominal.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-4 rounded-3xl bg-white border border-gray-150 border-l-[6px] border-l-[#C66B3D] flex justify-between items-center shadow-sm"
                    >
                      <div className="text-left">
                        <h4 className="text-xs font-black text-[#2C1810] mb-0.5 leading-snug">{ev.title}</h4>
                        <p className="text-[10px] text-gray-400 font-semibold leading-relaxed">
                          {ev.project} • {ev.time}
                        </p>
                      </div>
                      <button
                        onClick={() => handleJoinSession(ev.title)}
                        className="px-3.5 py-1.5 bg-[#C66B3D] text-white text-[9.5px] font-black uppercase rounded-full tracking-wider hover:opacity-90 active:scale-95 transition-all shrink-0 ml-3 shadow-sm"
                      >
                        JOIN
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
                ACTIVE FEED & ROADBLOCKS
              </span>
            </div>

            <div className="relative border-l border-gray-150 pl-5 ml-2.5 space-y-6">
              {feedItems.map((item) => (
                <div key={item.id} className="relative">
                  <div
                    className={`absolute -left-[27px] top-[3.5px] w-3.5 h-3.5 rounded-full border-2 border-white ${item.isGreen ? "bg-[#1B4332]" : "bg-gray-300"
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
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

interface MentorDashboardContentProps {
  projectId?: string;
}

const MentorDashboardContent: React.FC<MentorDashboardContentProps> = ({ projectId }) => {
  const auth = useAuth();
  const { projects, loading } = useMentorProjects("Functional Mentor");
  const [searchParams, setSearchParams] = useSearchParams();

  // Selected project ID for frontend-only workspace navigation
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null);

  // Sync selectedProjectId with search parameters from React Router
  const activeProjectId = projectId || searchParams.get("projectId") || selectedProjectId;

  // Inner workspace subview tab trigger
  const [subView, setSubView] = React.useState<"submissions" | "phases" | "chat" | "hours" | "charter">("submissions");

  // Outcomes Dossier State list (custom styled representations for every document)
  const [outcomes, setOutcomes] = React.useState([
    {
      id: "charter",
      name: "Project Focus Charter & Research Theme",
      file: "Research_Theme_Charter_v2.pdf",
      version: "v2.0",
      submitter: "Nitya Dixit",
      date: "12-07-2026",
      status: "Approved",
      category: "THEME FINALIZATION",
      timeLabel: "3 weeks ago",
      details: "Decentralized Clinical Telemetry Systems",
      desc: "Focusing on hardware interfaces, firmware loops, and low-latency micro-grids to ensure remote clinician warnings trigger instantly. Details include BLE communication specs and haptic vibration pattern triggers."
    },
    {
      id: "swot",
      name: "SWOT Analysis & Market Sizing Matrix",
      file: "SWOT_Analysis_Matrix.xlsx",
      version: "v1.2",
      submitter: "Ananya Iyer",
      date: "13-07-2026",
      status: "Approved",
      category: "MARKET OPPORTUNITY EXPLORATION",
      timeLabel: "2 weeks ago",
      details: "Strengths, Weaknesses, Opportunities, Threats",
      desc: "Clinical environment risk matrix analyzing emergency room RF shielding, low component BOM costs, rural clinic adoption paths, and audio warning override interference guidelines."
    },
    {
      id: "lit",
      name: "Literature Survey & Citation Synthesis",
      file: "Literature_Survey_v3.pdf",
      version: "v3.1",
      submitter: "Aarav Sharma",
      date: "11-07-2026",
      status: "Under Review",
      category: "LITERATURE REVIEW & SYNTHESIS",
      timeLabel: "1 week ago",
      details: "ICU Alarm Mitigation Survey",
      desc: "Critical compilation of 12 clinical studies measuring sensory threshold limits, haptic pulse frequencies, response latency, and alarm fatigue in telemetry workflows."
    },
    {
      id: "persona",
      name: "User Persona & Target Stakeholder Map",
      file: "User_Persona_ICU.pdf",
      version: "v1.0",
      submitter: "Nitya Dixit",
      date: "10-07-2026",
      status: "Approved",
      category: "FOUNDATIONAL KNOWLEDGE ASSESSMENT",
      timeLabel: "4 days ago",
      details: "Nurse Sarah (Age 34)",
      desc: "Requires silent tactile feedback wristband notifications to bypass floor sensory alarm noise fatigue. Includes full empathy maps and clinical round time tracker flows."
    },
    {
      id: "bom",
      name: "BOM & Technical Blueprint Specifications",
      file: "BOM_Hardware_Specs.pdf",
      version: "v2.4",
      submitter: "Nitya Dixit",
      date: "13-07-2026",
      status: "Revision Requested",
      category: "TECHNICAL SPECS & BLUEPRINT",
      timeLabel: "Yesterday",
      details: "CAD PCB Node Layout",
      desc: "Detailed STM32 node MCU schematics, BLE wireless module transceiver integration, haptic vibrator circuit layout, enclosure specs, and full bill of materials pricing index."
    }
  ]);

  // Modal template review toggles
  const [activeReviewOutcomeId, setActiveReviewOutcomeId] = React.useState<string | null>(null);
  const [showFullTemplateModal, setShowFullTemplateModal] = React.useState<boolean>(false);
  const [outcomeFeedback, setOutcomeFeedback] = React.useState<string>("");

  // Evaluation Logs Notepad ledger
  const [evaluationLogs, setEvaluationLogs] = React.useState<Record<string, { action: string; comment: string; timestamp: string }[]>>({
    "charter": [
      { action: "Approved", comment: "Initial focus boundaries mapped correctly.", timestamp: "12-07-2026" }
    ],
    "swot": [
      { action: "Approved", comment: "Market opportunities fit target clinical criteria.", timestamp: "13-07-2026" }
    ]
  });

  // Availability schedule slots logged by mentor
  const [scheduleSlots, setScheduleSlots] = React.useState([
    { id: "slot-1", label: "Charter Review & Milestone Validation", time: "11:30 AM" },
    { id: "slot-2", label: "Sustain-Grid AI Milestone Sync", time: "03:00 PM" }
  ]);
  const [newSlotLabel, setNewSlotLabel] = React.useState("");
  const [newSlotTime, setNewSlotTime] = React.useState("09:00 AM");

  // Mentorship Hours Log State
  const [mentorshipHours, setMentorshipHours] = React.useState([
    { id: "h-1", date: "08-07-2026", activity: "Offline PCB Schematic Review", type: "Offline Prep", hours: 2.5, status: "Signed-off" },
    { id: "h-2", date: "10-07-2026", activity: "Online Milestone Review Sync", type: "Online Sync", hours: 1.5, status: "Signed-off" },
    { id: "h-3", date: "12-07-2026", activity: "Offline Literature Survey Validation", type: "Offline Prep", hours: 3.0, status: "Signed-off" }
  ]);
  const [newHourActivity, setNewHourActivity] = React.useState("");
  const [newHourType, setNewHourType] = React.useState("Offline Prep");
  const [newHourValue, setNewHourValue] = React.useState("1.0");
  const [newHourDate, setNewHourDate] = React.useState("2026-07-13");

  // Encrypted Chat Threads channels state
  const [activeChatChannel, setActiveChatChannel] = React.useState<string>("#student-team");
  const [chatMessages, setChatMessages] = React.useState<Record<string, { id: string; sender: string; role: string; text: string; time: string }[]>>({
    "#student-team": [
      { id: "m1", sender: "Nitya Dixit", role: "Student Lead", text: "Dr. Roy, we updated the STM32 board layouts. Can you review?", time: "02:15 PM" },
      { id: "m2", sender: "Aarav Sharma", role: "Developer", text: "Added the tactile sensory delay graphs as well.", time: "02:22 PM" }
    ],
    "#faculty-advisor": [
      { id: "f1", sender: "Dr. Amit Roy", role: "Faculty Co-advisor", text: "I completed the ethics research clearance parameters.", time: "11:00 AM" }
    ]
  });
  const [typedMessage, setTypedMessage] = React.useState("");

  const projectsList = projects.length > 0 ? projects : portfolioProjects;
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
      sender: auth.user?.name || "Dr. Amit Roy",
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
  const sortedOutcomes = [...outcomes].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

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
          isLoading={loading}
          onSelectProject={handleSelectProject}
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
                  IDEATION & CONCEPT VALIDATION
                </span>
                <span className="px-2 py-0.5 bg-amber-50 text-[#C66B3D] text-[9px] font-black uppercase rounded-md tracking-wider border">
                  HEALTHY
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-[#2C1810]">
                {currentProject ? ((currentProject as any).projectTitle || (currentProject as any).title) : "Automated Glass Scoring & Splitting System"}
              </h2>
              <p className="text-xs text-gray-500 font-bold mt-1">
                Student Lead: <span className="text-[#2C1810]">nitya dixit</span> • Research Lab: <span className="text-[#2C1810]">innovation labs</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-1 bg-white p-1 rounded-2xl border border-gray-200 shadow-sm text-xs font-bold w-fit">
              {(["submissions", "phases", "chat", "hours", "charter"] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => {
                    setSubView(view);
                    setActiveReviewOutcomeId(null);
                  }}
                  className={`px-4 py-2 rounded-xl transition-all ${subView === view
                      ? "bg-[#1B4332] text-white shadow-sm font-black"
                      : "text-gray-400 hover:text-gray-900"
                    }`}
                >
                  {view === "submissions" && "Submissions & Reviews"}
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
                        5 Submissions
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {sortedOutcomes.map((item) => (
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
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right column (Availability log slots) */}
                <div className="lg:col-span-1">
                  <div
                    className="bg-white rounded-3xl p-5 border shadow-sm text-left border-gray-200/80"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-xs font-black text-[#2C1810] tracking-wider">AVAILABILITY SLOTS</span>
                      </div>
                      <span className="text-[10px] font-black text-gray-400 tracking-wider">JULY 2026</span>
                    </div>

                    {/* Calendar days grid */}
                    <div className="grid grid-cols-7 gap-y-3 gap-x-1 text-center mb-4 text-xs font-semibold text-gray-400 border-b pb-4">
                      <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>

                      {calendarWeeks.flatMap((week) =>
                        week.map((day, idx) => {
                          if (day === null) return <span key={`spec-empty-${idx}`} />;
                          const isSpecial = day === 14;

                          return (
                            <div
                              key={day}
                              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs"
                              style={{
                                backgroundColor: isSpecial ? "#1B4332" : "transparent",
                                color: isSpecial ? "#FAF7F5" : "#2C1810"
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
                        Log Availability for July 14
                      </span>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Slot details..."
                          value={newSlotLabel}
                          onChange={(e) => setNewSlotLabel(e.target.value)}
                          className="flex-1 px-3 py-2 text-xs bg-gray-50 border rounded-xl outline-none focus:bg-white text-gray-700 font-semibold"
                        />
                        <select
                          value={newSlotTime}
                          onChange={(e) => setNewSlotTime(e.target.value)}
                          className="px-2 py-2 text-xs bg-gray-50 border rounded-xl outline-none text-gray-700 font-bold"
                        >
                          <option>09:00 AM</option>
                          <option>10:00 AM</option>
                          <option>11:30 AM</option>
                          <option>02:00 PM</option>
                          <option>03:00 PM</option>
                        </select>
                        <button
                          onClick={handleAddSlot}
                          className="w-8 h-8 rounded-full bg-[#1B4332] text-white flex items-center justify-center hover:opacity-95 font-extrabold"
                        >
                          +
                        </button>
                      </div>

                      {/* Slots ledger */}
                      <div className="space-y-2 pt-2 border-t">
                        {scheduleSlots.map((slot) => (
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
                              className="text-gray-455 hover:text-red-700 font-extrabold text-sm px-1.5"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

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
                    <div className="flex-1 space-y-4 overflow-y-auto mb-4 max-h-[300px] pr-1.5 flex flex-col">
                      {(chatMessages[activeChatChannel] || []).map((msg) => {
                        const isMe = msg.sender === (auth.user?.name || "Dr. Amit Roy");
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
                      })}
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
                      {mentorshipHours.map((h) => (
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
                      ))}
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
                  <div><span>Target Milestone</span>: <span className="text-gray-900 font-bold">Milestone 4</span></div>
                  <div><span>Research Lab Unit</span>: <span className="text-gray-900 font-bold">Innovation Labs</span></div>
                  <div><span>Primary Sponsor</span>: <span className="text-gray-900 font-bold">Health Care Foundation</span></div>
                  <div><span>Start Date</span>: <span className="text-gray-900 font-bold">01-06-2026</span></div>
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
