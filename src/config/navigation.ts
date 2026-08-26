import {
  LayoutDashboard,
  PlusCircle,
  CheckSquare,
  Folder,
  Users,
  MessageSquare,
  BarChart3,
  Settings,
  HelpCircle,
  User,
  Hash,
  Lock,
  Megaphone,
  Bell,
  Plus,
  LogIn,
  GraduationCap,
  Award,
  FileText,
  Target,
  ShieldCheck,
  Briefcase,
  type LucideIcon,
} from 'lucide-react';
import { routes } from '@/config/routes';

/* ──────────────────────────────────────────────
 *  Navigation Configuration
 *  Defines sidebar menu items and their metadata
 * ────────────────────────────────────────────── */

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  description?: string;
  roles?: Array<'project_leader' | 'project_co_leader' | 'project_member' | 'industry_mentor'>;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

/* ── Main Navigation Sections (Combined) ── */
export const NAVIGATION: NavSection[] = [
  {
    title: 'Main',
    items: [
      {
        label: 'Dashboard',
        path: routes.dashboard,
        icon: LayoutDashboard,
        description: 'View all forms and stats',
        roles: ['project_leader', 'project_co_leader', 'project_member', 'industry_mentor'],
      },
      {
        label: 'Job Feed',
        path: '/job-feed',
        icon: Briefcase,
        description: 'Explore college event and project vacancies',
      },
      {
        label: 'Tasks',
        path: routes.tasks,
        icon: CheckSquare,
        description: 'Manage your tasks',
        roles: ['project_leader', 'project_co_leader', 'project_member', 'industry_mentor'],
      },
      {
        label: 'Projects',
        path: routes.projects,
        icon: Folder,
        description: 'View and manage projects',
        roles: ['project_leader', 'project_co_leader', 'industry_mentor'],
      },
      {
        label: 'Team',
        path: routes.team,
        icon: Users,
        description: 'Collaborate with team members',
        roles: ['project_leader', 'project_co_leader'],
      },
      {
        label: 'Messages',
        path: routes.messages,
        icon: MessageSquare,
        description: 'Communicate with your team',
        roles: ['project_leader', 'project_co_leader', 'project_member', 'industry_mentor'],
      },
      {
        label: 'Analytics',
        path: routes.analytics,
        icon: BarChart3,
        description: 'Track project metrics',
        roles: ['project_leader', 'project_co_leader'],
      },
      {
        label: 'Create Form',
        path: routes.builderNew,
        icon: PlusCircle,
        description: 'Build a new form',
        roles: ['project_leader', 'project_co_leader'],
      },
    ],
  },
  {
    title: 'Program Management',
    items: [
      {
        label: 'Dean Dashboard',
        path: routes.deanDashboard,
        icon: GraduationCap,
        description: 'Dean Overview',
      },
      {
        label: 'Faculty Engagement',
        path: routes.faculty,
        icon: Users,
        description: 'Faculty metrics & mentoring',
      },
      {
        label: 'Outcome Assessment',
        path: routes.outcomes,
        icon: Target,
        description: 'PO & PSO Attainment',
      },
      {
        label: 'Students Pipeline',
        path: routes.students,
        icon: Users,
        description: 'Student Registrations & Pipeline',
      },
      {
        label: 'Achievements',
        path: routes.achievements,
        icon: Award,
        description: 'Student & Program Achievements',
      },
      {
        label: 'Coordinator',
        path: routes.coordinatorDashboard,
        icon: ShieldCheck,
        description: 'Coordinator Dashboard',
      },
      {
        label: 'Moderator',
        path: routes.moderatorDashboard,
        icon: ShieldCheck,
        description: 'Moderator Dashboard',
      },
      {
        label: 'Document Center',
        path: routes.documents,
        icon: FileText,
        description: 'Central Document Repository',
      },
      {
        label: 'Program Projects',
        path: routes.programProjects,
        icon: Folder,
        description: 'PBL Program Projects',
      },
    ],
  },
];

/* ── Secondary Navigation ── */
export const SECONDARY_NAVIGATION: NavItem[] = [
  {
    label: 'Settings',
    path: routes.settings,
    icon: Settings,
    roles: ['project_leader', 'project_co_leader'],
  },
  {
    label: 'Help & Support',
    path: routes.help,
    icon: HelpCircle,
    roles: ['project_leader', 'project_co_leader', 'project_member', 'industry_mentor'],
  },
];

/* ── Quick Actions ── */
export const QUICK_ACTIONS: NavItem[] = [
  {
    label: 'New Task',
    path: routes.taskCreate,
    icon: PlusCircle,
    roles: ['project_leader', 'project_co_leader'],
  },
  {
    label: 'New Project',
    path: routes.projectCreate,
    icon: PlusCircle,
    roles: ['project_leader'],
  },
  {
    label: 'Create Form',
    path: routes.builderNew,
    icon: PlusCircle,
    roles: ['project_leader', 'project_co_leader'],
  },
];

/* ── User Menu Items ── */
export const USER_MENU_ITEMS: NavItem[] = [
  {
    label: 'Your Profile',
    path: routes.profile,
    icon: User,
  },
  {
    label: 'Settings',
    path: routes.settings,
    icon: Settings,
  },
  {
    label: 'Help & Support',
    path: routes.help,
    icon: HelpCircle,
  },
];

/* ── Form-specific nav items (used in form detail views) ── */
export const FORM_NAV_ITEMS = [
  { label: 'Edit', segment: 'builder' },
  { label: 'Responses', segment: 'responses' },
  { label: 'Analytics', segment: 'analytics' },
  { label: 'Settings', segment: 'settings' },
] as const;

/* ── Task Status Routes ── */
export const TASK_STATUS_ROUTES = {
  backlog: '/tasks?status=backlog',
  assigned: '/tasks?status=assigned',
  in_progress: '/tasks?status=in_progress',
  under_review: '/tasks?status=under_review',
  completed: '/tasks?status=completed',
  blocked: '/tasks?status=blocked',
};

/* ── Helper function to filter navigation items by role ── */
export function filterNavItemsByRole(
  items: NavItem[],
  role: 'project_leader' | 'project_co_leader' | 'project_member' | 'industry_mentor'
): NavItem[] {
  return items.filter(item => !item.roles || item.roles.includes(role));
}

/* ── Helper function to filter navigation sections by role ── */
export function filterNavSectionsByRole(
  sections: NavSection[],
  role: 'project_leader' | 'project_co_leader' | 'project_member' | 'industry_mentor'
): NavSection[] {
  return sections
    .map(section => ({
      ...section,
      items: section.items.filter(item => !item.roles || item.roles.includes(role)),
    }))
    .filter(section => section.items.length > 0);
}

/* ──────────────────────────────────────────────
 *  Chatroom Navigation Definitions
 * ────────────────────────────────────────────── */

export const SIDEBAR_SECTIONS = {
  CHANNELS: 'channels',
  DIRECT_MESSAGES: 'direct-messages',
} as const;

export const CHANNEL_ICONS = {
  public: Hash,
  private: Lock,
  announcement: Megaphone,
} as const;

export const CHANNEL_ACTIONS = [
  { id: 'create', label: 'Create channel', icon: Plus },
  { id: 'join', label: 'Join channel', icon: LogIn },
] as const;

export const TOPBAR_ACTIONS = [
  { id: 'members', label: 'Toggle members panel', icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

export const BOTTOM_ACTIONS = [
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
  { id: 'notifications', label: 'Notifications', icon: Bell },
] as const;