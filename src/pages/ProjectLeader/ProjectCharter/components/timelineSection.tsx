//@/pages/ProjectLeader/ProjectCharter/components/timelineSection.tsx
import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { colors } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  projectstart?: string;
  projectend?: string;
}

export const TimelineSection: React.FC<Props> = ({ projectstart, projectend }) => {
  if (!projectstart && !projectend) return null;

  const formatDate = (date?: string) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDuration = () => {
    if (!projectstart || !projectend) return null;
    const start = new Date(projectstart).getTime();
    const end = new Date(projectend).getTime();
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days;
  };

  const duration = getDuration();

  return (
    <div className="rounded-lg" style={{ backgroundColor: colors.highlight, border: `1px solid ${colors.border}` }}>
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={16} style={{ color: colors.primary }} />
          <h3 className="text-sm font-medium" style={{ color: colors.textPrimary }}>
            Project Timeline
          </h3>
        </div>
        
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium mb-1" style={{ color: colors.textTertiary }}>Start Date</p>
              <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>{formatDate(projectstart)}</p>
            </div>
            <div>
              <p className="text-xs font-medium mb-1" style={{ color: colors.textTertiary }}>End Date</p>
              <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>{formatDate(projectend)}</p>
            </div>
          </div>
          
          {duration && (
            <div className="pt-3 border-t" style={{ borderColor: colors.divider }}>
              <div className="flex items-center gap-2">
                <Clock size={14} style={{ color: colors.accentWarm }} />
                <span className="text-xs" style={{ color: colors.textSecondary }}>
                  Duration: <span className="font-semibold" style={{ color: colors.primary }}>{duration} days</span>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};