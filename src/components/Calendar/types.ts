// @/components/Calendar/types

export type EventType = 'meeting' | 'task' | 'deadline' | 'invitation' | 'personal' | 'reminder' | 'feedback';
export type EventPriority = 'low' | 'medium' | 'high';
export type CalendarView = 'day' | 'week' | 'month' | 'year';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  deadline: Date;
  type: EventType;
  priority: EventPriority;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  
  // Event metadata
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  
  // Participants
  participants?: string[];
  participantIds?: string[];
  invitedBy?: string;
  
  // Location/Meeting
  location?: string;
  meetingLink?: string;
  
  // Task/Deadline specific
  taskId?: string;
  projectId?: string;
  projectName?: string;
  csfId?: string;
  
  // Recurrence
  recurring?: boolean;
  recurrencePattern?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  
  // Notifications
  notifications?: NotificationSetting[];
  
  // Attachments
  attachments?: Attachment[];
  
  // Custom fields
  color?: string;
  icon?: string;
  scope?: 'team' | 'mentor' | 'personal';
}

export interface NotificationSetting {
  id: string;
  type: 'email' | 'push' | 'sms';
  time: number; // minutes before event
  sent: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface EventInvitation {
  id: string;
  eventId: string;
  event: CalendarEvent;
  invitedBy: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  inviteeId: string;
  status: 'pending' | 'accepted' | 'declined' | 'tentative';
  role?: string;
  message?: string;
  sentAt: Date;
  respondedAt?: Date;
}

export interface PersonalEvent {
  id: string;
  title: string;
  description?: string;
  date: Date;
  time?: string;
  type: 'appointment' | 'birthday' | 'anniversary' | 'holiday' | 'other';
  reminder?: boolean;
  reminderTime?: number;
}

export interface CalendarFilters {
  types: EventType[];
  projects?: string[];
  participants?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  status?: ('pending' | 'confirmed' | 'cancelled' | 'completed')[];
}

export interface CalendarDay {
  date: Date;
  events: CalendarEvent[];
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
}

export interface CalendarProps {
  initialView?: CalendarView;
  initialDate?: Date;
}

export interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Partial<CalendarEvent>) => Promise<void>;
  event?: CalendarEvent;
  selectedDate?: Date;
}

export interface EventDetailsProps {
  event: CalendarEvent;
  onClose: () => void;
  onEdit: (event: CalendarEvent) => void;
  onDelete: (eventId: string) => Promise<void>;
  onRespond?: (invitationId: string, status: 'accepted' | 'declined' | 'tentative') => Promise<void>;
}

// Mock data types
export interface ApiEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  deadline: string;
  type: string;
  priority: string;
  status: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  participants?: string[];
  participantIds?: string[];
  invitedBy?: string;
  location?: string;
  meetingLink?: string;
  projectId?: string;
  projectName?: string;
  taskId?: string;
}

export interface ApiInvitation {
  id: string;
  eventId: string;
  event?: ApiEvent;
  invitedBy: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  inviteeId: string;
  status: string;
  role?: string;
  message?: string;
  sentAt: string;
  respondedAt?: string;
}