// utils/helpers.ts
import { colors } from '../constants/colors';
import { WorkloadStatus } from '../types';

export const generateAvatarColor = (name: string): string => {
  if (!name) return colors.primary;
  const colorValues = [
    colors.primary, colors.primaryLight, colors.primaryDark,
    colors.accentWarm, colors.accentCool, colors.success,
    colors.warning, colors.danger
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colorValues[Math.abs(hash) % colorValues.length];
};

export const getInitials = (name: string): string => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const formatRoleDisplay = (role: string | undefined): string => {
  if (!role) return 'Team Member';
  const words = role.toLowerCase().split('_');
  const formatted = words.map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
  return formatted;
};

export const getWorkloadColor = (status: WorkloadStatus): string => {
  switch (status) {
    case 'available': return colors.success;
    case 'manageable': return colors.success;
    case 'near-limit': return colors.warning;
    case 'at-limit': return colors.warning;
    case 'overloaded': return colors.danger;
    default: return colors.textTertiary;
  }
};

export const getWorkloadEmoji = (status: WorkloadStatus): string => {
  switch (status) {
    case 'available': return '✅';
    case 'manageable': return '✅';
    case 'near-limit': return '⚠️';
    case 'at-limit': return '⚠️';
    case 'overloaded': return '🔴';
    default: return '•';
  }
};

export const handleApiError = (error: unknown, defaultMessage: string): string => {
  if (error && typeof error === 'object' && 'response' in error) {
    const err = error as { response?: { data?: { message?: string; error?: string } } };
    return err.response?.data?.message || err.response?.data?.error || defaultMessage;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return defaultMessage;
};

export const STORAGE_KEYS = {
  DISPLAY_MODE: 'teamTab_displayMode',
  LIST_SUB_MODE: 'teamTab_listSubMode',
  TREE_VIEW: 'teamTab_treeView',
  SELECTED_DEPARTMENT_ID: 'teamTab_selectedDepartmentId',
  SELECTED_MEMBER_ID: 'teamTab_selectedMemberId',
} as const;