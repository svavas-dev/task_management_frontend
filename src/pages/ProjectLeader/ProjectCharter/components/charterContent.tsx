// @/pages/ProjectLeader/ProjectCharter/components/charterContent.tsx
import React from 'react';
import { AlertCircle, GitBranch, Target, Calendar, UserCheck, Clock, DollarSign,  } from 'lucide-react';
import { colors, CharterVersion, RoleResponsibility } from '@/pages/ProjectLeader/ProjectCharter/types';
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

  // Use new timeline structure with fallback to old fields
  const timeline = charter.timeline || {
    startDate: charter.projectstart,
    endDate: charter.projectend,
    milestones: []
  };

  // Use roles and responsibilities
  const rolesAndResponsibilities = charter.rolesAndResponsibilities || [];
  
  // Use risks
  const risksArray = charter.risksAndChallenges
    ? charter.risksAndChallenges.split('\n').filter(r => r.trim() !== '')
    : [];

  return (
    <div className="space-y-6">
      {/* Timeline Section */}
      {(timeline.startDate || timeline.endDate) && (
        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.border }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
            <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
              <Calendar size={16} style={{ color: colors.primary }} />
              Project Timeline
            </h3>
          </div>
          <div className="p-5">
            <TimelineSection 
              projectstart={timeline.startDate} 
              projectend={timeline.endDate} 
            />
            {timeline.milestones && timeline.milestones.length > 0 && (
              <div className="mt-4 pt-4 border-t" style={{ borderColor: colors.divider }}>
                <h4 className="text-xs font-medium mb-3" style={{ color: colors.textSecondary }}>Key Milestones</h4>
                <div className="space-y-2">
                  {timeline.milestones.map((milestone, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                      <div className="flex items-center gap-2">
                        <Clock size={12} style={{ color: milestone.status === 'COMPLETED' ? colors.success : colors.textTertiary }} />
                        <span className="text-sm" style={{ color: colors.textPrimary }}>{milestone.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs" style={{ color: colors.textTertiary }}>{new Date(milestone.date).toLocaleDateString()}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          milestone.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                          milestone.status === 'DELAYED' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {milestone.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Roles & Responsibilities Section - Only this, no stakeholders */}
      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
              <UserCheck size={16} style={{ color: colors.accentWarm }} />
              Roles & Responsibilities
            </h3>
            <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.border, color: colors.textTertiary }}>
              {rolesAndResponsibilities.length} Role{rolesAndResponsibilities.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        <div className="p-5">
          {rolesAndResponsibilities.length > 0 ? (
            <div className="space-y-3">
              {rolesAndResponsibilities.map((role: RoleResponsibility, index: number) => (
                <StakeholderCard key={role.id} role={role} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <UserCheck size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
              <p className="text-sm" style={{ color: colors.textSecondary }}>No roles defined yet</p>
              <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>Roles and responsibilities will appear here once defined</p>
            </div>
          )}
        </div>
      </div>

      {/* Risks & Challenges */}
      {risksArray.length > 0 && (
        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.border }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
                <AlertCircle size={16} style={{ color: colors.warning }} />
                Risks & Challenges
              </h3>
              <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.border, color: colors.textTertiary }}>
                {risksArray.length}
              </span>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-2">
              {risksArray.map((risk, i) => (
                <div key={i} className="flex items-start gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5" style={{ backgroundColor: colors.warning }} />
                  <p className="text-sm flex-1" style={{ color: colors.textSecondary }}>{risk}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CSFs Section */}
      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
              <GitBranch size={16} style={{ color: colors.primary }} />
              Critical Success Factors
            </h3>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-xs block" style={{ color: colors.textTertiary }}>Total Weight</span>
                <span className={`text-base font-semibold ${totalWeight === 100 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalWeight}%
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs block" style={{ color: colors.textTertiary }}>Total Budget</span>
                <div className="flex items-center gap-1">
                  <DollarSign size={12} style={{ color: colors.textSecondary }} />
                  <span className="text-base font-semibold" style={{ color: colors.textPrimary }}>
                    {formatBudget(totalBudget)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-5 space-y-4">
          {charter.successFactors.map((csf, index) => (
            <CSFItem key={csf.id} csf={csf} index={index} />
          ))}
          {charter.successFactors.length === 0 && (
            <div className="text-center py-8">
              <Target size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
              <p className="text-sm" style={{ color: colors.textSecondary }}>No critical success factors defined yet.</p>
              <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>CSFs help track project success metrics</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};