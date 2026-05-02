// @/pages/ProjectLeader/ProjectCharter/components/stakeHolderCard.tsx

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, UserCheck, Target } from 'lucide-react';
import { colors, RoleResponsibility } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  role: RoleResponsibility;
  index?: number;
}

export const StakeholderCard: React.FC<Props> = ({ role }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div 
      className="rounded-lg transition-all duration-200 hover:shadow-md"
      style={{ 
        backgroundColor: colors.surface, 
        border: `1px solid ${colors.border}`,
      }}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ 
                backgroundColor: `${colors.primary}10`, 
                color: colors.primary
              }}
            >
              <UserCheck size={18} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                {role.role}
              </p>
              <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                {role.stakeholderName}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded hover:bg-gray-100 transition-colors"
          >
            {expanded ? (
              <ChevronUp size={16} style={{ color: colors.textTertiary }} />
            ) : (
              <ChevronDown size={16} style={{ color: colors.textTertiary }} />
            )}
          </button>
        </div>

        {/* Collapsed View - Show summary */}
        {!expanded && (
          <div className="mt-3 pt-2 border-t" style={{ borderColor: colors.divider }}>
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-1">
                <Target size={12} style={{ color: colors.accentWarm }} />
                <span style={{ color: colors.textSecondary }}>
                  {role.responsibilities.length} Responsibilities
                </span>
              </div>
              <div className="flex items-center gap-1">
                <UserCheck size={12} style={{ color: colors.secondary }} />
                <span style={{ color: colors.textSecondary }}>
                  {role.expectations.length} Expectations
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Expanded View - Show full details */}
        {expanded && (
          <div className="mt-4 space-y-4">
            {/* Responsibilities */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} style={{ color: colors.accentWarm }} />
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
                  Responsibilities
                </p>
              </div>
              <ul className="space-y-1.5 pl-2">
                {role.responsibilities.map((resp, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2" style={{ color: colors.textSecondary }}>
                    <span className="text-green-500 mt-0.5">•</span>
                    <span className="flex-1">{resp}</span>
                  </li>
                ))}
                {role.responsibilities.length === 0 && (
                  <li className="text-xs italic" style={{ color: colors.textTertiary }}>
                    No responsibilities defined
                  </li>
                )}
              </ul>
            </div>

            {/* Expectations */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <UserCheck size={14} style={{ color: colors.secondary }} />
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.textSecondary }}>
                  Expectations
                </p>
              </div>
              <ul className="space-y-1.5 pl-2">
                {role.expectations.map((exp, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2" style={{ color: colors.textSecondary }}>
                    <span className="text-blue-500 mt-0.5">→</span>
                    <span className="flex-1">{exp}</span>
                  </li>
                ))}
                {role.expectations.length === 0 && (
                  <li className="text-xs italic" style={{ color: colors.textTertiary }}>
                    No expectations defined
                  </li>
                )}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};