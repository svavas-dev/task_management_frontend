import React from 'react';
import { FileText, Plus, Shield, History, GitBranch, UserCheck, Clock, Target, Briefcase, Eye } from 'lucide-react';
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

  // Calculate duration from timeline
  const getDuration = () => {
    if (!displayVersion?.timeline?.startDate || !displayVersion?.timeline?.endDate) return '—';
    const start = new Date(displayVersion.timeline.startDate).getTime();
    const end = new Date(displayVersion.timeline.endDate).getTime();
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : '—';
  };

  if (!displayVersion) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <div className="bg-white rounded-2xl border p-12 text-center" style={{ borderColor: colors.border, backgroundColor: colors.surface }}>
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: `${colors.primary}15` }}
          >
            <FileText size={40} style={{ color: colors.primary }} />
          </div>
          <h2 className="text-2xl font-light mb-3" style={{ color: colors.textPrimary }}>
            No Charter Found
          </h2>
          <p className="text-base mb-8" style={{ color: colors.textSecondary }}>
            This project doesn't have a charter yet. Create one to define objectives and success factors.
          </p>
          {isLeader && (
            <button
              onClick={onCreateNewVersion}
              className="px-8 py-3 rounded-lg text-base font-medium flex items-center gap-2 mx-auto transition-all hover:shadow-lg"
              style={{ 
                background: colors.gradientPrimary,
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
              validatedAt: new Date().toISOString(),
              smartScore: 85,
              status: 'passed',
              feedback: displayVersion.validationFeedback,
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
            icon={<Target size={18} />}
            label="Total CSFs"
            value={displayVersion.successFactors.length}
            onClick={() => {}}
          />
          <StatCard 
            icon={<UserCheck size={18} />}
            label="Roles Defined"
            value={displayVersion.rolesAndResponsibilities?.length || 0}
            onClick={() => {}}
          />
          <StatCard 
            icon={<GitBranch size={18} />}
            label="Versions"
            value={state.versions.length}
            onClick={() => {}}
          />
          <StatCard 
            icon={<Clock size={18} />}
            label="Duration (days)"
            value={getDuration()}
            onClick={() => {}}
          />
        </div>

        {/* Project Type & Industry Summary */}
        {(displayVersion.projectType || displayVersion.industry) && (
          <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.border }}>
            <div className="px-5 py-4 border-b" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
              <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
                <Briefcase size={16} style={{ color: colors.primary }} />
                Project Overview
              </h3>
            </div>
            <div className="p-5 space-y-3">
              {displayVersion.projectType && (
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: colors.textTertiary }}>Project Type</p>
                  <p className="text-sm" style={{ color: colors.textPrimary }}>
                    {displayVersion.projectType === 'PRODUCT' && '📦 Product Development'}
                    {displayVersion.projectType === 'SERVICE' && '⚙️ Service Delivery'}
                    {displayVersion.projectType === 'RESEARCH_INNOVATION' && '🔬 Research & Innovation'}
                  </p>
                </div>
              )}
              {displayVersion.industry && (
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: colors.textTertiary }}>Industry</p>
                  <p className="text-sm" style={{ color: colors.textPrimary }}>{displayVersion.industry}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Version History */}
        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.border }}>
          <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider, backgroundColor: colors.highlight }}>
            <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textSecondary }}>
              <History size={16} style={{ color: colors.secondary }} />
              Version History
            </h3>
            <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.border, color: colors.textTertiary }}>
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
        <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.border }}>
          <h4 className="text-xs font-medium mb-4 flex items-center gap-2" style={{ color: colors.textTertiary }}>
            <Shield size={14} style={{ color: colors.primary }} />
            GUIDELINES
          </h4>
          <ul className="space-y-2">
            {[
              'Only ACCEPTED versions can be active',
              'CSF weights must total 100%',
              'DRAFT versions can be edited/deleted',
              'Create new versions from ACCEPTED ones',
              'Define roles and responsibilities for project success',
              'Mission & vision help align team objectives'
            ].map((item, i) => (
              <li key={i} className="flex items-start text-xs">
                <div className="w-1 h-1 rounded-full mt-1.5 mr-2" style={{ backgroundColor: colors.primary }} />
                <span style={{ color: colors.textSecondary }}>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Stats */}
        {displayVersion.mission && (
          <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.border }}>
            <h4 className="text-xs font-medium mb-3 flex items-center gap-2" style={{ color: colors.textTertiary }}>
              <Target size={14} style={{ color: colors.accentWarm }} />
              MISSION
            </h4>
            <p className="text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
              {displayVersion.mission.length > 120 
                ? displayVersion.mission.substring(0, 120) + '...' 
                : displayVersion.mission}
            </p>
          </div>
        )}

        {displayVersion.vision && (
          <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.border }}>
            <h4 className="text-xs font-medium mb-3 flex items-center gap-2" style={{ color: colors.textTertiary }}>
              <Eye size={14} style={{ color: colors.accentCool }} />
              VISION
            </h4>
            <p className="text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
              {displayVersion.vision.length > 120 
                ? displayVersion.vision.substring(0, 120) + '...' 
                : displayVersion.vision}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};