// @/pages/ProjectLeader/ProjectCharter/components/statusBadge.tsx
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
        return { 
          color: colors.success, 
          bg: `${colors.success}15`, 
          icon: CheckCircle, 
          label: 'Accepted' 
        };
      case 'DRAFT':
        return { 
          color: colors.textTertiary, 
          bg: colors.highlight, 
          icon: Edit, 
          label: 'Draft' 
        };
      case 'NEEDS_REVISION':
        return { 
          color: colors.warning, 
          bg: `${colors.warning}15`, 
          icon: RotateCcw, 
          label: 'Needs Revision' 
        };
      case 'REJECTED':
        return { 
          color: colors.danger, 
          bg: `${colors.danger}15`, 
          icon: X, 
          label: 'Rejected' 
        };
      case 'SUBMITTED':
        return { 
          color: colors.accentWarm, 
          bg: `${colors.accentWarm}15`, 
          icon: Check, 
          label: 'Submitted' 
        };
      case 'ARCHIVED':
        return { 
          color: colors.textTertiary, 
          bg: colors.highlight, 
          icon: History, 
          label: 'Archived' 
        };
      default:
        return { 
          color: colors.textTertiary, 
          bg: colors.highlight, 
          icon: FileText, 
          label: status 
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div 
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: config.bg, color: config.color }}
    >
      <Icon size={12} />
      <span>{config.label}</span>
      {isActive && (
        <>
          <span className="mx-1">•</span>
          <CheckCircle size={10} />
        </>
      )}
    </div>
  );
};