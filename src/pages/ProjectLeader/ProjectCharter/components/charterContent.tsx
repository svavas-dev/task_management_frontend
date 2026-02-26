import React from 'react';
import { Users, AlertCircle, GitBranch } from 'lucide-react';
import { colors, CharterVersion } from '@/pages/ProjectLeader/ProjectCharter/types';
import { TimelineSection } from '@/pages/ProjectLeader/ProjectCharter/components/timelineSection';
import { StakeholderCard } from '@/pages/ProjectLeader/ProjectCharter/components/stakeHolderCard';
import { CSFItem } from '@/pages/ProjectLeader/ProjectCharter/components/csfItem';

interface Props {
  charter: CharterVersion;
}

export const CharterContent: React.FC<Props> = ({ charter }) => {
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  };

  const totalWeight = charter.successFactors.reduce((sum, csf) => sum + csf.weight, 0);
  const totalBudget = charter.successFactors.reduce((sum, csf) => sum + csf.budget, 0);

  const risksArray = charter.risksAndChallenges
    ? charter.risksAndChallenges.split('\n').filter(r => r.trim() !== '')
    : [];

  return (
    <div className="space-y-6">
      {/* Timeline Section */}
      {(charter.projectstart || charter.projectend) && (
        <TimelineSection projectstart={charter.projectstart} projectend={charter.projectend} />
      )}

      {/* Stakeholders & Risks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stakeholders */}
        <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
          <h3 className="text-sm font-medium mb-4 flex items-center gap-2" style={{ color: colors.neutral[700] }}>
            <Users size={16} style={{ color: colors.secondary.DEFAULT }} />
            Key Stakeholders
            <span className="ml-auto text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.neutral[100] }}>
              {charter.stakeholders.length}
            </span>
          </h3>
          <div className="space-y-2">
            {charter.stakeholders.slice(0, 4).map(stakeholder => (
              <StakeholderCard key={stakeholder.id} stakeholder={stakeholder} />
            ))}
            {charter.stakeholders.length > 4 && (
              <p className="text-xs text-center mt-2" style={{ color: colors.neutral[400] }}>
                +{charter.stakeholders.length - 4} more stakeholders
              </p>
            )}
          </div>
        </div>

        {/* Risks */}
        {risksArray.length > 0 && (
          <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
            <h3 className="text-sm font-medium mb-4 flex items-center gap-2" style={{ color: colors.neutral[700] }}>
              <AlertCircle size={16} style={{ color: colors.warning.DEFAULT }} />
              Risks & Challenges
            </h3>
            <div className="space-y-2">
              {risksArray.slice(0, 4).map((risk, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg" style={{ backgroundColor: colors.neutral[50] }}>
                  <div className="w-1.5 h-1.5 rounded-full mt-2" style={{ backgroundColor: colors.warning.DEFAULT }} />
                  <p className="text-sm flex-1" style={{ color: colors.neutral[600] }}>{risk}</p>
                </div>
              ))}
              {risksArray.length > 4 && (
                <p className="text-xs text-center mt-2" style={{ color: colors.neutral[400] }}>
                  +{risksArray.length - 4} more risks
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* CSFs Section */}
      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.divider }}>
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
          <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.neutral[700] }}>
            <GitBranch size={16} style={{ color: colors.primary.DEFAULT }} />
            Critical Success Factors
          </h3>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs block" style={{ color: colors.neutral[500] }}>Total Weight</span>
              <span className={`text-lg font-light ${totalWeight === 100 ? 'text-green-600' : 'text-red-600'}`}>
                {totalWeight}%
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs block" style={{ color: colors.neutral[500] }}>Total Budget</span>
              <span className="text-lg font-light" style={{ color: colors.neutral[800] }}>
                {formatBudget(totalBudget)}
              </span>
            </div>
          </div>
        </div>
        
        <div className="p-5 space-y-3">
          {charter.successFactors.map((csf, index) => (
            <CSFItem key={csf.id} csf={csf} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};