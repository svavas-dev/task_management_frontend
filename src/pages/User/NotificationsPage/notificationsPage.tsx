// @/pages/User/NotificationsPage/notificationsPage.tsx

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Bell,
  CheckCheck,
  Clock,
  Filter,
  Pin,
  Archive,
  Trash2,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Users,
  Calendar,
  FolderOpen,
  UserPlus,
  AtSign,
  Settings,
  Search,
  X,
  Check,
  Eye,
  EyeOff,
  Star,
  StarOff,
  RefreshCw,
  Inbox,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow, format } from "date-fns";

// Elegant color palette matching your platform
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.05)",
  highlight: "rgba(139, 105, 73, 0.08)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
};

// Types
type NotificationType = 
  | 'task_assigned' 
  | 'task_completed' 
  | 'task_updated' 
  | 'comment' 
  | 'mention' 
  | 'project_added' 
  | 'project_removed' 
  | 'deadline' 
  | 'milestone' 
  | 'team_joined' 
  | 'role_changed' 
  | 'system' 
  | 'security';

type ReadStatus = 'all' | 'read' | 'unread';
type DateRange = 'all' | 'today' | 'week' | 'month';
type SortBy = 'newest' | 'oldest';
type GroupBy = 'date' | 'project' | 'none';
type ViewMode = 'list' | 'compact';
type ActiveTab = 'all' | 'unread' | 'mentions' | 'pinned';

interface Actor {
  id: string;
  name: string;
  avatar?: string;
  initials: string;
}

interface Target {
  type: 'task' | 'project' | 'comment' | 'team';
  id: string;
  name: string;
  url: string;
  projectId?: string;
  projectName?: string;
}

interface NotificationStatus {
  read: boolean;
  pinned: boolean;
  archived: boolean;
  starred: boolean;
}

interface NotificationTimestamps {
  created: string;
  expires?: string;
}

interface NotificationAction {
  label: string;
  url: string;
  method: 'GET' | 'POST';
}

interface NotificationMetadata {
  dueDate?: string;
  status?: string;
  comment?: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  actor: Actor;
  target: Target;
  metadata?: NotificationMetadata;
  status: NotificationStatus;
  timestamps: NotificationTimestamps;
  actions?: NotificationAction[];
}

interface NotificationGroup {
  date: string;
  notifications: Notification[];
}

interface FilterOptions {
  types: string[];
  projects: string[];
  readStatus: ReadStatus;
  dateRange: DateRange;
}

// Pagination interface
interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

// Notification template type
interface NotificationTemplate {
  title: string;
  message: string;
}

type NotificationTemplates = {
  [key in NotificationType]?: NotificationTemplate;
};

// Mock Data Generator
const generateMockNotifications = (count: number): Notification[] => {
  const types: NotificationType[] = [
    'task_assigned', 'task_completed', 'comment', 'mention', 
    'project_added', 'deadline', 'milestone', 'team_joined'
  ];
  
  const actors: Actor[] = [
    { id: '1', name: 'John Doe', initials: 'JD' },
    { id: '2', name: 'Sarah Smith', initials: 'SS' },
    { id: '3', name: 'Mike Johnson', initials: 'MJ' },
    { id: '4', name: 'Emily Brown', initials: 'EB' },
  ];
  
  const projects = [
    { id: 'p1', name: 'Mobile App Development' },
    { id: 'p2', name: 'Website Redesign' },
    { id: 'p3', name: 'API Integration' },
    { id: 'p4', name: 'Marketing Campaign' },
  ];

  const notificationTemplates: NotificationTemplates = {
    task_assigned: {
      title: 'New Task Assigned',
      message: 'You have been assigned to task: {task}',
    },
    task_completed: {
      title: 'Task Completed',
      message: 'Task "{task}" has been marked as complete',
    },
    comment: {
      title: 'New Comment',
      message: '{actor} commented on task "{task}"',
    },
    mention: {
      title: 'You were mentioned',
      message: '{actor} mentioned you in a comment',
    },
    deadline: {
      title: 'Upcoming Deadline',
      message: 'Task "{task}" is due in {days} days',
    },
    milestone: {
      title: 'Milestone Reached',
      message: 'Project "{project}" reached milestone: {milestone}',
    },
    project_added: {
      title: 'Added to Project',
      message: 'You have been added to project "{project}"',
    },
    team_joined: {
      title: 'Team Member Joined',
      message: '{actor} joined project "{project}"',
    },
  };

  const tasks = ['UI Design', 'Backend API', 'Testing', 'Documentation', 'Deployment'];
  const milestones = ['Sprint 1', 'MVP Complete', 'Beta Release', 'Launch'];

  return Array.from({ length: count }, (_, i) => {
    const type = types[Math.floor(Math.random() * types.length)];
    const actor = actors[Math.floor(Math.random() * actors.length)];
    const project = projects[Math.floor(Math.random() * projects.length)];
    const task = tasks[Math.floor(Math.random() * tasks.length)];
    const milestone = milestones[Math.floor(Math.random() * milestones.length)];
    const daysUntil = Math.floor(Math.random() * 7) + 1;
    
    const createdDate = new Date();
    createdDate.setHours(createdDate.getHours() - Math.floor(Math.random() * 72));
    
    const template = notificationTemplates[type];
    const title = template?.title || 'Notification';
    const message = (template?.message || '')
      .replace('{actor}', actor.name.split(' ')[0])
      .replace('{task}', task)
      .replace('{project}', project.name)
      .replace('{milestone}', milestone)
      .replace('{days}', daysUntil.toString());

    return {
      id: `notif_${i}_${Date.now()}`,
      type,
      title,
      message,
      actor: {
        ...actor,
        avatar: `https://ui-avatars.com/api/?name=${actor.name}&background=8B6949&color=fff&bold=true`,
      },
      target: {
        type: type.includes('task') ? 'task' : type.includes('project') ? 'project' : 'comment',
        id: `target_${i}`,
        name: task,
        url: `/projects/${project.id}/tasks/task_${i}`,
        projectId: project.id,
        projectName: project.name,
      },
      metadata: {
        dueDate: type === 'deadline' ? new Date(Date.now() + daysUntil * 86400000).toISOString() : undefined,
        comment: type === 'comment' ? 'Great work! Can we review this tomorrow?' : undefined,
      },
      status: {
        read: Math.random() > 0.4,
        pinned: Math.random() > 0.9,
        archived: false,
        starred: Math.random() > 0.8,
      },
      timestamps: {
        created: createdDate.toISOString(),
        expires: type === 'deadline' ? new Date(Date.now() + 7 * 86400000).toISOString() : undefined,
      },
      actions: type === 'task_assigned' ? [
        { label: 'View Task', url: `/tasks/task_${i}`, method: 'GET' },
        { label: 'Accept', url: `/api/tasks/task_${i}/accept`, method: 'POST' },
      ] : type === 'comment' ? [
        { label: 'Reply', url: `/api/comments/task_${i}/reply`, method: 'POST' },
        { label: 'View Thread', url: `/tasks/task_${i}#comments`, method: 'GET' },
      ] : undefined,
    };
  });
};

// Notification Icon Component
const NotificationIcon: React.FC<{ type: NotificationType }> = ({ type }) => {
  const getIcon = (): React.ReactNode => {
    switch (type) {
      case 'task_assigned':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'task_completed':
        return <CheckCheck className="w-5 h-5" />;
      case 'comment':
        return <MessageSquare className="w-5 h-5" />;
      case 'mention':
        return <AtSign className="w-5 h-5" />;
      case 'project_added':
        return <UserPlus className="w-5 h-5" />;
      case 'deadline':
        return <Calendar className="w-5 h-5" />;
      case 'milestone':
        return <AlertCircle className="w-5 h-5" />;
      case 'team_joined':
        return <Users className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  return (
    <div
      className="relative w-10 h-10 rounded-xl flex items-center justify-center"
      style={{
        background: `linear-gradient(135deg, ${colors.primary}20, ${colors.primary}10)`,
        color: colors.primary,
      }}
    >
      {getIcon()}
    </div>
  );
};

// Main Notifications Page Component
const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filters, setFilters] = useState<FilterOptions>({
    types: [],
    projects: [],
    readStatus: 'all',
    dateRange: 'all',
  });
  const [bulkActionMode, setBulkActionMode] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortBy>('newest');
  const [groupBy, setGroupBy] = useState<GroupBy>('date');
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  // Pagination state
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  });

  // Refs for dropdowns
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const [filterDropdownPosition, setFilterDropdownPosition] = useState({ top: 0, left: 0 });

  // Load notifications
  useEffect(() => {
    const loadNotifications = async (): Promise<void> => {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockNotifications = generateMockNotifications(50);
      setNotifications(mockNotifications);
      setLoading(false);
    };
    loadNotifications();
  }, []);

  // Apply filters and search - using useMemo (without setState inside)
  const filteredNotifications = useMemo((): Notification[] => {
    let filtered = [...notifications];

    // Apply tab filter
    if (activeTab === 'unread') {
      filtered = filtered.filter(n => !n.status.read);
    } else if (activeTab === 'mentions') {
      filtered = filtered.filter(n => n.type === 'mention');
    } else if (activeTab === 'pinned') {
      filtered = filtered.filter(n => n.status.pinned);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(n => 
        n.title.toLowerCase().includes(query) ||
        n.message.toLowerCase().includes(query) ||
        n.actor.name.toLowerCase().includes(query) ||
        n.target.name.toLowerCase().includes(query)
      );
    }

    // Apply type filters
    if (filters.types.length > 0) {
      filtered = filtered.filter(n => filters.types.includes(n.type));
    }

    // Apply project filters
    if (filters.projects.length > 0) {
      filtered = filtered.filter(n => 
        n.target.projectId && filters.projects.includes(n.target.projectId)
      );
    }

    // Apply read status filter
    if (filters.readStatus === 'read') {
      filtered = filtered.filter(n => n.status.read);
    } else if (filters.readStatus === 'unread') {
      filtered = filtered.filter(n => !n.status.read);
    }

    // Apply date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      filtered = filtered.filter(n => {
        const created = new Date(n.timestamps.created);
        if (filters.dateRange === 'today') {
          return created >= today;
        } else if (filters.dateRange === 'week') {
          const weekAgo = new Date(now.getTime() - 7 * 86400000);
          return created >= weekAgo;
        } else if (filters.dateRange === 'month') {
          const monthAgo = new Date(now.getTime() - 30 * 86400000);
          return created >= monthAgo;
        }
        return true;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.timestamps.created).getTime() - new Date(a.timestamps.created).getTime();
      } else {
        return new Date(a.timestamps.created).getTime() - new Date(b.timestamps.created).getTime();
      }
    });

    return filtered;
  }, [notifications, activeTab, searchQuery, filters, sortBy]);

  // Calculate pagination values during render (no useEffect needed)
  const totalItems = filteredNotifications.length;
  const totalPages = Math.ceil(totalItems / pagination.itemsPerPage);
  
  // Ensure current page is valid (if totalPages changes and currentPage is out of bounds)
  const validCurrentPage = Math.min(pagination.currentPage, Math.max(1, totalPages));
  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      totalItems,
      totalPages,
      currentPage: prev.currentPage > totalPages ? 1 : prev.currentPage,
    }));
  }, [totalItems, totalPages]);

  // Get paginated notifications - using useMemo
  const paginatedNotifications = useMemo((): Notification[] => {
    const startIndex = (validCurrentPage - 1) * pagination.itemsPerPage;
    const endIndex = startIndex + pagination.itemsPerPage;
    return filteredNotifications.slice(startIndex, endIndex);
  }, [filteredNotifications, validCurrentPage, pagination.itemsPerPage]);

  // Group notifications - using useMemo
  const groupedNotifications = useMemo((): NotificationGroup[] => {
    if (groupBy === 'none') {
      return [{ date: 'All Notifications', notifications: paginatedNotifications }];
    }

    const groups: Record<string, Notification[]> = {};
    
    paginatedNotifications.forEach(notification => {
      let groupKey: string;
      
      if (groupBy === 'date') {
        const date = new Date(notification.timestamps.created);
        const today = new Date();
        const yesterday = new Date(today.getTime() - 86400000);
        
        if (date.toDateString() === today.toDateString()) {
          groupKey = 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
          groupKey = 'Yesterday';
        } else {
          groupKey = format(date, 'MMMM d, yyyy');
        }
      } else {
        groupKey = notification.target.projectName || 'Other';
      }
      
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(notification);
    });

    return Object.entries(groups).map(([date, notifications]) => ({
      date,
      notifications,
    }));
  }, [paginatedNotifications, groupBy]);

  // Update filter dropdown position
  useEffect(() => {
    if (showFilters && filterButtonRef.current) {
      const rect = filterButtonRef.current.getBoundingClientRect();
      setFilterDropdownPosition({
        top: rect.bottom + 8,
        left: rect.left,
      });
    }
  }, [showFilters]);

  // Handle click outside for filter dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (
        showFilters &&
        filterDropdownRef.current &&
        filterButtonRef.current &&
        !filterDropdownRef.current.contains(event.target as Node) &&
        !filterButtonRef.current.contains(event.target as Node)
      ) {
        setShowFilters(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFilters]);

  // Pagination handlers
  const handlePageChange = (page: number): void => {
    setPagination(prev => ({
      ...prev,
      currentPage: Math.max(1, Math.min(page, prev.totalPages)),
    }));
    // Scroll to top of notifications
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFirstPage = (): void => handlePageChange(1);
  const handleLastPage = (): void => handlePageChange(pagination.totalPages);
  const handlePrevPage = (): void => handlePageChange(pagination.currentPage - 1);
  const handleNextPage = (): void => handlePageChange(pagination.currentPage + 1);

  // Bulk actions
  const handleBulkMarkRead = (): void => {
    setNotifications(prev =>
      prev.map(n =>
        selectedNotifications.includes(n.id) ? { ...n, status: { ...n.status, read: true } } : n
      )
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };

  const handleBulkMarkUnread = (): void => {
    setNotifications(prev =>
      prev.map(n =>
        selectedNotifications.includes(n.id) ? { ...n, status: { ...n.status, read: false } } : n
      )
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };

  const handleBulkPin = (): void => {
    setNotifications(prev =>
      prev.map(n =>
        selectedNotifications.includes(n.id) ? { ...n, status: { ...n.status, pinned: true } } : n
      )
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };

  const handleBulkArchive = (): void => {
    setNotifications(prev =>
      prev.map(n =>
        selectedNotifications.includes(n.id) ? { ...n, status: { ...n.status, archived: true } } : n
      )
    );
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };

  const handleBulkDelete = (): void => {
    setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n.id)));
    setSelectedNotifications([]);
    setBulkActionMode(false);
  };

  // Individual actions
  const handleMarkRead = (id: string, read: boolean): void => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === id ? { ...n, status: { ...n.status, read } } : n
      )
    );
  };

  const handleTogglePin = (id: string): void => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === id ? { ...n, status: { ...n.status, pinned: !n.status.pinned } } : n
      )
    );
  };

  const handleToggleStar = (id: string): void => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === id ? { ...n, status: { ...n.status, starred: !n.status.starred } } : n
      )
    );
  };

  const handleArchive = (id: string): void => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === id ? { ...n, status: { ...n.status, archived: true } } : n
      )
    );
  };

  const handleDelete = (id: string): void => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Stats
  const unreadCount: number = notifications.filter(n => !n.status.read).length;
  const mentionCount: number = notifications.filter(n => n.type === 'mention' && !n.status.read).length;
  const pinnedCount: number = notifications.filter(n => n.status.pinned).length;

  // Handle tab change with proper typing
  const handleTabChange = (tab: ActiveTab): void => {
    setActiveTab(tab);
  };

  // Handle sort change with proper typing
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setSortBy(e.target.value as SortBy);
  };

  // Handle read status change
  const handleReadStatusChange = (status: ReadStatus): void => {
    setFilters(prev => ({ ...prev, readStatus: status }));
  };

  // Handle date range change
  const handleDateRangeChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setFilters(prev => ({ ...prev, dateRange: e.target.value as DateRange }));
  };

  // Handle type checkbox change
  const handleTypeChange = (type: string, checked: boolean): void => {
    if (checked) {
      setFilters(prev => ({
        ...prev,
        types: [...prev.types, type]
      }));
    } else {
      setFilters(prev => ({
        ...prev,
        types: prev.types.filter(t => t !== type)
      }));
    }
  };

  // Handle clear filters
  const handleClearFilters = (): void => {
    setFilters({
      types: [],
      projects: [],
      readStatus: 'all',
      dateRange: 'all',
    });
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Actions Bar - Full Width */}
        <div
          className="rounded-xl p-4 mb-8 flex items-center justify-between w-full"
          style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
        >
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
              style={{ color: colors.textTertiary }}
            />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
              style={{
                backgroundColor: colors.background,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                <X className="w-4 h-4" style={{ color: colors.textTertiary }} />
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Bulk Select Toggle */}
            <button
              onClick={() => {
                setBulkActionMode(!bulkActionMode);
                setSelectedNotifications([]);
              }}
              className="px-3 py-2 rounded-lg text-sm transition-all duration-200"
              style={{
                backgroundColor: bulkActionMode ? colors.highlight : 'transparent',
                color: bulkActionMode ? colors.primaryDark : colors.textSecondary,
                border: `1px solid ${bulkActionMode ? colors.primary : colors.border}`,
              }}
            >
              {bulkActionMode ? 'Cancel' : 'Select'}
            </button>

            {/* Filter Button */}
            <button
              ref={filterButtonRef}
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 rounded-lg transition-all duration-200 relative"
              style={{
                backgroundColor: showFilters ? colors.highlight : 'transparent',
                border: `1px solid ${colors.border}`,
              }}
            >
              <Filter className="w-4 h-4" style={{ color: colors.textSecondary }} />
              {(filters.types.length > 0 || filters.projects.length > 0) && (
                <span
                  className="absolute -top-1 -right-1 w-2 h-2 rounded-full"
                  style={{ backgroundColor: colors.accentWarm }}
                />
              )}
            </button>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={handleSortChange}
              className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
              style={{
                backgroundColor: 'transparent',
                color: colors.textSecondary,
                border: `1px solid ${colors.border}`,
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex rounded-lg border" style={{ borderColor: colors.border }}>
              <button
                onClick={() => setViewMode('list')}
                className="p-2"
                style={{
                  backgroundColor: viewMode === 'list' ? colors.highlight : 'transparent',
                  borderTopLeftRadius: '0.5rem',
                  borderBottomLeftRadius: '0.5rem',
                }}
              >
                <Eye className="w-4 h-4" style={{ color: colors.textSecondary }} />
              </button>
              <button
                onClick={() => setViewMode('compact')}
                className="p-2"
                style={{
                  backgroundColor: viewMode === 'compact' ? colors.highlight : 'transparent',
                  borderTopRightRadius: '0.5rem',
                  borderBottomRightRadius: '0.5rem',
                  borderLeft: `1px solid ${colors.border}`,
                }}
              >
                <EyeOff className="w-4 h-4" style={{ color: colors.textSecondary }} />
              </button>
            </div>

            {/* Settings Button */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-lg transition-all duration-200 hover:bg-opacity-20"
              style={{ backgroundColor: colors.highlight }}
            >
              <Settings className="w-5 h-5" style={{ color: colors.textSecondary }} />
            </button>

            {/* Refresh Button */}
            <button
              onClick={() => window.location.reload()}
              className="p-2 rounded-lg transition-all duration-200 hover:bg-opacity-20"
              style={{ backgroundColor: colors.highlight }}
            >
              <RefreshCw className="w-5 h-5" style={{ color: colors.textSecondary }} />
            </button>
          </div>
        </div>

        {/* Filter Dropdown */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              ref={filterDropdownRef}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="fixed rounded-xl shadow-lg p-4 z-50"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                top: filterDropdownPosition.top,
                left: filterDropdownPosition.left,
                width: '300px',
              }}
            >
              <h3 className="text-sm font-semibold mb-3" style={{ color: colors.textPrimary }}>
                Filter Notifications
              </h3>

              {/* Read Status */}
              <div className="mb-4">
                <label className="text-xs font-medium mb-2 block" style={{ color: colors.textTertiary }}>
                  Read Status
                </label>
                <div className="flex gap-2">
                  {(['all', 'read', 'unread'] as ReadStatus[]).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleReadStatusChange(status)}
                      className="flex-1 px-2 py-1.5 rounded-lg text-xs capitalize transition-all duration-200"
                      style={{
                        backgroundColor: filters.readStatus === status ? colors.highlight : 'transparent',
                        color: filters.readStatus === status ? colors.primaryDark : colors.textSecondary,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div className="mb-4">
                <label className="text-xs font-medium mb-2 block" style={{ color: colors.textTertiary }}>
                  Date Range
                </label>
                <select
                  value={filters.dateRange}
                  onChange={handleDateRangeChange}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.textPrimary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                </select>
              </div>

              {/* Notification Types */}
              <div className="mb-4">
                <label className="text-xs font-medium mb-2 block" style={{ color: colors.textTertiary }}>
                  Notification Types
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {[
                    { value: 'task_assigned', label: 'Task Assignments' },
                    { value: 'task_completed', label: 'Task Completions' },
                    { value: 'comment', label: 'Comments' },
                    { value: 'mention', label: 'Mentions' },
                    { value: 'deadline', label: 'Deadlines' },
                    { value: 'milestone', label: 'Milestones' },
                    { value: 'project_added', label: 'Project Additions' },
                    { value: 'team_joined', label: 'Team Updates' },
                  ].map((type) => (
                    <label key={type.value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.types.includes(type.value)}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                          handleTypeChange(type.value, e.target.checked)
                        }
                        className="rounded mr-2"
                        style={{ accentColor: colors.primary }}
                      />
                      <span className="text-sm" style={{ color: colors.textSecondary }}>
                        {type.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              <button
                onClick={handleClearFilters}
                className="w-full px-3 py-2 rounded-lg text-sm transition-all duration-200"
                style={{
                  backgroundColor: colors.highlight,
                  color: colors.primaryDark,
                }}
              >
                Clear All Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content with Sidebar */}
        <div className="flex gap-6">
          {/* Left Sidebar - Filters & Tabs - Moved down with mt-4 */}
          <div className="w-64 flex-shrink-0 mt-4">
            {/* Stats Cards */}
            <div
              className="rounded-xl p-4 mb-4"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: colors.textTertiary }}>
                Overview
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: colors.textSecondary }}>Unread</span>
                  <span className="text-sm font-semibold" style={{ color: colors.textPrimary }}>{unreadCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: colors.textSecondary }}>Mentions</span>
                  <span className="text-sm font-semibold" style={{ color: colors.textPrimary }}>{mentionCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: colors.textSecondary }}>Pinned</span>
                  <span className="text-sm font-semibold" style={{ color: colors.textPrimary }}>{pinnedCount}</span>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div
              className="rounded-xl p-2 mb-4"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              {[
                { id: 'all' as ActiveTab, label: 'All', count: notifications.length, icon: Inbox },
                { id: 'unread' as ActiveTab, label: 'Unread', count: unreadCount, icon: Eye },
                { id: 'mentions' as ActiveTab, label: 'Mentions', count: mentionCount, icon: AtSign },
                { id: 'pinned' as ActiveTab, label: 'Pinned', count: pinnedCount, icon: Pin },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg transition-all duration-200 mb-1 last:mb-0"
                    style={{
                      backgroundColor: activeTab === tab.id ? colors.highlight : 'transparent',
                      color: activeTab === tab.id ? colors.primaryDark : colors.textSecondary,
                    }}
                  >
                    <div className="flex items-center">
                      <Icon className="w-4 h-4 mr-3" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </div>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: activeTab === tab.id ? colors.primary + '20' : colors.highlight,
                        color: activeTab === tab.id ? colors.primaryDark : colors.textTertiary,
                      }}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 mt-4">
            {/* Bulk Actions Bar */}
            <AnimatePresence>
              {bulkActionMode && selectedNotifications.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-4 p-3 rounded-lg flex items-center justify-between"
                  style={{
                    backgroundColor: colors.highlight,
                    border: `1px solid ${colors.primary}`,
                  }}
                >
                  <span className="text-sm" style={{ color: colors.primaryDark }}>
                    {selectedNotifications.length} notification{selectedNotifications.length !== 1 ? 's' : ''} selected
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleBulkMarkRead}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.primaryDark,
                      }}
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Mark Read
                    </button>
                    <button
                      onClick={handleBulkMarkUnread}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.primaryDark,
                      }}
                    >
                      <EyeOff className="w-4 h-4 mr-1" />
                      Mark Unread
                    </button>
                    <button
                      onClick={handleBulkPin}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.primaryDark,
                      }}
                    >
                      <Pin className="w-4 h-4 mr-1" />
                      Pin
                    </button>
                    <button
                      onClick={handleBulkArchive}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.surface,
                        color: colors.primaryDark,
                      }}
                    >
                      <Archive className="w-4 h-4 mr-1" />
                      Archive
                    </button>
                    <button
                      onClick={handleBulkDelete}
                      className="px-3 py-1.5 rounded-lg text-sm flex items-center"
                      style={{
                        backgroundColor: colors.danger + '20',
                        color: colors.danger,
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Notifications List */}
            <div className="space-y-6">
              {loading ? (
                // Loading Skeleton
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="rounded-xl p-4 animate-pulse"
                      style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl" style={{ backgroundColor: colors.highlight }} />
                        <div className="flex-1">
                          <div className="h-4 w-1/3 rounded mb-2" style={{ backgroundColor: colors.highlight }} />
                          <div className="h-3 w-2/3 rounded" style={{ backgroundColor: colors.highlight }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : paginatedNotifications.length === 0 ? (
                // Empty State
                <div
                  className="rounded-xl p-12 text-center"
                  style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                >
                  <Bell className="w-12 h-12 mx-auto mb-4" style={{ color: colors.textTertiary }} />
                  <h3 className="text-lg font-medium mb-2" style={{ color: colors.textPrimary }}>
                    No notifications found
                  </h3>
                  <p className="text-sm" style={{ color: colors.textTertiary }}>
                    {searchQuery || filters.types.length > 0 
                      ? "Try adjusting your filters or search query"
                      : "You're all caught up! Check back later for updates"}
                  </p>
                </div>
              ) : (
                <>
                  {/* Grouped Notifications */}
                  {groupedNotifications.map((group) => (
                    <div key={group.date}>
                      {/* Group Header */}
                      <div className="mb-3 flex items-center">
                        <h3 className="text-sm font-medium" style={{ color: colors.textTertiary }}>
                          {group.date}
                        </h3>
                        <div className="flex-1 ml-4 h-px" style={{ backgroundColor: colors.divider }} />
                      </div>

                      {/* Notifications */}
                      <div className="space-y-3">
                        {group.notifications.map((notification) => (
                          <motion.div
                            key={notification.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className={`rounded-xl transition-all duration-200 ${
                              viewMode === 'compact' ? 'p-3' : 'p-4'
                            }`}
                            style={{
                              backgroundColor: colors.surface,
                              border: `1px solid ${
                                notification.status.pinned 
                                  ? colors.accentWarm + '40'
                                  : notification.status.read 
                                    ? colors.border 
                                    : colors.primary + '20'
                              }`,
                              boxShadow: notification.status.pinned 
                                ? `0 4px 12px ${colors.accentWarm}20`
                                : 'none',
                            }}
                          >
                            <div className="flex items-start gap-4">
                              {/* Checkbox for bulk actions */}
                              {bulkActionMode && (
                                <input
                                  type="checkbox"
                                  checked={selectedNotifications.includes(notification.id)}
                                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                    if (e.target.checked) {
                                      setSelectedNotifications(prev => [...prev, notification.id]);
                                    } else {
                                      setSelectedNotifications(prev => prev.filter(id => id !== notification.id));
                                    }
                                  }}
                                  className="mt-2 rounded"
                                  style={{ accentColor: colors.primary }}
                                />
                              )}

                              {/* Icon */}
                              <NotificationIcon type={notification.type} />

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-1">
                                  <div>
                                    <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                                      {notification.title}
                                    </h4>
                                    <p className={`text-sm mt-1 ${viewMode === 'compact' ? 'line-clamp-1' : ''}`} style={{ color: colors.textSecondary }}>
                                      {notification.message}
                                    </p>
                                  </div>

                                  {/* Time */}
                                  <span className="text-xs whitespace-nowrap ml-4" style={{ color: colors.textTertiary }}>
                                    {formatDistanceToNow(new Date(notification.timestamps.created), { addSuffix: true })}
                                  </span>
                                </div>

                                {/* Metadata */}
                                {notification.metadata && viewMode === 'list' && (
                                  <div className="mt-2 flex items-center gap-4">
                                    {notification.metadata.dueDate && (
                                      <span className="text-xs flex items-center" style={{ color: colors.warning }}>
                                        <Clock className="w-3 h-3 mr-1" />
                                        Due {formatDistanceToNow(new Date(notification.metadata.dueDate), { addSuffix: true })}
                                      </span>
                                    )}
                                    {notification.metadata.comment && (
                                      <span className="text-xs flex items-center" style={{ color: colors.textTertiary }}>
                                        <MessageSquare className="w-3 h-3 mr-1" />
                                        "{notification.metadata.comment.substring(0, 30)}..."
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* Project Context */}
                                {notification.target.projectName && viewMode === 'list' && (
                                  <div className="mt-2 flex items-center">
                                    <FolderOpen className="w-3 h-3 mr-1" style={{ color: colors.textTertiary }} />
                                    <span className="text-xs" style={{ color: colors.textTertiary }}>
                                      {notification.target.projectName}
                                    </span>
                                  </div>
                                )}

                                {/* Actions */}
                                {notification.actions && viewMode === 'list' && (
                                  <div className="mt-3 flex items-center gap-2">
                                    {notification.actions.map((action, index) => (
                                      <button
                                        key={index}
                                        onClick={() => window.location.href = action.url}
                                        className="px-2 py-1 rounded-lg text-xs transition-all duration-200 hover:bg-opacity-20"
                                        style={{
                                          backgroundColor: colors.highlight,
                                          color: colors.primary,
                                        }}
                                      >
                                        {action.label}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Action Buttons */}
                              {!bulkActionMode && (
                                <div className="flex items-center gap-1">
                                  {/* Read/Unread */}
                                  <button
                                    onClick={() => handleMarkRead(notification.id, !notification.status.read)}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{ color: notification.status.read ? colors.textTertiary : colors.primary }}
                                    title={notification.status.read ? 'Mark as unread' : 'Mark as read'}
                                  >
                                    {notification.status.read ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                  </button>

                                  {/* Pin */}
                                  <button
                                    onClick={() => handleTogglePin(notification.id)}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{ color: notification.status.pinned ? colors.accentWarm : colors.textTertiary }}
                                    title={notification.status.pinned ? 'Unpin' : 'Pin'}
                                  >
                                    <Pin className="w-4 h-4" />
                                  </button>

                                  {/* Star */}
                                  <button
                                    onClick={() => handleToggleStar(notification.id)}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{ color: notification.status.starred ? colors.warning : colors.textTertiary }}
                                    title={notification.status.starred ? 'Unstar' : 'Star'}
                                  >
                                    {notification.status.starred ? <Star className="w-4 h-4" /> : <StarOff className="w-4 h-4" />}
                                  </button>

                                  {/* Archive */}
                                  <button
                                    onClick={() => handleArchive(notification.id)}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{ color: colors.textTertiary }}
                                    title="Archive"
                                  >
                                    <Archive className="w-4 h-4" />
                                  </button>

                                  {/* Delete */}
                                  <button
                                    onClick={() => handleDelete(notification.id)}
                                    className="p-1.5 rounded-lg transition-all duration-200 hover:bg-opacity-20"
                                    style={{ color: colors.danger }}
                                    title="Delete"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Compact View Metadata */}
                            {viewMode === 'compact' && (
                              <div className="mt-2 flex items-center gap-3 text-xs" style={{ color: colors.textTertiary }}>
                                <span>{formatDistanceToNow(new Date(notification.timestamps.created), { addSuffix: true })}</span>
                                {notification.target.projectName && (
                                  <>
                                    <span>•</span>
                                    <span>{notification.target.projectName}</span>
                                  </>
                                )}
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Pagination Controls */}
                  {pagination.totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-between">
                      <div className="text-sm" style={{ color: colors.textTertiary }}>
                        Showing {(pagination.currentPage - 1) * pagination.itemsPerPage + 1} to{' '}
                        {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
                        {pagination.totalItems} notifications
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleFirstPage}
                          disabled={pagination.currentPage === 1}
                          className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          <ChevronsLeft className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={handlePrevPage}
                          disabled={pagination.currentPage === 1}
                          className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        
                        <div className="flex items-center gap-1">
                          {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                            let pageNum: number;
                            if (pagination.totalPages <= 5) {
                              pageNum = i + 1;
                            } else if (pagination.currentPage <= 3) {
                              pageNum = i + 1;
                            } else if (pagination.currentPage >= pagination.totalPages - 2) {
                              pageNum = pagination.totalPages - 4 + i;
                            } else {
                              pageNum = pagination.currentPage - 2 + i;
                            }
                            
                            return (
                              <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className="w-8 h-8 rounded-lg text-sm transition-all duration-200"
                                style={{
                                  backgroundColor: pagination.currentPage === pageNum ? colors.primary : colors.highlight,
                                  color: pagination.currentPage === pageNum ? 'white' : colors.textSecondary,
                                }}
                              >
                                {pageNum}
                              </button>
                            );
                          })}
                        </div>
                        
                        <button
                          onClick={handleNextPage}
                          disabled={pagination.currentPage === pagination.totalPages}
                          className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={handleLastPage}
                          disabled={pagination.currentPage === pagination.totalPages}
                          className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: colors.highlight,
                            color: colors.textSecondary,
                          }}
                        >
                          <ChevronsRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="rounded-xl p-6 max-w-md w-full mx-4"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                Notification Settings
              </h2>

              {/* Settings Content */}
              <div className="space-y-4">
                {/* Email Notifications */}
                <div>
                  <h3 className="text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                    Email Notifications
                  </h3>
                  <div className="space-y-2">
                    {['Immediate', 'Daily Digest', 'Weekly Summary'].map((option) => (
                      <label key={option} className="flex items-center justify-between">
                        <span className="text-sm" style={{ color: colors.textSecondary }}>{option}</span>
                        <input
                          type="checkbox"
                          defaultChecked={option === 'Immediate'}
                          className="rounded"
                          style={{ accentColor: colors.primary }}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Push Notifications */}
                <div>
                  <h3 className="text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                    Push Notifications
                  </h3>
                  <div className="space-y-2">
                    {['Desktop', 'Mobile'].map((option) => (
                      <label key={option} className="flex items-center justify-between">
                        <span className="text-sm" style={{ color: colors.textSecondary }}>{option}</span>
                        <input
                          type="checkbox"
                          defaultChecked
                          className="rounded"
                          style={{ accentColor: colors.primary }}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Quiet Hours */}
                <div>
                  <h3 className="text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                    Quiet Hours
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="time"
                      defaultValue="22:00"
                      className="flex-1 px-3 py-2 rounded-lg text-sm"
                      style={{
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                        border: `1px solid ${colors.border}`,
                      }}
                    />
                    <span className="text-sm self-center" style={{ color: colors.textSecondary }}>to</span>
                    <input
                      type="time"
                      defaultValue="08:00"
                      className="flex-1 px-3 py-2 rounded-lg text-sm"
                      style={{
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                        border: `1px solid ${colors.border}`,
                      }}
                    />
                  </div>
                </div>

                {/* Group By Preference */}
                <div>
                  <h3 className="text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                    Group Notifications By
                  </h3>
                  <select
                    value={groupBy}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setGroupBy(e.target.value as GroupBy)}
                    className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                    style={{
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <option value="date">Date</option>
                    <option value="project">Project</option>
                    <option value="none">No Grouping</option>
                  </select>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 rounded-lg text-sm transition-all duration-200"
                  style={{
                    backgroundColor: 'transparent',
                    color: colors.textSecondary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 rounded-lg text-sm transition-all duration-200"
                  style={{
                    background: colors.gradientPrimary,
                    color: 'white',
                  }}
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationsPage;