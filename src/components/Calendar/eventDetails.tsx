// @/pages/User/Calendar/components/eventDetails.tsx
import React from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Video,
  Users,
  Edit2,
  Trash2,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { EventDetailsProps } from '@/components/Calendar/types';
import { EVENT_TYPES, PRIORITY_COLORS, STATUS_COLORS } from '@/components/Calendar/eventTypes';

const colors = {
  primary: "rgb(139, 105, 73)",
  surface: "rgb(255, 253, 250)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadowStrong: "rgba(0, 0, 0, 0.1)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  gradientSuccess: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
};

const EventDetails: React.FC<EventDetailsProps> = ({
  event,
  onClose,
  onEdit,
  onDelete,
  onRespond
}) => {
  const EventIcon = EVENT_TYPES[event.type]?.icon || Calendar;
  const eventColor = EVENT_TYPES[event.type]?.color || colors.primary;
  const priorityColor = PRIORITY_COLORS[event.priority]?.color || colors.textSecondary;
  const statusColor = STATUS_COLORS[event.status]?.color || colors.textSecondary;

  const isInvitation = event.type === 'invitation' && event.invitedBy;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="w-96 rounded-2xl overflow-hidden"
      style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 20px 40px ${colors.shadowStrong}`
      }}
    >
      {/* Header */}
      <div className="relative p-6 pb-4" style={{ borderBottom: `1px solid ${colors.divider}` }}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg transition-colors hover:bg-opacity-30"
          style={{ color: colors.textTertiary }}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4">
          <div 
            className="w-14 h-14 rounded-xl flex items-center justify-center shadow-md"
            style={{ 
              background: EVENT_TYPES[event.type]?.gradient || colors.gradientSuccess,
              boxShadow: `0 8px 16px ${eventColor}30`
            }}
          >
            <EventIcon className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-1" style={{ color: colors.textPrimary }}>
              {event.title}
            </h3>
            <div className="flex items-center gap-2">
              <span 
                className="text-xs px-2 py-1 rounded-full"
                style={{ 
                  backgroundColor: `${eventColor}10`,
                  color: eventColor
                }}
              >
                {EVENT_TYPES[event.type]?.label}
              </span>
              <span 
                className="text-xs px-2 py-1 rounded-full"
                style={{ 
                  backgroundColor: `${priorityColor}10`,
                  color: priorityColor
                }}
              >
                {PRIORITY_COLORS[event.priority]?.label} Priority
              </span>
            </div>
          </div>
        </div>

        {isInvitation && event.invitedBy && (
          <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: `${colors.warning}08` }}>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4" style={{ color: colors.warning }} />
              <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                Invited by {event.invitedBy}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onRespond?.(event.id, 'accepted')}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-sm"
                style={{ 
                  background: colors.gradientSuccess,
                  color: 'white'
                }}
              >
                Accept
              </button>
              <button
                onClick={() => onRespond?.(event.id, 'declined')}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-sm"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary
                }}
              >
                Decline
              </button>
              <button
                onClick={() => onRespond?.(event.id, 'tentative')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{ color: colors.textTertiary }}
              >
                Maybe
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-6 space-y-4">
        {/* Date & Time */}
        <div className="flex items-start gap-3">
          <Clock className="w-5 h-5 mt-0.5" style={{ color: colors.textTertiary }} />
          <div>
            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
              {format(event.startDate, 'EEEE, MMMM d, yyyy')}
            </p>
            <p className="text-sm" style={{ color: colors.textSecondary }}>
              {format(event.startDate, 'h:mm a')} - {format(event.deadline, 'h:mm a')}
            </p>
          </div>
        </div>

        {/* Location/Meeting Link */}
        {event.location && (
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 mt-0.5" style={{ color: colors.textTertiary }} />
            <p className="text-sm" style={{ color: colors.textSecondary }}>{event.location}</p>
          </div>
        )}

        {event.meetingLink && (
          <div className="flex items-start gap-3">
            <Video className="w-5 h-5 mt-0.5" style={{ color: colors.textTertiary }} />
            <a 
              href={event.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm flex items-center gap-1 hover:underline"
              style={{ color: colors.primary }}
            >
              Join meeting
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Description */}
        {event.description && (
          <div className="pt-2">
            <p className="text-sm" style={{ color: colors.textSecondary }}>{event.description}</p>
          </div>
        )}

        {/* Project/Task Info */}
        {event.projectName && (
          <div className="flex items-start gap-3 pt-2" style={{ borderTop: `1px solid ${colors.divider}` }}>
            <Calendar className="w-5 h-5 mt-0.5" style={{ color: colors.textTertiary }} />
            <div>
              <p className="text-xs" style={{ color: colors.textTertiary }}>Project</p>
              <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>{event.projectName}</p>
            </div>
          </div>
        )}

        {/* Participants */}
        {event.participants && event.participants.length > 0 && (
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 mt-0.5" style={{ color: colors.textTertiary }} />
            <div>
              <p className="text-xs" style={{ color: colors.textTertiary }}>Participants</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {event.participants.map((p, i) => (
                  <span 
                    key={i}
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${colors.primary}08`, color: colors.textSecondary }}
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Status */}
        <div className="flex items-start gap-3 pt-2" style={{ borderTop: `1px solid ${colors.divider}` }}>
          <AlertCircle className="w-5 h-5 mt-0.5" style={{ color: colors.textTertiary }} />
          <div>
            <p className="text-xs" style={{ color: colors.textTertiary }}>Status</p>
            <span 
              className="text-xs px-2 py-1 rounded-full mt-1 inline-block"
              style={{ 
                backgroundColor: `${statusColor}10`,
                color: statusColor
              }}
            >
              {STATUS_COLORS[event.status]?.label}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: `1px solid ${colors.divider}` }}>
        <button
          onClick={() => onDelete(event.id)}
          className="p-2 rounded-lg transition-colors hover:bg-opacity-30"
          style={{ color: colors.danger }}
        >
          <Trash2 className="w-5 h-5" />
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(event)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-sm"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              color: colors.textSecondary
            }}
          >
            <Edit2 className="w-4 h-4 inline mr-2" />
            Edit
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all hover:shadow-md"
            style={{ 
              background: colors.gradientSuccess,
              boxShadow: `0 4px 12px ${colors.success}30`
            }}
          >
            Done
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default EventDetails;