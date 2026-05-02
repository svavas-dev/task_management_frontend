import React from 'react';
import { Calendar, DollarSign, TrendingUp, Target } from 'lucide-react';
import { colors, CriticalSuccessFactor } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  csf: CriticalSuccessFactor;
  index: number;
}

export const CSFItem: React.FC<Props> = ({ csf, index }) => {
  const formatBudget = (amount: number) => {
    if (!amount || amount === 0) return 'Not set';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  };

  const formatDate = (date: string) => {
    if (!date) return 'TBD';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getTRLBadge = (trl: number) => {
    if (trl <= 3) return { label: 'Early Stage', color: colors.warning };
    if (trl <= 6) return { label: 'Development', color: colors.accentWarm };
    return { label: 'Mature', color: colors.success };
  };

  const trlInfo = getTRLBadge(csf.trl);
  const isWeightHighlight = csf.weight >= 30;
  const isWeightLow = csf.weight <= 10;

  return (
    <div className="group relative rounded-xl border transition-all hover:shadow-md" 
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Index Badge */}
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-semibold flex-shrink-0"
            style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
          >
            {index + 1}
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* CSF Name */}
            <h4 className="text-base font-semibold mb-2" style={{ color: colors.textPrimary }}>
              {csf.csf}
            </h4>

            {/* Metrics Row */}
            <div className="flex flex-wrap items-center gap-4 mb-3 text-xs">
              <div className="flex items-center gap-1.5">
                <TrendingUp size={12} style={{ color: colors.primary }} />
                <span style={{ color: colors.textTertiary }}>Weight: <strong>{csf.weight}%</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <span style={{ color: colors.textTertiary }}>TRL: <strong>{csf.trl}</strong></span>
                <span 
                  className="px-1.5 py-0.5 rounded-full text-[10px] font-medium"
                  style={{ backgroundColor: `${trlInfo.color}15`, color: trlInfo.color }}
                >
                  {trlInfo.label}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={12} style={{ color: colors.accentWarm }} />
                <span style={{ color: colors.textTertiary }}>
                  {formatDate(csf.startDate)} — {formatDate(csf.deadline)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <DollarSign size={12} style={{ color: colors.success }} />
                <span style={{ color: colors.textTertiary }}>{formatBudget(csf.budget)}</span>
              </div>
            </div>

            {/* KRAs Section */}
            {csf.kras && csf.kras.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target size={14} style={{ color: colors.accentWarm }} />
                  <span className="text-xs font-medium" style={{ color: colors.textSecondary }}>
                    Key Result Areas ({csf.kras.length})
                  </span>
                </div>
                <ul className="space-y-1.5 pl-2">
                  {csf.kras.map((kra) => (
                    <li key={kra.id} className="flex items-start gap-2">
                      <span className="text-xs mt-0.5" style={{ color: colors.accentWarm }}>•</span>
                      <p className="text-sm" style={{ color: colors.textSecondary }}>
                        {kra.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Weight Progress Bar */}
          <div className="flex flex-col items-end min-w-[80px]">
            <div className="text-2xl font-semibold" 
              style={{ 
                color: isWeightHighlight ? colors.success : isWeightLow ? colors.textTertiary : colors.primary 
              }}
            >
              {csf.weight}%
            </div>
            <div className="w-full h-1.5 mt-2 rounded-full overflow-hidden" style={{ backgroundColor: `${colors.primary}15` }}>
              <div 
                className="h-full rounded-full transition-all duration-500" 
                style={{ 
                  width: `${csf.weight}%`, 
                  backgroundColor: isWeightHighlight ? colors.success : colors.primary 
                }} 
              />
            </div>
            <div className="text-[10px] mt-1.5" style={{ color: colors.textTertiary }}>
              of total weight
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};