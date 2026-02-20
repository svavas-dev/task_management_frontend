// @/components/Header/notifications.tsx

import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NotificationsProps, Notification, NotificationType } from '@/components/Header/types';
import { routes } from '@/config/routes';

// Mock notifications
const notifications: Notification[] = [
  { id: 1, title: 'Task assigned', description: 'You have been assigned to "Design System" project', time: '10 min ago', read: false, type: 'task' },
  { id: 2, title: 'Mentor feedback', description: 'Dr. Sarah provided feedback on your latest task submission', time: '1 hour ago', read: false, type: 'feedback' },
  { id: 3, title: 'Project update', description: 'Savanna Redesign project is 75% complete', time: '2 hours ago', read: true, type: 'progress' },
  { id: 4, title: 'Meeting reminder', description: 'Weekly team sync in 30 minutes', time: '3 hours ago', read: true, type: 'meeting' },
  { id: 5, title: 'Document approved', description: 'Project requirements document has been approved', time: '5 hours ago', read: true, type: 'document' },
];

// Event type colors
const getEventTypeColors = (colors: NotificationsProps['colors']): Record<NotificationType, string> => ({
  task: colors.primary,
  feedback: colors.info,
  progress: colors.success,
  meeting: colors.warning,
  document: colors.secondary,
});

const Notifications: React.FC<NotificationsProps> = ({
  showNotifications,
  setShowNotifications,
  setShowEvents,
  colors,
}) => {
  const navigate = useNavigate();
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

  // Handle view all notifications click
  const handleViewAllClick = () => {
    setShowNotifications(false);
    navigate(routes.notifications);
  };

  // Handle individual notification click
  const handleNotificationClick = (notification: Notification) => {
    setShowNotifications(false);
    // You can add specific navigation logic based on notification type
    // For example, if it's a task notification, navigate to that task
    if (notification.type === 'task') {
      // navigate to task details
    }
    // For now, just navigate to notifications page
    navigate(routes.notifications);
  };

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
                  onClick={() => handleNotificationClick(notification)}
                  className={`px-4 py-3.5 transition-all duration-200 border-l-3 hover:bg-opacity-30 cursor-pointer ${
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
                onClick={handleViewAllClick}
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

export default Notifications;