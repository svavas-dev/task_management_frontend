// @/components/Calendar/eventTypes.ts
import { 
  Users, 
  Bell, 
  CheckCircle, 
  Clock,
  UserPlus,
  Star,
  AlertCircle
} from 'lucide-react';
import { EventType } from '@/components/Calendar/types';

// Event type configurations with colors, icons, and labels
export const EVENT_TYPES: Record<EventType, {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  lightColor: string;
  gradient: string;
  description: string;
}> = {
  meeting: {
    label: 'Meeting',
    icon: Users,
    color: 'rgb(139, 105, 73)',
    lightColor: 'rgba(139, 105, 73, 0.1)',
    gradient: 'linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))',
    description: 'Team meetings, client calls, sync-ups'
  },
  task: {
    label: 'Task',
    icon: CheckCircle,
    color: 'rgb(135, 157, 115)',
    lightColor: 'rgba(135, 157, 115, 0.1)',
    gradient: 'linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))',
    description: 'Project tasks and assignments'
  },
  deadline: {
    label: 'Deadline',
    icon: Clock,
    color: 'rgb(200, 130, 120)',
    lightColor: 'rgba(200, 130, 120, 0.1)',
    gradient: 'linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))',
    description: 'Project milestones and due dates'
  },
  invitation: {
    label: 'Invitation',
    icon: UserPlus,
    color: 'rgb(204, 160, 85)',
    lightColor: 'rgba(204, 160, 85, 0.1)',
    gradient: 'linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))',
    description: 'Event invitations from others'
  },
  personal: {
    label: 'Personal',
    icon: Star,
    color: 'rgb(156, 141, 124)',
    lightColor: 'rgba(156, 141, 124, 0.1)',
    gradient: 'linear-gradient(135deg, rgb(156, 141, 124), rgb(181, 153, 127))',
    description: 'Personal appointments and events'
  },
  reminder: {
    label: 'Reminder',
    icon: Bell,
    color: 'rgb(138, 158, 188)',
    lightColor: 'rgba(138, 158, 188, 0.1)',
    gradient: 'linear-gradient(135deg, rgb(138, 158, 188), rgb(156, 141, 124))',
    description: 'Reminders and notifications'
  },
  feedback: {
    label: 'Feedback',
    icon: AlertCircle,
    color: 'rgb(168, 135, 105)',
    lightColor: 'rgba(168, 135, 105, 0.1)',
    gradient: 'linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))',
    description: 'Review sessions and feedback meetings'
  }
};

// Priority colors
export const PRIORITY_COLORS = {
  low: {
    color: 'rgb(135, 157, 115)',
    light: 'rgba(135, 157, 115, 0.1)',
    label: 'Low'
  },
  medium: {
    color: 'rgb(204, 160, 85)',
    light: 'rgba(204, 160, 85, 0.1)',
    label: 'Medium'
  },
  high: {
    color: 'rgb(200, 130, 120)',
    light: 'rgba(200, 130, 120, 0.1)',
    label: 'High'
  }
};

// Status colors
export const STATUS_COLORS = {
  pending: {
    color: 'rgb(204, 160, 85)',
    light: 'rgba(204, 160, 85, 0.1)',
    label: 'Pending'
  },
  confirmed: {
    color: 'rgb(135, 157, 115)',
    light: 'rgba(135, 157, 115, 0.1)',
    label: 'Confirmed'
  },
  cancelled: {
    color: 'rgb(200, 130, 120)',
    light: 'rgba(200, 130, 120, 0.1)',
    label: 'Cancelled'
  },
  completed: {
    color: 'rgb(139, 105, 73)',
    light: 'rgba(139, 105, 73, 0.1)',
    label: 'Completed'
  }
};