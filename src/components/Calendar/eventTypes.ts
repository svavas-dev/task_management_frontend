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

// Event type configurations with colorful palettes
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
    color: '#993300', // brand reddish-brown
    lightColor: 'rgba(153, 51, 0, 0.1)',
    gradient: 'linear-gradient(135deg, #993300, #CC4400)',
    description: 'Team meetings, client calls, sync-ups'
  },
  task: {
    label: 'Task',
    icon: CheckCircle,
    color: '#10B981', // emerald green
    lightColor: 'rgba(16, 185, 129, 0.1)',
    gradient: 'linear-gradient(135deg, #10B981, #34D399)',
    description: 'Project tasks and assignments'
  },
  deadline: {
    label: 'Deadline',
    icon: Clock,
    color: '#EF4444', // vibrant red
    lightColor: 'rgba(239, 68, 68, 0.1)',
    gradient: 'linear-gradient(135deg, #EF4444, #F87171)',
    description: 'Project milestones and due dates'
  },
  invitation: {
    label: 'Invitation',
    icon: UserPlus,
    color: '#EC4899', // pink
    lightColor: 'rgba(236, 72, 153, 0.1)',
    gradient: 'linear-gradient(135deg, #EC4899, #F472B6)',
    description: 'Event invitations from others'
  },
  personal: {
    label: 'Personal',
    icon: Star,
    color: '#8B5CF6', // purple
    lightColor: 'rgba(139, 92, 246, 0.1)',
    gradient: 'linear-gradient(135deg, #8B5CF6, #A78BFA)',
    description: 'Personal appointments and events'
  },
  reminder: {
    label: 'Reminder',
    icon: Bell,
    color: '#F59E0B', // amber
    lightColor: 'rgba(245, 158, 11, 0.1)',
    gradient: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
    description: 'Reminders and notifications'
  },
  feedback: {
    label: 'Feedback',
    icon: AlertCircle,
    color: '#06B6D4', // cyan
    lightColor: 'rgba(6, 182, 212, 0.1)',
    gradient: 'linear-gradient(135deg, #06B6D4, #22D3EE)',
    description: 'Review sessions and feedback meetings'
  }
};

// Priority colors
export const PRIORITY_COLORS = {
  low: {
    color: '#10B981',
    light: 'rgba(16, 185, 129, 0.1)',
    label: 'Low'
  },
  medium: {
    color: '#F59E0B',
    light: 'rgba(245, 158, 11, 0.1)',
    label: 'Medium'
  },
  high: {
    color: '#EF4444',
    light: 'rgba(239, 68, 68, 0.1)',
    label: 'High'
  }
};

// Status colors
export const STATUS_COLORS = {
  pending: {
    color: '#F59E0B',
    light: 'rgba(245, 158, 11, 0.1)',
    label: 'Pending'
  },
  confirmed: {
    color: '#8B5CF6',
    light: 'rgba(139, 92, 246, 0.1)',
    label: 'Confirmed'
  },
  cancelled: {
    color: '#EF4444',
    light: 'rgba(239, 68, 68, 0.1)',
    label: 'Cancelled'
  },
  completed: {
    color: '#10B981',
    light: 'rgba(16, 185, 129, 0.1)',
    label: 'Completed'
  }
};