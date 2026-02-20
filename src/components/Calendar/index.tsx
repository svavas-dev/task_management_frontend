// @/pages/User/Calendar/index.tsx
import React, { useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Components
import CalendarGrid from "@/components/Calendar/calendarGrid";
import EventModal from "@/components/Calendar/eventModal";
import EventDetails from "@/components/Calendar/eventDetails";

// Types
import { CalendarEvent, CalendarView, EventInvitation } from "./types";

// Mock data for demonstration
const mockEvents: CalendarEvent[] = [
  {
    id: "1",
    title: "Team Standup",
    description: "Daily sync with the development team",
    startDate: new Date(new Date().setHours(10, 0, 0, 0)),
    deadline: new Date(new Date().setHours(10, 30, 0, 0)),
    type: "meeting",
    priority: "medium",
    status: "confirmed",
    createdBy: "John Doe",
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: ["John Doe", "Jane Smith", "Mike Johnson"],
    location: "Zoom",
    meetingLink: "https://zoom.us/j/123456789",
    projectName: "Project Management App",
  },
  {
    id: "2",
    title: "Design Review",
    description: "Review UI/UX designs for the new dashboard",
    startDate: new Date(new Date().setHours(14, 0, 0, 0)),
    deadline: new Date(new Date().setHours(15, 0, 0, 0)),
    type: "feedback",
    priority: "high",
    status: "confirmed",
    createdBy: "Sarah Wilson",
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: ["Sarah Wilson", "Alex Chen", "Lisa Park"],
    location: "Design Studio",
    projectName: "Dashboard Redesign",
  },
  {
    id: "3",
    title: "Project Deadline",
    description: "Submit final deliverables for Sprint 12",
    startDate: new Date(new Date().setDate(new Date().getDate() + 3)),
    deadline: new Date(new Date().setDate(new Date().getDate() + 3)),
    type: "deadline",
    priority: "high",
    status: "pending",
    createdBy: "Project Manager",
    createdAt: new Date(),
    updatedAt: new Date(),
    projectId: "proj-123",
    projectName: "Client Portal",
    taskId: "task-456",
  },
  {
    id: "4",
    title: "Client Meeting",
    description: "Quarterly review with client stakeholders",
    startDate: new Date(new Date().setDate(new Date().getDate() + 5)),
    deadline: new Date(new Date().setDate(new Date().getDate() + 5)),
    type: "meeting",
    priority: "high",
    status: "confirmed",
    createdBy: "Account Manager",
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: ["Client Team", "Project Lead", "Technical Architect"],
    location: "Client Office",
    meetingLink: "https://meet.google.com/abc-defg-hij",
    projectName: "Enterprise Solution",
  },
  {
    id: "5",
    title: "Team Building",
    description: "Virtual team building activity",
    startDate: new Date(new Date().setDate(new Date().getDate() + 7)),
    deadline: new Date(new Date().setDate(new Date().getDate() + 7)),
    type: "personal",
    priority: "low",
    status: "confirmed",
    createdBy: "HR Department",
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: ["All Team Members"],
    location: "Virtual",
  },
  {
    id: "6",
    title: "Project Invitation",
    description: "You have been invited to join the Mobile App project",
    startDate: new Date(),
    deadline: new Date(),
    type: "invitation",
    priority: "medium",
    status: "pending",
    createdBy: "Team Lead",
    createdAt: new Date(),
    updatedAt: new Date(),
    invitedBy: "Michael Chen",
    participants: ["You"],
    projectName: "Mobile App Development",
  },
];

const CalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [events, setEvents] = useState<CalendarEvent[]>(mockEvents);
  const [, setInvitations] = useState<EventInvitation[]>([]);

  // Modal states
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<
    CalendarEvent | undefined
  >();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedEventForDetails, setSelectedEventForDetails] = useState<
    CalendarEvent | undefined
  >();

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

  // Handle date click
  const handleDateClick = useCallback((date: Date) => {
    setSelectedDate(date);
    setSelectedEvent(undefined);
    setIsEventModalOpen(true);
  }, []);

  // Handle add event
  const handleAddEvent = useCallback((date: Date) => {
    setSelectedDate(date);
    setSelectedEvent(undefined);
    setIsEventModalOpen(true);
  }, []);

  // Handle event click
  const handleEventClick = useCallback((event: CalendarEvent) => {
    setSelectedEventForDetails(event);
  }, []);

  // Handle edit event
  const handleEditEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setSelectedEventForDetails(undefined);
    setIsEventModalOpen(true);
  }, []);

  return (
    <div className="flex h-screen bg-[rgb(245,240,233)] overflow-hidden">
      {/* Main Calendar Area */}
      <div className="flex-1 p-4 overflow-hidden">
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
            events={events}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
            onAddEvent={handleAddEvent}
          />
        </motion.div>
      </div>

      {/* Event Details Sidebar */}
      <AnimatePresence>
        {selectedEventForDetails && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="w-80 p-3 overflow-hidden"
          >
            <EventDetails
              event={selectedEventForDetails}
              onClose={() => setSelectedEventForDetails(undefined)}
              onEdit={handleEditEvent}
              onDelete={handleDeleteEvent}
              onRespond={handleInvitationResponse}
            />
          </motion.div>
        )}
      </AnimatePresence>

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