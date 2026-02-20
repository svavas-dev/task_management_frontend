import React from 'react';
import {
  Target,
  UserCheck} from 'lucide-react';
import CSFTable from '@/pages/ProjectLeader/ProjectCharter/CSFTable';
import { CharterContentProps } from '@/pages/ProjectLeader/ProjectCharter/types';

const CharterContent: React.FC<CharterContentProps> = ({ charter, readOnly = true }) => {
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const totalWeight = charter.successFactors.reduce((sum, csf) => sum + csf.weight, 0);
  const totalBudget = charter.successFactors.reduce((sum, csf) => sum + csf.budget, 0);

  const risksArray = charter.risksAndChallenges
    ? charter.risksAndChallenges.split('\n').filter(r => r.trim() !== '')
    : [];

  return (
    <div className="space-y-8 max-w-full overflow-x-hidden">
      {/* Project Aim */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border p-8 shadow-sm">
        <div className="flex items-start mb-6 min-w-0">
          <div className="bg-indigo-50 dark:bg-indigo-900/30 p-3 rounded-xl mr-4 shrink-0">
            <Target className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold mb-2">Project Aim</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed
              break-all overflow-wrap-anywhere max-w-full">
              {charter.projectAim}
            </p>
          </div>
        </div>
      </div>

      {/* Stakeholders & Sponsor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Stakeholders */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Stakeholders</h3>
            <span className="text-sm font-semibold">
              {charter.stakeholders.length}
            </span>
          </div>

          <div className="space-y-4">
            {charter.stakeholders.map(stakeholder => (
              <div
                key={stakeholder.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl min-w-0"
              >
                <div className="flex items-center min-w-0">
                  <UserCheck className="w-4 h-4 mr-3 shrink-0" />
                  <div className="min-w-0">
                    <h4 className="font-semibold truncate">{stakeholder.name}</h4>
                    <p className="text-sm truncate">{stakeholder.role}</p>
                  </div>
                </div>

                <span className="text-sm truncate ml-4 min-w-0 max-w-[40%]">
                  {stakeholder.organization}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sponsor */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border p-8 shadow-sm">
          <h3 className="text-xl font-bold mb-4">Sponsor & Approval</h3>

          <div className="space-y-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl min-w-0">
              <p className="text-lg font-medium break-all overflow-wrap-anywhere">
                {charter.sponsor}
              </p>
            </div>

            {charter.approvalDate && (
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <p className="text-lg font-medium">{charter.approvalDate}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Risks */}
      {charter.risksAndChallenges && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border p-8 shadow-sm">
          <h3 className="text-xl font-bold mb-4">Risks & Challenges</h3>

          <div className="space-y-4">
            {(risksArray.length ? risksArray : [charter.risksAndChallenges]).map(
              (risk, i) => (
                <p
                  key={i}
                  className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl
                  break-all overflow-wrap-anywhere max-w-full"
                >
                  {risk}
                </p>
              )
            )}
          </div>
        </div>
      )}

      {/* CSFs */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border p-8 shadow-sm">
        <div className="flex justify-between mb-6">
          <h3 className="text-xl font-bold">Critical Success Factors</h3>
          <div className="text-right">
            <div>{totalWeight}%</div>
            <div>{formatBudget(totalBudget)}</div>
          </div>
        </div>

        <CSFTable successFactors={charter.successFactors} readOnly={readOnly} />
      </div>
    </div>
  );
};

export default CharterContent;
