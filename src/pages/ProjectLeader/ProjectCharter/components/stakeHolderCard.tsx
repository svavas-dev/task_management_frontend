import React from 'react';
import { colors, Stakeholder } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  stakeholder: Stakeholder;
}

export const StakeholderCard: React.FC<Props> = ({ stakeholder }) => (
  <div className="flex items-center gap-3 p-3 rounded-lg bg-white border" 
    style={{ borderColor: colors.divider }}
  >
    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
      style={{ backgroundColor: colors.secondary.soft, color: colors.secondary.DEFAULT }}
    >
      {stakeholder.name.charAt(0).toUpperCase()}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium truncate" style={{ color: colors.neutral[800] }}>{stakeholder.name}</p>
      <p className="text-xs truncate" style={{ color: colors.neutral[500] }}>{stakeholder.role}</p>
      <p className="text-xs truncate" style={{ color: colors.neutral[400] }}>{stakeholder.organization}</p>
    </div>
  </div>
);