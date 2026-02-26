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
    <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
      <h3 className="text-sm font-medium mb-4 flex items-center gap-2" style={{ color: colors.neutral[700] }}>
        <Calendar size={16} style={{ color: colors.primary.DEFAULT }} />
        Project Timeline
      </h3>
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-medium mb-1" style={{ color: colors.neutral[500] }}>Start</p>
              <p className="text-base font-light" style={{ color: colors.neutral[800] }}>{formatDate(projectstart)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium mb-1" style={{ color: colors.neutral[500] }}>End</p>
              <p className="text-base font-light" style={{ color: colors.neutral[800] }}>{formatDate(projectend)}</p>
            </div>
          </div>
          {duration && (
            <div className="mt-3 pt-3 border-t" style={{ borderColor: colors.divider }}>
              <div className="flex items-center gap-2">
                <Clock size={14} style={{ color: colors.accent.DEFAULT }} />
                <span className="text-sm" style={{ color: colors.neutral[600] }}>
                  Duration: <span className="font-medium" style={{ color: colors.neutral[800] }}>{duration} days</span>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};