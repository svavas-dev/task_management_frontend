// @/components/Header/types.ts
import { RefObject } from 'react';

export type NotificationType = 'task' | 'feedback' | 'progress' | 'meeting' | 'document';

export interface Notification {
  id: number;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: NotificationType;
}

export interface CalendarEvent {
  time: string;
  title: string;
  type: NotificationType;
}

export interface HeaderColors {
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

export interface NotificationsProps {
  showNotifications: boolean;
  setShowNotifications: (show: boolean) => void;
  setShowEvents: (show: boolean) => void;
  colors: HeaderColors;
  buttonRef?: RefObject<HTMLButtonElement | null>;
}

export interface TodaysEventsProps {
  showEvents: boolean;
  setShowEvents: (show: boolean) => void;
  colors: HeaderColors;
  calendarDate: Date;
  setCalendarDate: (date: Date) => void;
}