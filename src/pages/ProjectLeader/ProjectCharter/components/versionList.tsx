// @/pages/ProjectLeader/ProjectCharter/components/versionList.tsx
import React from 'react';
import { Eye, Edit, CheckCircle, Trash2, Check, GitBranch, Users, Calendar } from 'lucide-react';
import { colors, CharterVersion, UserRole } from '@/pages/ProjectLeader/ProjectCharter/types';
import { StatusBadge } from '@/pages/ProjectLeader/ProjectCharter/components/statusBadge';

interface Props {
  versions: CharterVersion[];
  activeVersionId: string | null;
  userRole: UserRole;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}

export const VersionList: React.FC<Props> = ({
  versions,
  activeVersionId,
  userRole,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
}) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';
  const sortedVersions = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);

  return (
    <div className="space-y-3">
      {sortedVersions.map((version) => {
        const isActive = version.id === activeVersionId;
        
        return (
          <div 
            key={version.id} 
            className="group relative p-4 rounded-xl border transition-all hover:shadow-md"
            style={{ 
              backgroundColor: colors.surface,
              borderColor: isActive ? colors.primary : colors.border,
              boxShadow: isActive ? `0 0 0 1px ${colors.primary}` : 'none'
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                  Version {version.versionNumber}
                </span>
                <StatusBadge status={version.status} isActive={isActive} />
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={12} style={{ color: colors.textTertiary }} />
                <span className="text-xs" style={{ color: colors.textTertiary }}>
                  {new Date(version.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            
            {/* Project Aim Preview */}
            <p className="text-sm line-clamp-2 mb-3" style={{ color: colors.textSecondary }}>
              {version.projectAim || version.aim || 'No description provided'}
            </p>
            
            {/* Stats */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5" style={{ color: colors.textTertiary }}>
                  <GitBranch size={12} style={{ color: colors.primary }} />
                  <span>{version.successFactors.length} CSFs</span>
                </span>
                <span className="flex items-center gap-1.5" style={{ color: colors.textTertiary }}>
                  <Users size={12} style={{ color: colors.secondary }} />
                  <span>{version.stakeholders.length} Stakeholders</span>
                </span>
              </div>
              
              {/* Version Info */}
              {version.versionDate && (
                <span className="text-xs" style={{ color: colors.textTertiary }}>
                  Updated: {new Date(version.versionDate).toLocaleDateString()}
                </span>
              )}
            </div>
            
            {/* Actions */}
            <div className="flex items-center justify-end gap-1 pt-3 border-t opacity-0 group-hover:opacity-100 transition-opacity" 
                style={{ borderColor: colors.divider }}>
              {/* View Button - Always visible for all roles */}
              <button
                onClick={() => onViewVersion(version.id)}
                className="p-1.5 rounded-lg transition-all hover:scale-105"
                style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}
                title="View Version"
              >
                <Eye size={14} />
              </button>
              
              {/* Leader-specific actions */}
              {isLeader && (
                <>
                  {version.status === 'DRAFT' && (
                    <>
                      <button
                        onClick={() => onAcceptVersion(version.id)}
                        className="p-1.5 rounded-lg transition-all hover:scale-105"
                        style={{ backgroundColor: `${colors.success}15`, color: colors.success }}
                        title="Accept Version"
                      >
                        <CheckCircle size={14} />
                      </button>
                      <button
                        onClick={() => onEditVersion(version.id)}
                        className="p-1.5 rounded-lg transition-all hover:scale-105"
                        style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
                        title="Edit Version"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => onDeleteVersion(version.id)}
                        className="p-1.5 rounded-lg transition-all hover:scale-105"
                        style={{ backgroundColor: `${colors.danger}15`, color: colors.danger }}
                        title="Delete Version"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                  
                  {version.status === 'ACCEPTED' && !isActive && (
                    <button
                      onClick={() => onMakeActive(version.id)}
                      className="p-1.5 rounded-lg transition-all hover:scale-105"
                      style={{ backgroundColor: `${colors.success}15`, color: colors.success }}
                      title="Make Active"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
      
      {/* Empty State */}
      {versions.length === 0 && (
        <div className="text-center py-8 rounded-xl border" style={{ borderColor: colors.border, backgroundColor: colors.highlight }}>
          <GitBranch size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
          <p className="text-sm" style={{ color: colors.textSecondary }}>No versions created yet</p>
          <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>Create your first charter version to get started</p>
        </div>
      )}
    </div>
  );
};