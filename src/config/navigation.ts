import { 
  Home, 
  CheckSquare, 
  Folder, 
  Users, 
  MessageSquare,
  BarChart3,
  Settings,
  HelpCircle,
  User,
  PlusCircle
} from 'lucide-react';

export const NAVIGATION_ITEMS = [
  {
    name: 'Dashboard',
    href: '/',
    icon: Home,
    roles: ['project_leader', 'project_co_leader', 'project_member', 'industry_mentor'],
  },
  {
    name: 'Tasks',
    href: '/tasks',
    icon: CheckSquare,
    roles: ['project_leader', 'project_co_leader', 'project_member', 'industry_mentor'],
  },
  {
    name: 'Projects',
    href: '/projects',
    icon: Folder,
    roles: ['project_leader', 'project_co_leader', 'industry_mentor'],
  },
  {
    name: 'Team',
    href: '/team',
    icon: Users,
    roles: ['project_leader', 'project_co_leader'],
  },
  {
    name: 'Messages',
    href: '/messages',
    icon: MessageSquare,
    roles: ['project_leader', 'project_co_leader', 'project_member', 'industry_mentor'],
  },
  {
    name: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    roles: ['project_leader', 'project_co_leader'],
  },
];

export const SECONDARY_NAVIGATION = [
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
    roles: ['project_leader', 'project_co_leader'],
  },
  {
    name: 'Help & Support',
    href: '/help',
    icon: HelpCircle,
    roles: ['project_leader', 'project_co_leader', 'project_member', 'industry_mentor'],
  },
];

export const QUICK_ACTIONS = [
  {
    name: 'New Task',
    href: '/tasks/create',
    icon: PlusCircle,
    roles: ['project_leader', 'project_co_leader'],
  },
  {
    name: 'New Project',
    href: '/projects/create',
    icon: PlusCircle,
    roles: ['project_leader'],
  },
];

export const USER_MENU_ITEMS = [
  {
    name: 'Your Profile',
    href: '/profile',
    icon: User,
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
  },
  {
    name: 'Help & Support',
    href: '/help',
    icon: HelpCircle,
  },
];

export const TASK_STATUS_ROUTES = {
  backlog: '/tasks?status=backlog',
  assigned: '/tasks?status=assigned',
  in_progress: '/tasks?status=in_progress',
  under_review: '/tasks?status=under_review',
  completed: '/tasks?status=completed',
  blocked: '/tasks?status=blocked',
};