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
  ExternalLink,
  Layers
} from 'lucide-react';
import { format } from 'date-fns';
import { EventDetailsProps } from '@/components/Calendar/types';
import { EVENT_TYPES, PRIORITY_COLORS, STATUS_COLORS } from '@/components/Calendar/eventTypes';

const colors = {
  primary: "#993300", // brand reddish-brown
  surface: "#FFFFFF", // pure white card
  border: "#E5E7EB", // light gray border
  divider: "#F3F4F6", // light gray divider
  shadowStrong: "rgba(0, 0, 0, 0.15)",
  textPrimary: "#111827", // gray-900
  textSecondary: "#4B5563", // gray-700
  textTertiary: "#9CA3AF", // gray-400
  gradientSuccess: "linear-gradient(135deg, #10B981, #34D399)", // green gradient
  success: "#10B981", // green
  warning: "#F59E0B", // amber
  danger: "#EF4444", // red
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
      className="w-96 rounded-2xl overflow-hidden shadow-2xl border bg-white border-gray-200"
    >
      {/* Header */}
      <div className="relative p-6 pb-4 border-b border-gray-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg transition-colors hover:bg-gray-100 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center shadow-sm"
            style={{
              background: EVENT_TYPES[event.type]?.gradient || colors.gradientSuccess,
            }}
          >
            <EventIcon className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-1 text-gray-900">
              {event.title}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-semibold border"
                style={{
                  backgroundColor: `${eventColor}10`,
                  color: eventColor,
                  borderColor: `${eventColor}20`
                }}
              >
                {EVENT_TYPES[event.type]?.label}
              </span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-semibold border"
                style={{
                  backgroundColor: `${priorityColor}10`,
                  color: priorityColor,
                  borderColor: `${priorityColor}20`
                }}
              >
                {PRIORITY_COLORS[event.priority]?.label}
              </span>
              {event.scope && (
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize"
                  style={{
                    backgroundColor:
                      event.scope === 'team'
                        ? 'rgba(153, 51, 0, 0.1)'
                        : event.scope === 'mentor'
                        ? 'rgba(245, 158, 11, 0.1)'
                        : 'rgba(139, 92, 246, 0.1)',
                    color:
                      event.scope === 'team'
                        ? '#993300'
                        : event.scope === 'mentor'
                        ? '#F59E0B'
                        : '#8B5CF6',
                    borderColor:
                      event.scope === 'team'
                        ? 'rgba(153, 51, 0, 0.2)'
                        : event.scope === 'mentor'
                        ? 'rgba(245, 158, 11, 0.2)'
                        : 'rgba(139, 92, 246, 0.2)'
                  }}
                >
                  {event.scope}
                </span>
              )}
            </div>
          </div>
        </div>

        {isInvitation && event.invitedBy && (
          <div className="mt-4 p-3 rounded-lg bg-amber-50/50 border border-amber-100">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-medium text-gray-900">
                Invited by {event.invitedBy}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onRespond?.(event.id, 'accepted')}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:shadow-sm"
                style={{
                  background: colors.gradientSuccess,
                }}
              >
                Accept
              </button>
              <button
                onClick={() => onRespond?.(event.id, 'declined')}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-all"
              >
                Decline
              </button>
              <button
                onClick={() => onRespond?.(event.id, 'tentative')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-400 hover:text-gray-600 transition-all"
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
          <Clock className="w-5 h-5 mt-0.5 text-gray-400" />
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {format(event.startDate, 'dd-MM-yyyy')}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {format(event.startDate, 'h:mm a')} - {format(event.deadline, 'h:mm a')}
            </p>
          </div>
        </div>

        {/* Location/Meeting Link */}
        {event.location && (
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 mt-0.5 text-gray-400" />
            <p className="text-sm text-gray-600">{event.location}</p>
          </div>
        )}

        {event.meetingLink && (
          <div className="flex items-start gap-3">
            <Video className="w-5 h-5 mt-0.5 text-gray-400" />
            <a
              href={event.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-[#993300] flex items-center gap-1 hover:underline"
            >
              Join meeting
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Description */}
        {event.description && (
          <div className="pt-2">
            <p className="text-sm text-gray-600 leading-relaxed">{event.description}</p>
          </div>
        )}

        {/* Project/Task Info */}
        {event.projectName && (
          <div className="flex items-start gap-3 pt-2 border-t border-gray-100">
            <Calendar className="w-5 h-5 mt-0.5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Project</p>
              <p className="text-sm font-semibold text-gray-800">{event.projectName}</p>
            </div>
          </div>
        )}

        {/* Participants */}
        {event.participants && event.participants.length > 0 && (
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 mt-0.5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Participants</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {event.participants.map((p, i) => (
                  <span
                    key={i}
                    className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600 font-medium"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Audience Scope Section */}
        {event.scope && (
          <div className="flex items-start gap-3 pt-2 border-t border-gray-100">
            <Layers className="w-5 h-5 mt-0.5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Audience Scope</p>
              <p className="text-sm font-semibold capitalize text-gray-800">
                {event.scope === 'team' ? 'Team (Shared)' : event.scope === 'mentor' ? 'Mentor review/sync' : 'Personal (Private)'}
              </p>
            </div>
          </div>
        )}

        {/* Status */}
        <div className="flex items-start gap-3 pt-2 border-t border-gray-100">
          <AlertCircle className="w-5 h-5 mt-0.5 text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Status</p>
            <span
              className="text-xs px-2.5 py-0.5 rounded-full mt-1 inline-block font-semibold"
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
      <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
        <button
          onClick={() => onDelete(event.id)}
          className="p-2 rounded-lg transition-colors hover:bg-red-50 text-red-500 hover:text-red-700"
        >
          <Trash2 className="w-5 h-5" />
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(event)}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all shadow-xs"
          >
            <Edit2 className="w-4 h-4 inline mr-2 text-gray-500" />
            Edit
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:shadow-md bg-[#993300] hover:bg-[#802B00] shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default EventDetails;