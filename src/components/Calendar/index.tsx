// @/components/Calendar/index.tsx
import React, { useState, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { 
  Users, 
  UserCheck, 
  Star, 
  BellRing, 
  Clock, 
  Video, 
  CheckCircle,
  AlertCircle,
  Layers
} from "lucide-react";

// Components
import CalendarGrid from "@/components/Calendar/calendarGrid";
import EventModal from "@/components/Calendar/eventModal";
import EventDetails from "@/components/Calendar/eventDetails";

// Types
import { CalendarEvent, CalendarView, EventInvitation } from "./types";

// Rich mock events set up for a task management system
const mockEvents: CalendarEvent[] = [
  {
    id: "1",
    title: "Project Alpha Standup",
    description: "Daily sprint progress alignment with the engineering team",
    startDate: new Date(new Date().setHours(10, 0, 0, 0)),
    deadline: new Date(new Date().setHours(10, 30, 0, 0)),
    type: "meeting",
    priority: "medium",
    status: "confirmed",
    createdBy: "Alex Johnson",
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: ["Alex Johnson", "Maria Garcia", "David Chen"],
    location: "Zoom Call",
    meetingLink: "https://zoom.us/j/123456789",
    projectName: "Sprint Alpha",
    scope: "team",
  },
  {
    id: "2",
    title: "Industry Mentor Steering Sync",
    description: "Quarterly review of CSF deliverables and strategic roadmap alignment",
    startDate: new Date(new Date().setHours(14, 0, 0, 0)),
    deadline: new Date(new Date().setHours(15, 0, 0, 0)),
    type: "feedback",
    priority: "high",
    status: "confirmed",
    createdBy: "Sarah Wilson (Industry Mentor)",
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: ["Sarah Wilson", "David Chen", "Team Lead"],
    location: "Google Meet",
    meetingLink: "https://meet.google.com/abc-defg-hij",
    projectName: "Corporate Portal Integration",
    scope: "mentor",
  },
  {
    id: "3",
    title: "Task Submission Deadline",
    description: "Final submission of UX wireframes and database schema files",
    startDate: new Date(new Date().setDate(new Date().getDate() + 1)),
    deadline: new Date(new Date().setDate(new Date().getDate() + 1)),
    type: "deadline",
    priority: "high",
    status: "pending",
    createdBy: "System",
    createdAt: new Date(),
    updatedAt: new Date(),
    projectName: "Sthitih Platform Redesign",
    scope: "team",
  },
  {
    id: "4",
    title: "Functional Mentor Milestone Review",
    description: "Sync with Functional Mentor to validate prototype test plans",
    startDate: new Date(new Date().setDate(new Date().getDate() + 3)),
    deadline: new Date(new Date().setDate(new Date().getDate() + 3)),
    type: "meeting",
    priority: "high",
    status: "pending",
    createdBy: "Michael Chen (Functional Mentor)",
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: ["Michael Chen", "Team Members"],
    location: "Teams Sync",
    meetingLink: "https://teams.microsoft.com",
    projectName: "Sthitih Platform Redesign",
    scope: "mentor",
  },
  {
    id: "5",
    title: "Personal Portfolio Review Preparation",
    description: "Organize self-evaluation feedback and presentation slides",
    startDate: new Date(new Date().setDate(new Date().getDate() + 2)),
    deadline: new Date(new Date().setDate(new Date().getDate() + 2)),
    type: "personal",
    priority: "low",
    status: "confirmed",
    createdBy: "Current User",
    createdAt: new Date(),
    updatedAt: new Date(),
    scope: "personal",
  },
  {
    id: "6",
    title: "Review Design Assets",
    description: "Examine mentor comments on the design draft and adjust colors",
    startDate: new Date(new Date().setDate(new Date().getDate() + 4)),
    deadline: new Date(new Date().setDate(new Date().getDate() + 4)),
    type: "task",
    priority: "medium",
    status: "pending",
    createdBy: "Sarah Wilson",
    createdAt: new Date(),
    updatedAt: new Date(),
    scope: "personal",
  }
];

const CalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [events, setEvents] = useState<CalendarEvent[]>(mockEvents);
  const [, setInvitations] = useState<EventInvitation[]>([]);
  const [activeScope, setActiveScope] = useState<"all" | "team" | "mentor" | "personal">("all");

  // Modal states
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | undefined>();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedEventForDetails, setSelectedEventForDetails] = useState<CalendarEvent | undefined>();

  // Handle event creation/update
  const handleSaveEvent = useCallback(
    async (eventData: Partial<CalendarEvent>) => {
      try {
        if (eventData.id) {
          setEvents((prev) =>
            prev.map((e) =>
              e.id === eventData.id
                ? ({ ...e, ...eventData } as CalendarEvent)
                : e,
            ),
          );
        } else {
          const newEvent: CalendarEvent = {
            id: Math.random().toString(36).substring(2, 9),
            ...eventData,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: "Current User",
            status: "confirmed",
          } as CalendarEvent;
          setEvents((prev) => [...prev, newEvent]);
        }
      } catch (error) {
        console.error("Failed to save event:", error);
        throw error;
      }
    },
    [],
  );

  // Handle event deletion
  const handleDeleteEvent = useCallback(async (eventId: string) => {
    try {
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      setSelectedEventForDetails(undefined);
    } catch (error) {
      console.error("Failed to delete event:", error);
    }
  }, []);

  // Handle invitation response
  const handleInvitationResponse = useCallback(
    async (
      invitationId: string,
      status: "accepted" | "declined" | "tentative",
    ) => {
      try {
        setInvitations((prev) =>
          prev.map((i) =>
            i.id === invitationId
              ? { ...i, status, respondedAt: new Date() }
              : i,
          ),
        );

        setEvents((prev) =>
          prev.map((e) =>
            e.id === invitationId
              ? {
                  ...e,
                  status: status === "accepted" ? "confirmed" : "cancelled",
                }
              : e,
          ),
        );
      } catch (error) {
        console.error("Failed to respond to invitation:", error);
      }
    },
    [],
  );

  // Toggle task status client side for interactive Reminder Board
  const toggleTaskStatus = useCallback((eventId: string) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? { ...e, status: e.status === "completed" ? "pending" : "completed" }
          : e
      )
    );
  }, []);

  // Handle Date Clicks
  const handleDateClick = useCallback((date: Date) => {
    setSelectedDate(date);
    setSelectedEvent(undefined);
    setIsEventModalOpen(true);
  }, []);

  const handleAddEvent = useCallback((date: Date) => {
    setSelectedDate(date);
    setSelectedEvent(undefined);
    setIsEventModalOpen(true);
  }, []);

  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEventForDetails(event);
  }, []);

  const handleEditEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setSelectedEventForDetails(undefined);
    setIsEventModalOpen(true);
  }, []);

  // Filter events based on the active scope selection
  const filteredEventsForCalendar = useMemo(() => {
    if (activeScope === "all") return events;
    return events.filter((e) => e.scope === activeScope);
  }, [events, activeScope]);

  // Extract events suitable for the Reminders Board (deadlines & tasks)
  const taskReminders = useMemo(() => {
    return events
      .filter((e) => (e.type === "task" || e.type === "deadline") && (activeScope === "all" || e.scope === activeScope))
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }, [events, activeScope]);

  // Extract events suitable for the Meeting Board (meetings & feedback syncs)
  const meetingSyncs = useMemo(() => {
    return events
      .filter((e) => (e.type === "meeting" || e.type === "feedback") && (activeScope === "all" || e.scope === activeScope))
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }, [events, activeScope]);

  return (
    <div className="px-4 py-6 bg-[#F9FAFB] min-h-[calc(100vh-4rem)]">
      {/* Main Grid: Calendar Grid (3/4 width) + Boards (1/4 width) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[780px]">
        
        {/* Left Column: Calendar Component */}
        <div className="lg:col-span-3 h-full">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <CalendarGrid
              currentDate={currentDate}
              setCurrentDate={setCurrentDate}
              view={view}
              setView={setView}
              events={filteredEventsForCalendar}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
              onAddEvent={handleAddEvent}
            />
          </motion.div>
        </div>

        {/* Right Column: Event & Reminder Boards */}
        <div className="lg:col-span-1 h-full flex flex-col gap-4">
          
          {/* Audience Filter Widget */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3 shrink-0">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#993300]" /> Scope Filters
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "all", label: "All Board", icon: Layers },
                { id: "team", label: "Team Sync", icon: Users },
                { id: "mentor", label: "Mentor Sync", icon: UserCheck },
                { id: "personal", label: "Personal", icon: Star },
              ].map((scope) => (
                <button
                  key={scope.id}
                  onClick={() => setActiveScope(scope.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    activeScope === scope.id
                      ? "bg-[#993300] text-white border-[#993300] shadow-sm"
                      : "bg-white hover:bg-gray-50 text-gray-700 border-gray-200"
                  }`}
                >
                  <scope.icon className="w-3.5 h-3.5" />
                  <span className="truncate">{scope.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Reminder / Deadlines Board */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex-1 min-h-0 flex flex-col">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                <BellRing className="w-4 h-4 text-amber-500" /> Reminders & Tasks
              </h3>
              <span className="text-[10px] bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 rounded-full font-bold">
                {taskReminders.filter(t => t.status !== "completed").length} active
              </span>
            </div>

            {taskReminders.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <CheckCircle className="w-8 h-8 text-emerald-500 mb-2" />
                <p className="text-xs font-semibold text-gray-600">All caught up!</p>
                <p className="text-[10px] text-gray-400 mt-0.5">No tasks or deadlines listed.</p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2.5">
                {taskReminders.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 bg-white rounded-xl border border-gray-100 flex items-start gap-2.5 hover:shadow-sm transition-all"
                  >
                    <input
                      type="checkbox"
                      checked={task.status === "completed"}
                      onChange={() => toggleTaskStatus(task.id)}
                      className="mt-1 rounded cursor-pointer accent-emerald-500 w-4 h-4 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-semibold truncate ${task.status === "completed" ? "line-through text-gray-400" : "text-gray-900"}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1">
                        <Clock className="w-3 h-3 text-amber-500" />
                        <span>Due {task.startDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                        {task.projectName && (
                          <span className="truncate max-w-[80px] bg-gray-100 px-1 py-0.5 rounded text-[8px]">{task.projectName}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sync & Mentor Meetings Board */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex-1 min-h-0 flex flex-col">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-purple-500" /> Sync & Mentor Syncs
              </h3>
              <span className="text-[10px] bg-purple-50 text-purple-600 border border-purple-200 px-2 py-0.5 rounded-full font-bold">
                {meetingSyncs.length} total
              </span>
            </div>

            {meetingSyncs.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <AlertCircle className="w-8 h-8 text-purple-400 mb-2" />
                <p className="text-xs font-semibold text-gray-600">No scheduled meetings</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Use the calendar to schedule a session.</p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2.5">
                {meetingSyncs.map((meet) => (
                  <div
                    key={meet.id}
                    className="p-3 bg-white rounded-xl border border-gray-100 hover:shadow-sm transition-all"
                  >
                    <div className="flex justify-between items-start gap-1">
                      <p className="text-xs font-semibold text-gray-900 truncate flex-1">
                        {meet.title}
                      </p>
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        meet.scope === "mentor" ? "bg-amber-100 text-amber-800" : "bg-purple-100 text-purple-800"
                      }`}>
                        {meet.scope}
                      </span>
                    </div>

                    <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-500" />
                      <span>{meet.startDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                    </p>

                    {meet.meetingLink && (
                      <a
                        href={meet.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2.5 w-full py-1.5 px-3 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-600 text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Video className="w-3 h-3" /> Join Call
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Event Details Sidebar */}
      {createPortal(
        <AnimatePresence>
          {selectedEventForDetails && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-end bg-black/40 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                transition={{ duration: 0.2 }}
                className="h-full p-4 overflow-y-auto flex items-center"
              >
                <EventDetails
                  event={selectedEventForDetails}
                  onClose={() => setSelectedEventForDetails(undefined)}
                  onEdit={handleEditEvent}
                  onDelete={handleDeleteEvent}
                  onRespond={handleInvitationResponse}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Event Modal */}
      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false);
          setSelectedEvent(undefined);
          setSelectedDate(undefined);
        }}
        onSave={handleSaveEvent}
        event={selectedEvent}
        selectedDate={selectedDate}
      />
    </div>
  );
};

export default CalendarPage;