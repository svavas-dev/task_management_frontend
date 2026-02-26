import React from 'react';
import { Calendar, DollarSign, TrendingUp } from 'lucide-react';
import { colors, CriticalSuccessFactor } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  csf: CriticalSuccessFactor;
  index: number;
}

export const CSFItem: React.FC<Props> = ({ csf, index }) => {
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  };

  const formatDate = (date: string) => {
    if (!date) return 'TBD';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="group relative p-4 rounded-xl border bg-white hover:shadow-md transition-all"
      style={{ borderColor: colors.divider }}
    >
      <div className="flex items-start gap-4">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium shrink-0"
          style={{ backgroundColor: colors.primary.soft, color: colors.primary.DEFAULT }}
        >
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-base font-medium mb-1" style={{ color: colors.neutral[800] }}>{csf.objective}</h4>
          <p className="text-sm mb-3" style={{ color: colors.neutral[600] }}>{csf.keyDeliverables}</p>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1" style={{ color: colors.neutral[500] }}>
              <Calendar size={12} />
              {formatDate(csf.startDate)} - {formatDate(csf.deadline)}
            </span>
            <span className="flex items-center gap-1" style={{ color: colors.neutral[500] }}>
              <DollarSign size={12} />
              {formatBudget(csf.budget)}
            </span>
            <span className="flex items-center gap-1" style={{ color: colors.neutral[500] }}>
              <TrendingUp size={12} />
              TRL: {csf.trl}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-lg font-light" style={{ color: colors.primary.DEFAULT }}>{csf.weight}%</div>
          <div className="w-16 h-1 mt-1 rounded-full overflow-hidden bg-gray-100">
            <div className="h-full rounded-full" style={{ width: `${csf.weight}%`, backgroundColor: colors.accent.DEFAULT }} />
          </div>
        </div>
      </div>
    </div>
  );
};