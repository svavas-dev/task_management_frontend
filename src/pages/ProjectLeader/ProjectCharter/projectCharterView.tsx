import React from 'react';
import { FileText, Plus, Shield, History, GitBranch, Users, Clock } from 'lucide-react';
import { colors, CharterVersion, UserRole, ProjectCharterState } from './types';
import { CharterHeader } from '@/pages/ProjectLeader/ProjectCharter/components/charterHeader';
import { CharterContent } from '@/pages/ProjectLeader/ProjectCharter/components/charterContent';
import { ValidationPanel } from '@/pages/ProjectLeader/ProjectCharter/components/validationPanel';
import { VersionList } from '@/pages/ProjectLeader/ProjectCharter/components/versionList';
import { StatCard } from '@/pages/ProjectLeader/ProjectCharter/components/statCard';

interface Props {
  projectId: string;
  projectName: string;
  userRole: UserRole;
  state: ProjectCharterState;
  displayVersion: CharterVersion | null;
  onBackToDashboard: () => void;
  onCreateNewVersion: () => void;
  onEditDraft: () => void;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}

export const ProjectCharterView: React.FC<Props> = ({
  userRole,
  state,
  displayVersion,
  onCreateNewVersion,
  onEditDraft,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
}) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  if (!displayVersion) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <div className="bg-white rounded-2xl border p-12 text-center" style={{ borderColor: colors.divider }}>
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: colors.primary.soft }}
          >
            <FileText size={40} style={{ color: colors.primary.DEFAULT }} />
          </div>
          <h2 className="text-2xl font-light mb-3" style={{ color: colors.neutral[800] }}>
            No Charter Found
          </h2>
          <p className="text-base mb-8" style={{ color: colors.neutral[500] }}>
            This project doesn't have a charter yet. Create one to define objectives and success factors.
          </p>
          {isLeader && (
            <button
              onClick={onCreateNewVersion}
              className="px-8 py-3 rounded-lg text-base font-medium flex items-center gap-2 mx-auto transition-all hover:shadow-lg"
              style={{ 
                backgroundColor: colors.primary.DEFAULT,
                color: 'white'
              }}
            >
              <Plus size={20} />
              Create Project Charter
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-8">
        <CharterHeader
          charter={displayVersion}
          userRole={userRole}
          onCreateNewVersion={onCreateNewVersion}
          onEditDraft={onEditDraft}
        />
        <CharterContent 
          charter={displayVersion} 
        />
        {displayVersion.validationFeedback && displayVersion.validationFeedback.length > 0 && (
          <ValidationPanel 
            validation={{
              id: '1',
              charterVersionId: displayVersion.id,
              issues: displayVersion.validationFeedback,
              smartScore: 65,
              recommendations: [],
              validatedAt: new Date().toISOString(),
              validatedBy: 'System'
            }} 
          />
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <StatCard 
            icon={<GitBranch size={20} />}
            label="Total CSFs"
            value={displayVersion.successFactors.length}
          />
          <StatCard 
            icon={<Users size={20} />}
            label="Stakeholders"
            value={displayVersion.stakeholders.length}
          />
          <StatCard 
            icon={<FileText size={20} />}
            label="Versions"
            value={state.versions.length}
          />
          <StatCard 
            icon={<Clock size={20} />}
            label="Duration"
            value={displayVersion.projectstart && displayVersion.projectend 
              ? Math.ceil(
                  (new Date(displayVersion.projectend).getTime() - 
                   new Date(displayVersion.projectstart).getTime()) /
                  (1000 * 60 * 60 * 24)
                )
              : '—'}
          />
        </div>

        {/* Version History */}
        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.divider }}>
          <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
            <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.neutral[700] }}>
              <History size={16} style={{ color: colors.secondary.DEFAULT }} />
              Version History
            </h3>
            <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.neutral[100] }}>
              {state.versions.length}
            </span>
          </div>
          <div className="p-4 max-h-[500px] overflow-y-auto">
            <VersionList
              versions={state.versions}
              activeVersionId={state.activeVersionId}
              userRole={userRole}
              onViewVersion={onViewVersion}
              onEditVersion={onEditVersion}
              onAcceptVersion={onAcceptVersion}
              onMakeActive={onMakeActive}
              onDeleteVersion={onDeleteVersion}
            />
          </div>
        </div>

        {/* Guidelines */}
        <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
          <h4 className="text-xs font-medium mb-4 flex items-center gap-2" style={{ color: colors.neutral[500] }}>
            <Shield size={14} style={{ color: colors.primary.DEFAULT }} />
            GUIDELINES
          </h4>
          <ul className="space-y-2">
            {[
              'Only ACCEPTED versions can be active',
              'CSF weights must total 100%',
              'DRAFT versions can be edited/deleted',
              'Create new versions from ACCEPTED ones'
            ].map((item, i) => (
              <li key={i} className="flex items-start text-xs">
                <div className="w-1 h-1 rounded-full mt-1.5 mr-2" style={{ backgroundColor: colors.primary.DEFAULT }} />
                <span style={{ color: colors.neutral[600] }}>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};