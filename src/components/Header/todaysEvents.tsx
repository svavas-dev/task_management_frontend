// @/components/Header/todaysEvents.tsx
import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar as CalendarIcon,
  ChevronRight
} from 'lucide-react';
import { 
  format
} from 'date-fns';
import { TodaysEventsProps, CalendarEvent, NotificationType } from '@/components/Header/types';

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
const getEventTypeColors = (colors: TodaysEventsProps['colors']): Record<NotificationType, string> => ({
  task: colors.primary,
  feedback: colors.info,
  progress: colors.success,
  meeting: colors.warning,
  document: colors.secondary,
});

const TodaysEvents: React.FC<TodaysEventsProps> = ({
  showEvents,
  setShowEvents,
  colors,
  calendarDate,
}) => {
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

export default TodaysEvents;