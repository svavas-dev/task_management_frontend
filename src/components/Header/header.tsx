// @/components/Header/index.tsx
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { Bell, Calendar as CalendarIcon, ChevronRight } from "lucide-react";

// Types
type NotificationType = 'task' | 'feedback' | 'progress' | 'meeting' | 'document';

interface Notification {
  id: number;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: NotificationType;
}

interface CalendarEvent {
  time: string;
  title: string;
  type: NotificationType;
}

interface HeaderColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  tertiary: string;
  background: string;
  surface: string;
  cardBg: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textLight: string;
  accentWarm: string;
  accentCool: string;
  success: string;
  successLight: string;
  successDark: string;
  warning: string;
  danger: string;
  info: string;
  border: string;
  divider: string;
  shadow: string;
  shadowStrong: string;
  highlight: string;
  greenHighlight: string;
  gradientPrimary: string;
  gradientSecondary: string;
  gradientSuccess: string;
  gradientLight: string;
}

// Color palette
const colors: HeaderColors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  successLight: "rgb(155, 177, 135)",
  successDark: "rgb(115, 137, 95)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.06)",
  shadowStrong: "rgba(0, 0, 0, 0.1)",
  highlight: "rgba(245, 240, 233, 0.6)",
  greenHighlight: "rgba(135, 157, 115, 0.08)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSuccess:
    "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
};

// Mock notifications
const notifications: Notification[] = [
  { id: 1, title: 'Task assigned', description: 'You have been assigned to "Design System" project', time: '10 min ago', read: false, type: 'task' },
  { id: 2, title: 'Mentor feedback', description: 'Dr. Sarah provided feedback on your latest task submission', time: '1 hour ago', read: false, type: 'feedback' },
  { id: 3, title: 'Project update', description: 'Savanna Redesign project is 75% complete', time: '2 hours ago', read: true, type: 'progress' },
  { id: 4, title: 'Meeting reminder', description: 'Weekly team sync in 30 minutes', time: '3 hours ago', read: true, type: 'meeting' },
  { id: 5, title: 'Document approved', description: 'Project requirements document has been approved', time: '5 hours ago', read: true, type: 'document' },
];

// Mock events - some today, some other days
const allEvents: CalendarEvent[] = [
  { time: '10:00 AM', title: 'Team Standup', type: 'meeting' },
  { time: '2:00 PM', title: 'Client Presentation', type: 'meeting' },
  { time: '4:30 PM', title: 'Code Review', type: 'feedback' },
  { time: '11:00 AM', title: 'Design Review', type: 'task' },
  { time: '3:00 PM', title: 'Sprint Planning', type: 'meeting' },
  { time: '9:30 AM', title: 'User Testing', type: 'feedback' },
  { time: '1:00 PM', title: 'Lunch & Learn', type: 'meeting' },
  { time: '5:00 PM', title: 'Project Deadline', type: 'task' },
];

// Event type colors
const getEventTypeColors = (colors: HeaderColors): Record<NotificationType, string> => ({
  task: colors.primary,
  feedback: colors.info,
  progress: colors.success,
  meeting: colors.warning,
  document: colors.secondary,
});

// Notifications Component
const NotificationsDropdown: React.FC<{
  showNotifications: boolean;
  setShowNotifications: (show: boolean) => void;
  setShowEvents: (show: boolean) => void;
  colors: HeaderColors;
}> = ({ showNotifications, setShowNotifications, setShowEvents, colors }) => {
  const unreadCount = notifications.filter(n => !n.read).length;
  const eventTypeColors = getEventTypeColors(colors);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications, setShowNotifications]);

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setShowNotifications(!showNotifications);
          setShowEvents(false);
        }}
        className="group flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 relative"
        style={{ 
          backgroundColor: showNotifications ? `${colors.primary}10` : 'transparent'
        }}
      >
        <div 
          className="p-2 rounded-lg transition-colors"
          style={{ 
            color: showNotifications ? colors.primaryDark : colors.primary,
            backgroundColor: showNotifications ? colors.highlight : 'transparent'
          }}
        >
          <Bell className="w-4.5 h-4.5" />
        </div>
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-2 right-2 w-2 h-2 rounded-full"
            style={{ 
              backgroundColor: colors.danger,
              boxShadow: `0 0 0 2px ${colors.background}`
            }}
          />
        )}
      </motion.button>
      
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-96 rounded-xl z-50 overflow-hidden"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 20px 40px ${colors.shadowStrong}`
            }}
          >
            {/* Notifications Header */}
            <div className="px-4 py-3.5 border-b" style={{ borderColor: colors.divider }}>
              <div className="flex items-center justify-between">
                <h3 
                  className="text-lg font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <div 
                    className="px-2.5 py-1 text-xs font-semibold rounded-full"
                    style={{ 
                      background: colors.gradientSuccess,
                      color: 'white'
                    }}
                  >
                    {unreadCount} new
                  </div>
                )}
              </div>
            </div>
            
            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`px-4 py-3.5 transition-all duration-200 border-l-3 hover:bg-opacity-30 ${
                    notification.read ? 'opacity-90' : ''
                  }`}
                  style={{ 
                    borderLeftColor: notification.read ? 'transparent' : eventTypeColors[notification.type],
                    backgroundColor: notification.read ? 'transparent' : colors.greenHighlight
                  }}
                >
                  <div className="flex items-start">
                    <div 
                      className="w-2 h-2 rounded-full mt-2 mr-3 flex-shrink-0"
                      style={{ 
                        backgroundColor: eventTypeColors[notification.type]
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <h4 
                          className="text-sm font-semibold truncate"
                          style={{ color: colors.textPrimary }}
                        >
                          {notification.title}
                        </h4>
                        {!notification.read && (
                          <div 
                            className="w-2 h-2 rounded-full flex-shrink-0 mt-1 ml-2"
                            style={{ backgroundColor: colors.success }}
                          />
                        )}
                      </div>
                      <p 
                        className="text-sm mb-2 line-clamp-2"
                        style={{ color: colors.textSecondary }}
                      >
                        {notification.description}
                      </p>
                      <p 
                        className="text-xs font-medium"
                        style={{ color: colors.textTertiary }}
                      >
                        {notification.time}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Notifications Footer */}
            <div className="px-4 py-3 border-t" style={{ borderColor: colors.divider }}>
              <button 
                className="text-sm font-medium transition-colors hover:opacity-80"
                style={{ color: colors.success }}
                onClick={() => setShowNotifications(false)}
              >
                View all notifications
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Today's Events Component
const TodaysEventsDropdown: React.FC<{
  showEvents: boolean;
  setShowEvents: (show: boolean) => void;
  colors: HeaderColors;
  calendarDate: Date;
}> = ({ showEvents, setShowEvents, colors, calendarDate }) => {
  const eventTypeColors = getEventTypeColors(colors);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Filter only today's events
  const todaysEvents = allEvents.filter((_, index) => {
    // For demo purposes, show first 4 events as today's events
    // In real app, you'd compare dates: isToday(event.date)
    return index < 4;
  });

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowEvents(false);
      }
    };

    if (showEvents) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEvents, setShowEvents]);

  return (
    <AnimatePresence>
      {showEvents && (
        <motion.div
          ref={dropdownRef}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute right-0 mt-2 w-96 rounded-2xl overflow-hidden z-50"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 20px 40px -12px ${colors.shadowStrong}`
          }}
        >
          {/* Header */}
          <div 
            className="px-6 py-5 border-b flex items-center justify-between"
            style={{ borderColor: colors.divider, background: `linear-gradient(to bottom, ${colors.surface}, ${colors.cardBg})` }}
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ 
                  background: colors.gradientSuccess,
                  boxShadow: `0 4px 12px ${colors.success}30`
                }}
              >
                <CalendarIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 
                  className="text-lg font-semibold tracking-tight"
                  style={{ color: colors.textPrimary }}
                >
                  Today's Events
                </h3>
                <p 
                  className="text-xs"
                  style={{ color: colors.textSecondary }}
                >
                  {format(calendarDate, 'EEEE, MMMM d, yyyy')}
                </p>
              </div>
            </div>
            
            <div 
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{ 
                backgroundColor: `${colors.success}15`,
                color: colors.success,
                border: `1px solid ${colors.success}30`
              }}
            >
              {todaysEvents.length} events
            </div>
          </div>

          {/* Events List */}
          <div className="px-4 py-3 max-h-96 overflow-y-auto">
            {todaysEvents.length > 0 ? (
              <div className="space-y-2">
                {todaysEvents.map((event, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-4 p-4 rounded-xl transition-all hover:shadow-md group"
                    style={{ 
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    {/* Time Column */}
                    <div className="flex flex-col items-center min-w-[60px]">
                      <span 
                        className="text-sm font-bold"
                        style={{ color: colors.textPrimary }}
                      >
                        {event.time.split(' ')[0]}
                      </span>
                      <span 
                        className="text-[10px] uppercase tracking-wider"
                        style={{ color: colors.textTertiary }}
                      >
                        {event.time.split(' ')[1]}
                      </span>
                    </div>

                    {/* Divider */}
                    <div 
                      className="w-px h-10"
                      style={{ backgroundColor: colors.divider }}
                    />

                    {/* Event Details */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: eventTypeColors[event.type] }}
                        />
                        <span 
                          className="text-xs font-medium px-2 py-0.5 rounded-full"
                          style={{ 
                            backgroundColor: `${eventTypeColors[event.type]}10`,
                            color: eventTypeColors[event.type]
                          }}
                        >
                          {event.type}
                        </span>
                      </div>
                      <h4 
                        className="text-sm font-semibold"
                        style={{ color: colors.textPrimary }}
                      >
                        {event.title}
                      </h4>
                    </div>

                    {/* Arrow */}
                    <ChevronRight 
                      className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: colors.textTertiary }} 
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div 
                className="flex flex-col items-center justify-center py-12 px-4 text-center"
                style={{ color: colors.textTertiary }}
              >
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${colors.primary}08` }}
                >
                  <CalendarIcon className="w-8 h-8" style={{ color: colors.primary }} />
                </div>
                <h4 
                  className="text-base font-semibold mb-1"
                  style={{ color: colors.textPrimary }}
                >
                  No events today
                </h4>
                <p className="text-sm max-w-[200px]">
                  Your schedule is clear. Enjoy your day!
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          {todaysEvents.length > 0 && (
            <div 
              className="px-6 py-4 border-t flex items-center justify-between"
              style={{ borderColor: colors.divider, backgroundColor: colors.cardBg }}
            >
              <span 
                className="text-xs"
                style={{ color: colors.textTertiary }}
              >
                {todaysEvents.length} events • {todaysEvents.reduce((total, event) => {
                  const time = parseInt(event.time.split(':')[0]);
                  return total + (event.time.includes('PM') && time !== 12 ? time + 12 : time);
                }, 0)} hrs total
              </span>
              <button 
                className="text-xs font-medium flex items-center gap-1 transition-colors hover:opacity-70"
                style={{ color: colors.primary }}
                onClick={() => setShowEvents(false)}
              >
                View all
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Main Header Component
const Header: React.FC = () => {
  const [showEvents, setShowEvents] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [calendarDate] = useState(new Date());

  const handleWelcomeClick = () => {
    setShowEvents(!showEvents);
    setShowNotifications(false);
  };

  return (
    <header className="sticky top-0 z-40 h-16">
      <div
        className="h-full px-5"
        style={{
          background: colors.background,
          borderBottom: `1px solid ${colors.border}`,
          boxShadow: `0 2px 12px ${colors.shadow}`,
        }}
      >
        <div className="flex items-center justify-between h-full">
          {/* Left section - Title only (no sidebar toggle) */}
          <div className="flex items-center h-full">
            <div className="flex flex-col">
              <h1
                className="text-lg font-semibold tracking-tight leading-none"
                style={{
                  color: colors.textPrimary,
                  letterSpacing: "-0.015em",
                }}
              >
                Dashboard
              </h1>
              <span
                className="text-xs mt-0.5"
                style={{ color: colors.textTertiary }}
              >
                Project Management
              </span>
            </div>
          </div>

          {/* Right section - Actions */}
          <div className="flex items-center space-x-2">
            {/* Notifications */}
            <NotificationsDropdown
              showNotifications={showNotifications}
              setShowNotifications={setShowNotifications}
              setShowEvents={setShowEvents}
              colors={colors}
            />

            {/* Divider */}
            <div
              className="h-6 w-px mx-1"
              style={{ backgroundColor: colors.divider }}
            />

            {/* Welcome & Today's Events Trigger */}
            <div className="relative">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleWelcomeClick}
                className="flex items-center pl-2 pr-3 py-1.5 rounded-xl cursor-pointer transition-all"
                style={{
                  backgroundColor: showEvents
                    ? colors.greenHighlight
                    : "transparent",
                  border: showEvents
                    ? `1px solid ${colors.success}30`
                    : "none",
                }}
              >
                <div className="flex flex-col items-center mr-3">
                  <span
                    className="text-sm font-medium"
                    style={{ color: colors.textPrimary }}
                  >
                    Welcome back
                  </span>
                  <span
                    className="text-xs flex items-center"
                    style={{
                      color: showEvents
                        ? colors.success
                        : colors.textSecondary,
                    }}
                  >
                    {format(new Date(), "EEEE, MMMM do")}
                  </span>
                </div>
              </motion.div>

              {/* Today's Events Dropdown */}
              <TodaysEventsDropdown
                showEvents={showEvents}
                setShowEvents={setShowEvents}
                colors={colors}
                calendarDate={calendarDate}
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;