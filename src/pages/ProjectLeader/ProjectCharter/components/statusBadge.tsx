import React from 'react';
import { CheckCircle, Edit, RotateCcw, X, Check, History, FileText } from 'lucide-react';
import { colors, CharterStatus } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  status: CharterStatus;
  isActive?: boolean;
}

export const StatusBadge: React.FC<Props> = ({ status, isActive }) => {
  const getStatusConfig = (status: CharterStatus) => {
    switch (status) {
      case 'ACCEPTED':
        return { color: colors.success.DEFAULT, bg: colors.success.soft, icon: CheckCircle, label: 'Accepted' };
      case 'DRAFT':
        return { color: colors.neutral[600], bg: colors.neutral[100], icon: Edit, label: 'Draft' };
      case 'NEEDS_REVISION':
        return { color: colors.warning.DEFAULT, bg: colors.warning.soft, icon: RotateCcw, label: 'Needs Revision' };
      case 'REJECTED':
        return { color: colors.danger.DEFAULT, bg: colors.danger.soft, icon: X, label: 'Rejected' };
      case 'SUBMITTED':
        return { color: colors.accent.DEFAULT, bg: colors.accent.soft, icon: Check, label: 'Submitted' };
      case 'ARCHIVED':
        return { color: colors.neutral[400], bg: colors.neutral[100], icon: History, label: 'Archived' };
      default:
        return { color: colors.neutral[400], bg: colors.neutral[100], icon: FileText, label: status };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: config.bg, color: config.color }}
    >
      <Icon size={12} />
      <span>{config.label}</span>
      {isActive && (
        <>
          <span className="mx-1">•</span>
          <Check size={10} />
        </>
      )}
    </div>
  );
};