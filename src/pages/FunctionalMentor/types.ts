// src/pages/FunctionalMentor/types.ts

import { LucideIcon } from 'lucide-react';

export type RoleType = 'Mentor' | 'Advisor' | 'Freelancer';

export interface MentorProfile {
  name: string;
  industry: string;
  yearsOfExperience: number;
  domainExpertise: string[];
  assignedProjects: number;
  availability: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  achievements: string[];
  // Optional onboarding fields
  startupExperience?: string;
  organization?: string;
  nicTags?: string[];
}

export interface PortfolioMetrics {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  atRiskProjects: number;
  avgTeamProgress: number;
  upcomingDeadlines: number;
  avgCompletionTime: string;
  successRate: number;
}

export interface ProjectHealth {
  id: string;
  name: string;
  team: string;
  progress: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  overdueTasks: number;
  lastActivity: string;
  csfAchievement: number;
}

export interface AttentionItem {
  id: string;
  type: 'inactive' | 'overdue' | 'csf' | 'risk' | 'budget';
  title: string;
  issue: string;
  severity: 'high' | 'medium' | 'low';
  icon: LucideIcon;
  action: string;
}

export interface RecentActivity {
  id: string;
  user: string;
  action: string;
  project: string;
  timestamp: string;
  icon: LucideIcon;
}

export interface UpcomingEvent {
  id: string;
  type: 'review' | 'deadline' | 'approval' | 'meeting';
  title: string;
  project: string;
  date: string;
  attendees?: number;
  action: string;
  priority: 'high' | 'medium' | 'low';
}

export interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  type: 'text' | 'file' | 'system';
}

export interface ChatChannel {
  id: string;
  name: string;
  type: 'global' | 'team' | 'dm' | 'group';
  unreadCount?: number;
}

export interface GovernanceAction {
  id: string;
  title: string;
  project: string;
  status: 'Mentor Review' | 'Approved' | 'Rejected' | 'Pending';
  timestamp: string;
  requiresCompliance: boolean;
}
